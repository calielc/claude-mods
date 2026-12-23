// mIRC-style channel lines: <nick> text, nick in colour, no bubbles.
// This file connects the hooks; the nicks, wording and rows live beside it.
import type { Register } from 'claude-code'

import { createStamps,doing, duration, introText, joinLine, modeLine, quitLine, runNote, taskNote } from './format'
import { NAMES, colourFor, createNicks } from './nicks'
import { bannerRows, serverBand, serversOf } from './server'
import { createLedger, describe } from './tokens'
import { JOIN_COLOUR, MODE_COLOUR, NOTICE_COLOUR, QUIT_COLOUR, chatRow, replyRow } from './rows'

export const register: Register = (on, options) => {
  // Settings: the person's own nick (empty means the computer's username) and the
  // list the session and its agents draw their nicks from (empty means NAMES).
  const ownNick = String(options.nick ?? '').trim()
  const listed = String(options.nicks ?? '')
    .split(',')
    .map(name => name.trim())
    .filter(Boolean)
  let me = ownNick || 'me'
  // Each look can be switched off; all are on unless set to false.
  const shows = (key: string): boolean => options[key] !== false

  const nicks = createNicks(listed.length > 0 ? listed : NAMES)
  const stampFor = createStamps()

  const ledger = createLedger()

  const toolAgents = new Map<string, string>()
  const joins = new Map<string, { agentId: string; line: string; nick: string; intro?: string; background: boolean }>()
  const quits = new Map<string, string>()
  // The model and effort of each agent, by agent id. Kept apart from the joins because the
  // first request of an agent can go out before its spawn resolves.
  const runs = new Map<string, { model: string; effort?: string | number }>()
  let mode: string | undefined
  let banner: string | undefined
  let percent: number | undefined
  const known = new Set<string>()
  let split: string[] = []

  // True when a hook input carries a permission mode not seen yet. A subagent's own
  // mode is not the channel's.
  const isNewMode = (e: { permission_mode?: string; agent_id?: string }): boolean => {
    if (e.agent_id !== undefined || e.permission_mode === undefined || e.permission_mode === mode) {
      return false
    }

    mode = e.permission_mode

    return true
  }

  // The statement that Claude names the person by their nick, as a bot in a channel would.
  // The nick is read at run time, never written into the mod.
  on('prompt.compose', async ($, e, next) => {
    const result = await next(e)

    if (!shows('addressNick')) {
      return result
    }

    const nick = ownNick || (await $.env.get('USERNAME')) || (await $.env.get('USER')) || 'me'

    return {
      sections: [
        ...result.sections,
        {
          id: 'irc-chat:address',
          scope: 'session',
          text: `This conversation is drawn as an IRC channel, and the person's nick is ${nick}. Write normally, with "you" and "your". Use "${nick}" only now and then, the way someone in a channel says a nick to get a person's attention: when asking them something or when they need to act. Most replies do not name them at all. Code, commands, commit messages, pull request text and anything written for other people stay in their usual form.`,
        },
      ],
    }
  })

  on('session.start', async ($, e, next) => {
    if (!ownNick) {
      me = (await $.env.get('USERNAME')) ?? (await $.env.get('USER')) ?? 'me'
    }

    if (shows('tokenUsage')) {
      await $.command.register({ name: 'tokens', description: 'Show which prompts used the most tokens' })
    }

    // Until the session id is read, the nicks come from an empty seed.
    const id = (await $.process.hookEnv()).CLAUDE_CODE_SESSION_ID

    if (id) {
      nicks.seed(id)
      toolAgents.clear()
    }

    // The banner greets a new conversation only, and stays as the first lines of it.
    if (shows('banner') && (await $.session.turns()) === 0) {
      banner = await $.session.root()
      $.ui.invalidate('ui.render')
    }

    return next(e)
  })

  // /tokens lists the prompts that used the most, to show where the tokens go.
  on('command.run', { command: 'tokens' }, () => {
    const rows = ledger.top(10).map((entry, i) => `${String(i + 1).padStart(2)}. ${describe(entry.tally)}  ${entry.label}`)

    return {
      text: rows.length === 0 ? '*** no tokens counted yet' : [`*** top prompts, session total ${describe(ledger.all())}`, ...rows].join('\n'),
    }
  })

  // Each prompt starts its own tally.
  on('prompt.submit', ($, e, next) => {
    if (e.command === undefined) {
      ledger.begin(e.text)
    }

    return next(e)
  })

  // Every request of the turn reports its usage; the closing line shows the sum.
  on('turn.step', async function* ($, e, next) {
    // Read before the request goes out, so the line has them while the agent works.
    if (e.agentId !== undefined) {
      const run = runs.get(e.agentId)

      if (run?.model !== e.model || run.effort !== e.effort) {
        runs.set(e.agentId, { model: e.model, effort: e.effort })
        $.ui.invalidate('ui.render')
      }
    }

    const result = yield* next(e)

    if (result.usage !== null) {
      ledger.add(result.usage, e.agentId !== undefined)
    }

    return result
  })

  // session.start never fires on /clear, so the new conversation is greeted here.
  on('classic.SessionStart', async ($, e, next) => {
    if (e.source === 'clear' && shows('banner')) {
      banner = await $.session.root()
      $.ui.invalidate('ui.render')
    }

    return next(e)
  })

  on('session.measure',($, e, next) => {
    if (shows('contextWarning') && e.context.percent !== percent) {
      percent = e.context.percent
      $.ui.invalidate('ui.render')
    }

    return next(e)
  })

  // The banner is the first lines of the transcript, above the engine's own welcome,
  // so it scrolls away with the conversation.
  on('ui.render', { component: 'Welcome' }, async ($, e, next) => {
    const body = await next(e)

    if (banner === undefined) {
      return body
    }

    const { Box, Text } = $.ui.resolve(e)

    return (
      <Box flexDirection="column">
        {bannerRows({ Box, Text }, banner)}
        {body}
      </Box>
    )
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    const { Box, Text } = $.ui.resolve(e)
    const others = await next(e)

    return (
      <Box flexDirection="column">
        {others}
        {serverBand({ Box, Text }, { percent, split })}
      </Box>
    )
  })

  // Remember which agent made each tool call, so its row can carry that agent's nick.
  on('tool.call', ($, e, next) => {
    if (e.agentId !== undefined) {
      toolAgents.set(e.tool_use_id, nicks.forAgent(e.agentId))
    }

    return next(e)
  })

  // Join and quit lines are remembered and drawn on the agent's own rows, because
  // $.ui.log can only print dim text.
  on('agent.spawn', async ($, e, next) => {
    const result = await next(e)

    if ('agentId' in result && result.agentId !== undefined) {
      nicks.spawned(result.agentId, e.subagentType)
    }

    if (shows('joinQuit') && 'agentId' in result && result.agentId !== undefined) {
      const nick = nicks.forAgent(result.agentId)

      if (!runs.has(result.agentId)) {
        runs.set(result.agentId, { model: result.model })
      }

      const line = joinLine(nick, e.subagentType, await $.session.root())
      // The spawn event's props are not all declared, so the description is read loosely.
      const intro = introText((e as { description?: unknown }).description)
      joins.set(e.tool_use_id, { agentId: result.agentId, line, nick, intro, background: e.background })
      $.ui.invalidate('ui.render')
    }

    return result
  })

  on('agent.report', ($, e, next) => {
    if (!shows('joinQuit')) {
      return next(e)
    }

    quits.set(e.agentId, quitLine(nicks.forAgent(e.agentId), e.status))
    $.ui.invalidate('ui.render')

    return next(e)
  })

  // The engine has no event for a mode switch, so it is noticed on the next prompt or
  // tool call that carries it.
  on('classic.UserPromptSubmit', async ($, e, next) => {
    isNewMode(e)

    // No event says a server dropped, so the MCP tools are compared at each prompt.
    if (shows('netsplit')) {
      const now = new Set(serversOf(await $.tool.list()))

      for (const name of now) {
        known.add(name)
      }

      split = [...known].filter(name => !now.has(name))
    }

    $.ui.invalidate('ui.render')

    return next(e)
  })

  on('classic.PostToolUse', ($, e, next) => {
    if (isNewMode(e)) {
      $.ui.invalidate('ui.render')
    }

    return next(e)
  })

  on('ui.render', { component: 'SessionMode' }, ($, e, next) => {
    if (mode === undefined || !shows('modeLine')) {
      return next(e)
    }

    const { Box, Text } = $.ui.resolve(e)

    return (
      <Box flexDirection="row" gap={1}>
        {e.props.modes.length === 0 ? null : <Text dimColor>{e.props.modes.join(' & ')}</Text>}
        <Text bold color={MODE_COLOUR}>
          {modeLine(mode, nicks.session())}
        </Text>
      </Box>
    )
  })

  on('ui.render', { component: 'Spinner' }, ($, e, next) =>
    next({ ...e, props: { ...e.props, message: `* @${nicks.session()} is ${doing(e.props.mode)}` } }),
  )

  on('ui.render', { component: 'TurnDuration' }, ($, e, next) => {
    // The waiting line and the ctrl+o view keep the engine's own drawing.
    if (e.props.isExpanded === true || e.props.waitingFor !== undefined) {
      return next(e)
    }

    const { Box, Text } = $.ui.resolve(e)

    const used = ledger.current().tally
    const tokens = shows('tokenUsage') && used.steps > 0 ? ` · ${describe(used)}` : ''

    // A blank line below it gives the prompt some room.
    return (
      <Box marginBottom={1}>
        <Text color={NOTICE_COLOUR}>
          *** {e.props.word} for {duration(e.props.durationMs)}
          {tokens}
        </Text>
      </Box>
    )
  })

  on('ui.render', { component: 'InfoNotice' }, ($, e, next) =>
    next({ ...e, props: { ...e.props, text: `*** ${e.props.text}` } }),
  )

  // The join of an Agent call whose description is said as a chat line. That line replaces
  // the engine's own rows. Other tools can start agents too (Workflow), and keep their rows.
  const saidFor = (props: { tool: string; tool_use_id: string; isExpanded?: boolean; isErrored: boolean }) => {
    const joined = joins.get(props.tool_use_id)
    const isAgentTool = props.tool === 'Agent' || props.tool === 'Task'

    return isAgentTool && joined?.intro !== undefined && !props.isExpanded && !props.isErrored ? joined : undefined
  }

  // "Backgrounded agent" says nothing the join line has not said.
  on('ui.render', { component: 'ToolResult' }, ($, e, next) => {
    if (!saidFor(e.props)?.background) {
      return next(e)
    }

    const { Box } = $.ui.resolve(e)

    return <Box />
  })

  // Tool calls as "***" lines, with the join and quit lines around an agent's call.
  on('ui.render', { component: 'ToolUse' }, async ($, e, next) => {
    const { Box, Text } = $.ui.resolve(e)
    const body = await next(e)
    const agent = toolAgents.get(e.props.tool_use_id)

    const row = (
      <Box flexDirection="row" gap={1}>
        <Box marginTop={1} gap={1}>
          <Text color={NOTICE_COLOUR}>***</Text>
          {agent === undefined ? null : <Text color={colourFor(agent)}>{agent} &gt;</Text>}
        </Box>
        <Box flexShrink={1}>{body}</Box>
      </Box>
    )
    const joined = joins.get(e.props.tool_use_id)

    if (joined === undefined) {
      return row
    }

    // A background agent quits on its completion row instead, further down.
    const left = joined.background ? undefined : quits.get(joined.agentId)

    return (
      <Box flexDirection="column">
        <Box marginTop={1}>
          <Text color={JOIN_COLOUR}>{joined.line}</Text>
        </Box>
        {joined.intro === undefined
          ? null
          : chatRow($.ui.resolve(e), {
              at: stampFor(e.props, `j:${joined.agentId}`),
              nick: joined.nick,
              colour: colourFor(joined.nick),
              text: joined.intro,
              note: runNote(runs.get(joined.agentId)),
            })}
        {saidFor(e.props) !== undefined && !e.props.isInterrupted ? null : row}
        {left === undefined ? null : <Text color={QUIT_COLOUR}>{left}</Text>}
      </Box>
    )
  })

  on('ui.render', { component: 'UserMessage' }, ($, e, next) => {
    // The person's own prompts, plus rows the engine did not stamp that have no sender
    // and no task (a slash command's echo). The rest is agents, tasks and peers.
    const { kind } = e.props.origin
    const isMine =
      kind === 'composer' ||
      kind === 'bridge' ||
      (kind === 'unclassified' && e.props.from === undefined && e.props.task === undefined)
    const ui = $.ui.resolve(e)

    if (isMine) {
      const at = stampFor(e.props, `u:${e.props.text}`)

      return chatRow(ui, { at, nick: `@${me}`, colour: '#ff5555', text: e.props.text, bold: true, textColour: '#ffffff' })
    }

    // The ctrl+o view keeps the engine's own drawing, so a long hand-back reads in full.
    const speaker = e.props.isExpanded ? undefined : nicks.speakerFor(e.props.task, e.props.from, e.props.text)

    if (speaker === undefined) {
      return next(e)
    }

    const { task } = e.props
    const said = chatRow(ui, {
      at: stampFor(e.props, `t:${task?.id ?? speaker}:${e.props.text}`),
      nick: speaker,
      colour: colourFor(speaker),
      text: e.props.text,
      note: taskNote(task?.status, task?.durationMs),
    })
    const left = task?.id === undefined ? undefined : quits.get(task.id)

    if (left === undefined) {
      return said
    }

    const { Box, Text } = ui

    return (
      <Box flexDirection="column">
        {said}
        <Text color={QUIT_COLOUR}>{left}</Text>
      </Box>
    )
  })

  // Drawn with Markdown, not next(e), so the engine's own bullet is gone.
  on('ui.render', { component: 'AssistantMessage' }, ($, e) =>
    replyRow($.ui.resolve(e), {
      at: stampFor(e.props, `a:${e.props.text.slice(0, 60)}`),
      nick: nicks.session(),
      person: shows('addressNick') ? me : '',
      text: e.props.text,
      isFirst: e.props.isFirstOfReply,
      hasBackground: shows('codeBackground'),
      hasCopyButton: shows('copyButton'),
      copy: async (code, surface) => {
        const result = await $.ui.copy({ text: code, surface: surface as typeof e.surface })
        $.ui.toast(result.isCopied ? '*** copied to the clipboard' : `*** could not copy: ${result.reason}`)
      },
    }),
  )
}
