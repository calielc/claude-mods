// Who is who in the channel: the session, its agents and background bots.

export const NAMES = ['Eliza', 'Botty', 'n00b', 'l33t', 'Zer0Cool', 'phreak', 'sk8er', 'Cr4sh', 'ChanBot', '^Spike^', 'xXDarkXx', 'MoonDog', 'Clod', 'DarkAngel', 'Spl4t', 'AcidBurn', 'NightHawk', 'pixel', 'Wolfie', 'Vortex', 'Gh0st', 'Hax0r', 'Byte_Me', 'Rooster', 'Zephyr', 'Bl4ze', 'NullPtr', 'CyberPunk', 'Dr_Pepper', 'Mantis', 'Echo', 'Kilroy', 'Neo', 'Trinity', 'Pho3nix', 'Sh4dow', 'Glitch', 'Turbo', 'Quasar', 'Nibbler', 'Maverick', 'DJ_Static', 'Pingu', 'L0ki', 'Razor', 'Orbit', 'Sn1per', 'Cobalt', 'Taz', 'Jinx']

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

// A stable colour per nick, so one speaker always looks the same.
export const colourFor = (name: string): string => {
  let h = 0

  for (let i = 0; i < name.length; i++) {
    h = (Math.imul(h, 31) + name.charCodeAt(i)) >>> 0
  }

  return COLOURS[h % COLOURS.length]!
}

export const createNicks = (names: readonly string[]) => {
  let pool: string[] = []
  let botPool: string[] = []
  let session = 'Claude'
  // Every other agent loop (subagent, teammate) gets its own nick, kept for the session.
  const agents = new Map<string, string>()
  // A background task or a sender that is not an agent loop, by task id.
  const bots = new Map<string, string>()

  // The same seed (the session id) always gives the same nicks, across reloads and resumes.
  const seed = (value: string): void => {
    const random = seededRandom(value)
    pool = [...names]
    botPool = [...BOTS]

    // Fisher-Yates with the seeded generator.
    for (const list of [pool, botPool]) {
      for (let i = list.length - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1))
        ;[list[i], list[j]] = [list[j]!, list[i]!]
      }
    }

    session = pool.pop() ?? 'Claude'
    agents.clear()
    bots.clear()
  }

  const forAgent = (agentId: string): string => {
    let name = agents.get(agentId)

    if (name === undefined) {
      name = pool.pop() ?? `Agent${agents.size + 1}`
      agents.set(agentId, name)
    }

    return name
  }

  const forBot = (taskId: string): string => {
    let name = bots.get(taskId)

    if (name === undefined) {
      name = botPool.pop() ?? `Bot${bots.size + 1}`
      bots.set(taskId, name)
    }

    return name
  }

  // Who a row that is not the person's speaks as. A subagent or teammate (its row names
  // a sender) keeps the nick it has on its tool lines; a background shell or monitor (a
  // task with no sender) takes a bot nick; any other sender is shown by its own name.
  const speakerFor = (task: { id?: string } | undefined, from: { name: string } | undefined): string | undefined => {
    if (task?.id === undefined) {
      return from?.name
    }

    return from !== undefined || agents.has(task.id) ? forAgent(task.id) : forBot(task.id)
  }

  seed('')

  return { seed, forAgent, speakerFor, session: (): string => session }
}
