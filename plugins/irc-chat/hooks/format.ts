// The words of the channel: times, durations and event lines.

export const duration = (ms: number): string => {
  const seconds = Math.round(ms / 1000)

  return seconds < 60 ? `${seconds}s` : `${Math.floor(seconds / 60)}m ${seconds % 60}s`
}

const clock = (d: Date): string =>
  `[${[d.getHours(), d.getMinutes()].map(n => String(n).padStart(2, '0')).join(':')}]`

// Time of each message, like an mIRC log: [14:32]. Taken the first time a message is
// drawn (or from the engine's own stamp when it gives one), then kept, so re-renders and
// streaming do not change it.
export const createStamps = () => {
  const stamps = new Map<string, string>()

  return (props: object, fallbackKey: string): string => {
    // The id and timestamp are not in the declared props, so they are read loosely.
    const p = props as Record<string, unknown>
    const key = String(p.uuid ?? p.id ?? p.messageId ?? fallbackKey)
    let at = stamps.get(key)

    if (at === undefined) {
      const given = p.timestamp
      const parsed = typeof given === 'string' || typeof given === 'number' ? new Date(given) : undefined
      at = clock(parsed !== undefined && !Number.isNaN(parsed.getTime()) ? parsed : new Date())
      stamps.set(key, at)
    }

    return at
  }
}

// The channel is named after the project folder.
const channel = (root: string): string => `#${root.split(/[\\/]/).filter(Boolean).pop() ?? 'claude'}`

export const joinLine = (name: string, type: string, root: string): string =>
  `*** ${name} (${name.toLowerCase()}@${type}) has joined ${channel(root)}`

// "claude-haiku-5-5-20251001" as "Haiku 5.5". An id of another shape is shown as it is.
const modelName = (id: string): string => {
  const found = /claude-([a-z]+)-(\d+)(?:-(\d{1,2}))?(?!\d)/.exec(id)

  if (found === null) {
    return id
  }

  const [, family = '', major, minor] = found

  return `${family.charAt(0).toUpperCase()}${family.slice(1)} ${major}${minor === undefined ? '' : `.${minor}`}`
}

// What an agent runs on, after its task description. A model that takes no effort has none.
export const runNote = (run: { model: string; effort?: string | number } | undefined): string | undefined =>
  run === undefined
    ? undefined
    : [modelName(run.model), run.effort === undefined ? undefined : `${run.effort} effort`].filter(Boolean).join(', ')

// What the agent says on arriving: its task description, on one line.
export const introText = (description: unknown): string | undefined => {
  const text = typeof description === 'string' ? description.replace(/\s+/g, ' ').trim() : ''

  return text === '' ? undefined : text
}

export const quitLine = (name: string, status: 'completed' | 'failed' | 'stopped'): string => {
  const reason = status === 'completed' ? 'Quit: done' : status === 'failed' ? 'Ping timeout' : 'Killed'

  return `*** ${name} has quit (${reason})`
}

const MODES: Record<string, string> = {
  default: '-m',
  plan: '+m',
  acceptEdits: '+v',
  auto: '+o',
  dontAsk: '+b',
  bypassPermissions: '+q',
}

export const modeLine = (mode: string, nick: string): string =>
  `*** ChanServ sets mode: ${MODES[mode] ?? '+?'} @${nick}`

export const doing = (mode: string): string =>
  mode === 'responding'
    ? 'typing'
    : mode === 'tool-use' || mode === 'tool-input'
      ? 'running a tool'
      : mode === 'requesting'
        ? 'connecting'
        : 'thinking'

// The note after a task's message: its status and how long it took.
export const taskNote = (status: string | undefined, ms: number | undefined): string => {
  const took = ms === undefined ? '' : duration(ms)

  return [status === 'completed' && took === '' ? undefined : status, took].filter(Boolean).join(', ')
}
