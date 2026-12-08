import type { Register } from 'claude-code'

// mIRC-style channel lines: <nick> text, nick in colour, no bubbles.
const NAMES = ['Eliza', 'Botty', 'n00b', 'l33t', 'Zer0Cool', 'phreak', 'sk8er', 'Cr4sh', 'ChanBot', '^Spike^', 'xXDarkXx', 'MoonDog', 'Clod', 'DarkAngel', 'Spl4t', 'AcidBurn', 'NightHawk', 'pixel', 'Wolfie', 'Vortex', 'Gh0st', 'Hax0r', 'Byte_Me', 'Rooster', 'Zephyr', 'Bl4ze', 'NullPtr', 'CyberPunk', 'Dr_Pepper', 'Mantis', 'Echo', 'Kilroy', 'Neo', 'Trinity', 'Pho3nix', 'Sh4dow', 'Glitch', 'Turbo', 'Quasar', 'Nibbler', 'Maverick', 'DJ_Static', 'Pingu', 'L0ki', 'Razor', 'Orbit', 'Sn1per', 'Cobalt', 'Taz', 'Jinx']

// Background jobs and scripts are bots, not people: their own pool of nicks.
const BOTS = ['cron-bot', '^ci^', 'MakeBot', 'Watcher', 'NickServ', 'ChanServ', 'LogBot', 'DeployBot', 'Sentinel', 'TestBot', 'Janitor', 'Relay']

// Colours for everyone but the person (red), Claude (green) and the yellow highlight.
const COLOURS = ['#ff9933', '#55ffff', '#ff55ff', '#5599ff', '#cc99ff', '#ffaa77', '#99dd55', '#ff7799']

// FNV-1a hash of the seed feeding a mulberry32 generator: small, deterministic.
const seededRandom = (seed: string): (() => number) => {
  let h = 2166136261

  for (let i = 0; i < seed.length; i++) {
    h = Math.imul(h ^ seed.charCodeAt(i), 16777619)
  }

  let a = h >>> 0

  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)

    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export const register: Register = (on, options) => {
  // Settings: the person's own nick (empty means the computer's username) and the
  // list agents and the session draw their nicks from (empty means NAMES).
  const ownNick = String(options.nick ?? '').trim()
  const listed = String(options.nicks ?? '')
    .split(',')
    .map(name => name.trim())
    .filter(Boolean)
  const names = listed.length > 0 ? listed : NAMES
  let me = ownNick || 'me'

  // One IRC-style name per session, seeded by the session id: the same session
  // always gets the same nick, across reloads and resumes. Until session.start
  // has read the id, the seed is empty.
  let pool: string[] = []
  let botPool: string[] = []
  let nick = 'Claude'

  // Every other agent loop (subagent, teammate) gets its own nick, kept for the session.
  const agentNicks = new Map<string, string>()
  const toolAgents = new Map<string, string>()
  // A background task or a sender that is not an agent loop, by task id or name.
  const otherNicks = new Map<string, string>()

  const seedWith = (seed: string): void => {
    const random = seededRandom(seed)
    pool = [...names]
    botPool = [...BOTS]

    // Fisher-Yates with the seeded generator.
    for (const list of [pool, botPool]) {
      for (let i = list.length - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1))
        ;[list[i], list[j]] = [list[j]!, list[i]!]
      }
    }

    nick = pool.pop() ?? 'Claude'
    agentNicks.clear()
    toolAgents.clear()
    otherNicks.clear()
  }

  seedWith('')

  on('session.start', async ($, e, next) => {
    if (!ownNick) {
      me = (await $.env.get('USERNAME')) ?? (await $.env.get('USER')) ?? 'me'
    }

    const env = await $.process.hookEnv()
    const id = env.CLAUDE_CODE_SESSION_ID

    if (id) {
      seedWith(id)
    }

    return next(e)
  })

  const nickFor = (agentId: string): string => {
    let name = agentNicks.get(agentId)

    if (name === undefined) {
      name = pool.pop() ?? `Agent${agentNicks.size + 1}`
      agentNicks.set(agentId, name)
    }

    return name
  }

  // A stable colour per nick, so one speaker always looks the same.
  const colourFor = (name: string): string => {
    let h = 0

    for (let i = 0; i < name.length; i++) {
      h = (Math.imul(h, 31) + name.charCodeAt(i)) >>> 0
    }

    return COLOURS[h % COLOURS.length]!
  }

  // Who a row that is not the person's speaks as, worked out with no waiting: a render must never
  // stall. A subagent or teammate (its row names a sender) keeps the nick it has on
  // its tool lines; a background shell or monitor (a task with no sender) takes a bot
  // nick; any other sender (a peer session, a channel) is shown by its own name.
  const speakerFor = (task: { id?: string } | undefined, from: { name: string } | undefined): string | undefined => {
    if (task?.id !== undefined) {
      if (from !== undefined || agentNicks.has(task.id)) {
        return nickFor(task.id)
      }

      let bot = otherNicks.get(task.id)

      if (bot === undefined) {
        bot = botPool.pop() ?? `Bot${otherNicks.size + 1}`
        otherNicks.set(task.id, bot)
      }

      return bot
    }

    return from?.name
  }

  // Time of each message, shown on the left like an mIRC log: [14:32].
  // Taken the first time a message is drawn (or from the engine's own stamp when
  // it gives one), then kept, so re-renders and streaming do not change it.
  const stamps = new Map<string, string>()
  const clock = (d: Date): string =>
    `[${[d.getHours(), d.getMinutes()].map(n => String(n).padStart(2, '0')).join(':')}]`
  const stampFor = (key: string, given?: unknown): string => {
    let at = stamps.get(key)

    if (at === undefined) {
      const parsed = typeof given === 'string' || typeof given === 'number' ? new Date(given) : undefined
      at = clock(parsed !== undefined && !Number.isNaN(parsed.getTime()) ? parsed : new Date())
      stamps.set(key, at)
    }

    return at
  }
  const STAMP_WIDTH = 8

  // Remember which agent made each tool call, so its row can carry that agent's nick.
  on('tool.call', ($, e, next) => {
    if (e.agentId !== undefined) {
      toolAgents.set(e.tool_use_id, nickFor(e.agentId))
    }

    return next(e)
  })

  // Agents join and leave the channel, which is named after the project folder.
  const channel = (root: string): string => `#${root.split(/[\\/]/).filter(Boolean).pop() ?? 'claude'}`

  // mIRC event colours. The lines are drawn on rows the mod renders, because
  // $.ui.log can only print dim text.
  const JOIN_COLOUR = '#00c000'
  const QUIT_COLOUR = '#5c7cfa'
  const MODE_COLOUR = '#009300'
  const joins = new Map<string, { agentId: string; line: string; background: boolean }>()
  const quits = new Map<string, string>()

  on('agent.spawn', async ($, e, next) => {
    const result = await next(e)

    if ('agentId' in result && result.agentId !== undefined) {
      const name = nickFor(result.agentId)
      const line = `*** ${name} (${name.toLowerCase()}@${e.subagentType}) has joined ${channel(await $.session.root())}`
      joins.set(e.tool_use_id, { agentId: result.agentId, line, background: e.background })
      $.ui.invalidate('ui.render')
    }

    return result
  })

  on('agent.report', ($, e, next) => {
    const reason = e.status === 'completed' ? 'Quit: done' : e.status === 'failed' ? 'Ping timeout' : 'Killed'
    quits.set(e.agentId, `*** ${nickFor(e.agentId)} has quit (${reason})`)
    $.ui.invalidate('ui.render')

    return next(e)
  })

  // The permission mode, as a ChanServ mode line. The engine has no event for the
  // switch itself, so it is noticed on the next prompt or tool call that carries it.
  const MODES: Record<string, string> = {
    default: '-m',
    plan: '+m',
    acceptEdits: '+v',
    auto: '+o',
    dontAsk: '+b',
    bypassPermissions: '+q',
  }
  let mode: string | undefined

  const isNewMode = (e: { permission_mode?: string; agent_id?: string }): boolean => {
    // A subagent's own mode is not the channel's.
    if (e.agent_id !== undefined || e.permission_mode === undefined || e.permission_mode === mode) {
      return false
    }

    mode = e.permission_mode

    return true
  }

  on('classic.UserPromptSubmit', ($, e, next) => {
    if (isNewMode(e)) {
      $.ui.invalidate('ui.render')
    }

    return next(e)
  })

  on('classic.PostToolUse', ($, e, next) => {
    if (isNewMode(e)) {
      $.ui.invalidate('ui.render')
    }

    return next(e)
  })

  on('ui.render', { component: 'SessionMode' }, ($, e, next) => {
    if (mode === undefined) {
      return next(e)
    }

    const { Box, Text } = $.ui.resolve(e)

    return (
      <Box flexDirection="row" gap={1}>
        {e.props.modes.length === 0 ? null : <Text dimColor>{e.props.modes.join(' & ')}</Text>}
        <Text bold color={MODE_COLOUR}>
          *** ChanServ sets mode: {MODES[mode] ?? '+?'} #{nick}
        </Text>
      </Box>
    )
  })

  // Event lines, as a channel prints them: the spinner says what the nick is doing,
  // the turn footer is a server notice, the notices under the logo are server notices.
  on('ui.render', { component: 'Spinner' }, ($, e, next) => {
    const doing =
      e.props.mode === 'responding'
        ? 'typing'
        : e.props.mode === 'tool-use' || e.props.mode === 'tool-input'
          ? 'running a tool'
          : e.props.mode === 'requesting'
            ? 'connecting'
            : 'thinking'

    return next({ ...e, props: { ...e.props, message: `* #${nick} is ${doing}` } })
  })

  on('ui.render', { component: 'TurnDuration' }, ($, e, next) => {
    // The waiting line and the ctrl+o view keep the engine's own drawing.
    if (e.props.isExpanded === true || e.props.waitingFor !== undefined) {
      return next(e)
    }

    const { Box, Text } = $.ui.resolve(e)
    const seconds = Math.round(e.props.durationMs / 1000)
    const took = seconds < 60 ? `${seconds}s` : `${Math.floor(seconds / 60)}m ${seconds % 60}s`

    // A blank line below it gives the prompt some room.
    return (
      <Box marginBottom={1}>
        <Text color="#33aaaa">*** {e.props.word} for {took}</Text>
      </Box>
    )
  })

  on('ui.render', { component: 'InfoNotice' }, ($, e, next) =>
    next({ ...e, props: { ...e.props, text: `*** ${e.props.text}` } }),
  )

  // Tool calls as "* action" lines, like /me in a channel.
  on('ui.render', { component: 'ToolUse' }, async ($, e, next) => {
    const { Box, Text } = $.ui.resolve(e)
    const body = await next(e)
    const agent = toolAgents.get(e.props.tool_use_id)

    const row = (
      <Box flexDirection="row" gap={1}>
        <Box marginTop={1} gap={1}>
          <Text color="#33aaaa">***</Text>
          {agent === undefined ? null : <Text color={colourFor(agent)}>{agent} &gt;</Text>}
        </Box>
        <Box flexShrink={1}>{body}</Box>
      </Box>
    )
    const joined = joins.get(e.props.tool_use_id)

    if (joined === undefined) {
      return row
    }

    const left = joined.background ? undefined : quits.get(joined.agentId)

    return (
      <Box flexDirection="column">
        <Box marginTop={1}>
          <Text color={JOIN_COLOUR}>{joined.line}</Text>
        </Box>
        {row}
        {left === undefined ? null : <Text color={QUIT_COLOUR}>{left}</Text>}
      </Box>
    )
  })

  on('ui.render', { component: 'UserMessage' }, ($, e, next) => {
    // Task notifications, subagent hand-backs and peer messages are not the person talking.
    // The person's own prompts, plus rows the engine did not stamp that have no
    // sender and no task (a slash command's echo), are the person's.
    const { kind } = e.props.origin
    const isMine =
      kind === 'composer' ||
      kind === 'bridge' ||
      (kind === 'unclassified' && e.props.from === undefined && e.props.task === undefined)

    const { Box, Text } = $.ui.resolve(e)
    const p = e.props as Record<string, any>

    if (!isMine) {
      // The ctrl+o view keeps the engine's own drawing, so a long hand-back reads in full.
      if (e.props.isExpanded) {
        return next(e)
      }

      // A background task or an agent talking: its own nick, in its own colour.
      const speaker = speakerFor(e.props.task, e.props.from)

      if (speaker === undefined) {
        return next(e)
      }

      const at = stampFor(String(p.uuid ?? p.id ?? p.messageId ?? `t:${e.props.task?.id ?? speaker}:${e.props.text}`), p.timestamp)
      const task = e.props.task
      const seconds = task?.durationMs === undefined ? undefined : Math.round(task.durationMs / 1000)
      const took = seconds === undefined ? '' : seconds < 60 ? `${seconds}s` : `${Math.floor(seconds / 60)}m ${seconds % 60}s`
      const note = [task?.status === 'completed' && took === '' ? undefined : task?.status, took].filter(Boolean).join(', ')

      const left = task?.id === undefined ? undefined : quits.get(task.id)
      const said = (
        <Box flexDirection="row">
          <Box flexShrink={0} width={STAMP_WIDTH}>
            <Text color="#888888">{at}</Text>
          </Box>
          <Box flexShrink={0} marginRight={2}>
            <Text bold color={colourFor(speaker)}>&lt;{speaker}&gt;</Text>
          </Box>
          <Box flexShrink={1}>
            <Text>
              {e.props.text}
              {note === '' ? null : <Text color="#888888"> ({note})</Text>}
            </Text>
          </Box>
        </Box>
      )

      return left === undefined ? (
        said
      ) : (
        <Box flexDirection="column">
          {said}
          <Text color={QUIT_COLOUR}>{left}</Text>
        </Box>
      )
    }

    const at = stampFor(String(p.uuid ?? p.id ?? p.messageId ?? `u:${e.props.text}`), p.timestamp)

    return (
      <Box flexDirection="row">
        <Box flexShrink={0} width={STAMP_WIDTH}>
          <Text color="#888888">{at}</Text>
        </Box>
        <Box flexShrink={0} marginRight={2}>
          <Text bold color="#ff5555">&lt;@{me}&gt;</Text>
        </Box>
        <Box flexShrink={1}>
          <Text bold color="#ffffff">{e.props.text}</Text>
        </Box>
      </Box>
    )
  })

  // Claude's replies: a coloured <Claude> nick in front of the first block,
  // later blocks indented to line up. The body keeps the default markdown.
  on('ui.render', { component: 'AssistantMessage' }, async ($, e, next) => {
    const { Box, Markdown, Text } = $.ui.resolve(e)
    // Drawn with Markdown, not next(e), so the engine's own bullet is gone.
    // A block that ends in a question is Claude asking the person for something back:
    // draw it as a channel highlight (yellow block, black text) and mark the body.
    const isAsking = /\?[\s*_`)"'»]*$/.test(e.props.text.trim())

    const label = isAsking ? (
      <Text bold color="#000000" backgroundColor="#ffff55">
        &lt;#{nick}&gt;
      </Text>
    ) : (
      <Text bold color="#55ff55">
        {e.props.isFirstOfReply ? '<#' + nick + '>' : ''}
      </Text>
    )

    // The engine sizes a table to the whole terminal width, so beside the nick it
    // would overflow and wrap: a block with a table puts the nick on its own line
    // and gives the table the full width.
    const p = e.props as Record<string, any>
    const at = stampFor(
      String(p.uuid ?? p.id ?? p.messageId ?? `a:${e.props.text.slice(0, 60)}`),
      p.timestamp,
    )
    const stampBox = (
      <Box flexShrink={0} width={STAMP_WIDTH}>
        <Text color="#888888">{e.props.isFirstOfReply ? at : ''}</Text>
      </Box>
    )
    const hasTable = /^\s*\|[-:| ]+\|\s*$/m.test(e.props.text)

    if (hasTable) {
      return (
        <Box flexDirection="column">
          {isAsking || e.props.isFirstOfReply ? (
            <Box flexDirection="row">
              {stampBox}
              {label}
            </Box>
          ) : null}
          <Markdown text={e.props.text} />
        </Box>
      )
    }

    return (
      <Box flexDirection="row">
        {stampBox}
        <Box width={nick.length + 5} flexShrink={0}>
          {label}
        </Box>
        <Box flexShrink={1}>
          <Markdown text={e.props.text} />
        </Box>
      </Box>
    )
  })
}
