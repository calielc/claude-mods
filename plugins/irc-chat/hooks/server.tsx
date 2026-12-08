// Server messages in the band above the prompt: the welcome banner, a full context
// window and MCP servers that dropped.
import type { Elements } from 'claude-code'

type Ui = Pick<Elements[keyof Elements], 'Box' | 'Text'>

const BANNER = [
  '           ___ ____   ____',
  ' _ __ ___ |_ _|  _ \\ / ___|',
  "| '_ ` _ \\ | || |_) | |",
  '| | | | | || ||  _ <| |___',
  '|_| |_| |_|___|_| \\_\\\\____|',
]

// The context percentage from which the warning shows.
export const SENDQ_LIMIT = 80

// The MCP servers behind a tool list: mcp__<server>__<tool>.
export const serversOf = (tools: readonly { name: string; mcp: boolean }[]): string[] => [
  ...new Set(tools.filter(tool => tool.mcp).map(tool => tool.name.split('__')[1] ?? tool.name)),
]

export const serverBand = (ui: Ui, state: { banner: string | undefined; percent: number | undefined; split: string[] }) => {
  const { Box, Text } = ui

  return (
    <Box flexDirection="column">
      {state.banner === undefined ? null : (
        <Box flexDirection="column">
          {BANNER.map(line => (
            <Text color="#00c000">{line}</Text>
          ))}
          <Text color="#33aaaa">*** Welcome to {state.banner}</Text>
        </Box>
      )}
      {state.split.map(name => (
        <Text color="#ff5555">*** Netsplit: {name} &lt;-&gt; claude.local</Text>
      ))}
      {state.percent === undefined || state.percent < SENDQ_LIMIT ? null : (
        <Text bold color="#ffaa00">
          *** Server: SendQ at {state.percent}% (context nearly full)
        </Text>
      )}
    </Box>
  )
}
