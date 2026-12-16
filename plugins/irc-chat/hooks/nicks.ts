// Who is who in the channel: the session, its agents and background bots, all from one list of nicks.

export const NAMES = [
  'Eliza', 'Botty', 'n00b', 'l33t', 'Zer0Cool', 'phreak',
  'sk8er', 'Cr4sh', 'ChanBot', '^Spike^', 'xXDarkXx', 'MoonDog',
  'Clod', 'DarkAngel', 'Spl4t', 'AcidBurn', 'NightHawk', 'pixel',
  'Wolfie', 'Vortex', 'Gh0st', 'Hax0r', 'Byte_Me', 'Rooster',
  'Zephyr', 'Bl4ze', 'NullPtr', 'CyberPunk', 'Dr_Pepper', 'Mantis',
  'Echo', 'Kilroy', 'Neo', 'Trinity', 'Pho3nix', 'Sh4dow',
  'Glitch', 'Turbo', 'Quasar', 'Nibbler', 'Maverick', 'DJ_Static',
  'Pingu', 'L0ki', 'Razor', 'Orbit', 'Sn1per', 'Cobalt',
  'Taz', 'Jinx', 'xX_Sniper_Xx', '|Sk8r|', '-=Dragon=-', '[DeViL]',
  '~Angel~', '`Rebel`', '^Cool^Guy^', 'xXx_Killa_xXx', 'DaRk_PhOeNiX', 'CoolDude99',
  'SexyChick_85', 'SkaterBoi_01', 'Punk_Rock_Girl', 'BackStreetFan', 'Britney4Ever', 'EminemFan_X',
  'Linkin_Park_88', 'SlimShady_MM', 'Tupac_Lives', 'MatrixFan_01', 'Neo_Wannabe', 'Napster_Kid',
  'KaZaA_Lite', 'Winamp_Rox', 'LimeWire_Guy', 'ICQ_UIN_4242', 'AIM_Away', 'MSN_Girl_X',
  'Hotmail_Hax', 'SubSeven', 'Netbus_Lamer', 'Trojan_Horse', 'Script_Kiddie', 'l33t_h4x0r',
  '1337_Skillz', 'H4ck3r_Man', 'phr34k_01', 'N3tw0rk_G0d', 'Cyb3r_Wolf', 'Dark_Lord_666',
  'Evil_Genius', 'Mr_Anderson', 'Zero_Cool_2', 'Crash_Override', 'The_Plague', 'Acid_Rain',
  'Lord_Nikon', 'Cereal_Killer', 'Phantom_Phreak', 'Razor_Blade', 'Joey_Pardella', 'Kate_Libby',
  'Dade_Murphy', 'Eugene_Belford', 'DJ_Trance_01', 'Techno_Viking', 'Rave_Kid_99', 'Raver_Girl',
  'Glowstick', 'Phat_Beatz', 'Bass_Junkie', 'Trance_Queen', 'House_Of_Pain', 'Dr_Dre_Fan',
  'Snoop_D', 'Ice_Cube_X', 'Vanilla_Ice', 'Hammer_Time', 'MC_Lamer', 'DJ_Mirc_Rulez',
  'mIRC_Addict', 'mIRC_Script', 'ChanServ_Fan', 'NickServ_Pwn', 'Eggdrop_Bot', 'Bitchx_User',
  'Xchat_Kid', 'Ircii_Old', 'Trillian_Pro', 'Gaim_Boy', 'Kopete_Girl', 'Quakenet_Guy',
  'EFnet_Oldie', 'Undernet_Vet', 'DALnet_Girl', 'IRCnet_Pro', 'Freenode_Kid', 'Op_Me_Plz',
  'Kick_Me_Pls', 'Ban_Me_Not', 'Flood_Master', 'Spam_Bot_3000', 'Warez_King', 'Warez_Dud3',
  'DivX_Guy', 'MP3_Collector', 'Mod_Chip', 'Kazaa_Pwn', 'Gnutella_G', 'Bearshare',
  'Morpheus_X', 'Soulseek_Joe', 'Blink_182_Fan', 'Sum41_Rules', 'Green_Day_01', 'Good_Charlotte',
  'Simple_Plan', 'Avril_Fan_01', 'Evanescence_X', 'Nickelback_Lol', 'Limp_Bizkit', 'Korn_Kid',
  'System_Of_Down', 'Slipknot_666', 'Metallica_Rox', 'Iron_Maiden_X', 'Nirvana_4Ever', 'Smells_Like_TS',
  'Pokemon_Master', 'Digimon_Tamer', 'DBZ_Goku_99', 'Vegeta_Rulez', 'Naruto_Fan_X', 'Zelda_Freak',
  'Mario_64_Kid', 'Halo_Master_Chief', 'CounterStrike_Pro', 'CS_Camper', 'AWP_Only_Plz', 'Quake3_Fragger',
  'Unreal_T_Guy', 'StarCraft_Zerg', 'WarCraft_Orc', 'Diablo2_Sorc', 'Everquest_Addict', 'Runescape_Mage',
  'Gamer_Girl_88', 'Noob_Slayer', 'Pwned_By_Me', 'Own3d_Lol', 'FTW_Dude', 'OMG_WTF_BBQ',
  'ROFL_Copter', 'LOL_Cat_01', 'BRB_Pizza', 'AFK_Zzz', 'GTG_Mom', 'TTYL_Bye',
  'BBL_Dinner', 'ASL_Plz', 'Cyber_Lover_X', 'Lonely_Heart_01', 'Single_n_Bored', 'Bored_At_Work',
  'Home_Alone_99', 'Study_Hall_Kid', 'School_Sucks', 'Detention_Boy', 'Prom_Queen_04', 'Class_Clown',
  'Sk8_or_Die', 'Skate_Punk_X', 'Surfer_Dude_01', 'Beach_Bum', 'Snow_Boarder', 'Biker_Chick',
  'Hot_Rod_X', 'Muscle_Car_Guy', 'Ricer_Boy', 'Fast_n_Furious', 'Midnight_Rider', 'Night_Owl_01',
  'Moon_Child', 'Star_Dust', 'Sun_Shine_88', 'Rain_Man', 'Thunder_Cat', 'Fire_Fly',
  'Ice_Queen', 'Snow_Angel_X', 'Black_Cat_13', 'White_Wolf', 'Red_Dragon_7', 'Blue_Ninja',
  'Green_Goblin_X', 'Pink_Panther', 'Silver_Surfer', 'Golden_Boy', 'Iron_Fist', 'Steel_Wolf',
  'Shadow_Fox', 'Ghost_Dog', 'Hell_Raiser', 'Dark_Knight_X', 'Lone_Wolf_77', 'Last_Samurai',
  'Ronin_X', 'Sk8ter_Girl_X', 'Matrix_Reloaded', 'Fight_Club_99', 'Tyler_Durden', 'Big_Pimpin_01',
  'Cheese_Whiz', 'Pizza_Rolls', 'Mountain_Dew_X',
]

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
  let session = 'Claude'
  // Every other agent loop (subagent, teammate) gets its own nick, kept for the session.
  const agents = new Map<string, string>()
  // A background task or a sender that is not an agent loop, by task id.
  const bots = new Map<string, string>()
  // The agents of each subagent type, oldest first. A hand-back row can name its sender only by
  // that type ("general-purpose"), before it carries the id of the agent.
  const byType = new Map<string, string[]>()
  // The agent that a hand-back row was matched to, by the text of the row. A row is drawn again on
  // every render, so the match must not change.
  const claimed = new Map<string, string>()

  // The same seed (the session id) always gives the same nicks, across reloads and resumes.
  const seed = (value: string): void => {
    const random = seededRandom(value)
    pool = [...names]

    // Fisher-Yates with the seeded generator.
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1))
      ;[pool[i], pool[j]] = [pool[j]!, pool[i]!]
    }

    session = pool.pop() ?? 'Claude'
    agents.clear()
    bots.clear()
    byType.clear()
    claimed.clear()
  }

  // An agent has started: remember its type, so a row that names only the type finds its nick.
  const spawned = (agentId: string, type: string | undefined): void => {
    if (type === undefined) {
      return
    }

    const ids = byType.get(type) ?? []

    if (!ids.includes(agentId)) {
      ids.push(agentId)
    }

    byType.set(type, ids)
  }

  // The nick for a row that names a sender by its type. With several agents of one type, the oldest
  // agent that has no hand-back row yet speaks first. Without a match the sender name stays.
  const forType = (type: string, text: string): string => {
    const known = claimed.get(`${type}\n${text}`)

    if (known !== undefined) {
      return forAgent(known)
    }

    const ids = byType.get(type) ?? []
    const taken = new Set(claimed.values())
    const id = ids.find((agentId) => !taken.has(agentId)) ?? ids[ids.length - 1]

    if (id === undefined) {
      return type
    }

    claimed.set(`${type}\n${text}`, id)

    return forAgent(id)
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
      name = pool.pop() ?? `Bot${bots.size + 1}`
      bots.set(taskId, name)
    }

    return name
  }

  // Who a row that is not the person's speaks as. A subagent or teammate (its row names
  // a sender) keeps the nick it has on its tool lines; a background shell or monitor (a
  // task with no sender) takes a bot nick; any other sender is shown by its own name.
  const speakerFor = (
    task: { id?: string } | undefined,
    from: { name: string } | undefined,
    text = ''
  ): string | undefined => {
    if (task?.id === undefined) {
      return from === undefined ? undefined : forType(from.name, text)
    }

    return from !== undefined || agents.has(task.id) ? forAgent(task.id) : forBot(task.id)
  }

  seed('')

  return { seed, forAgent, spawned, speakerFor, session: (): string => session }
}
