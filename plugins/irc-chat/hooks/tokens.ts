// Token tally per prompt: what each request of a turn used, summed, so the closing
// line can say what the prompt cost and /tokens can say which prompts cost most.

export type Tally = {
  fresh: number
  cached: number
  written: number
  output: number
  steps: number
  agentTokens: number
}

type Usage = {
  input_tokens: number
  output_tokens: number
  cache_read_input_tokens: number
  cache_creation_input_tokens: number
}

export type Entry = { label: string; tally: Tally }

const empty = (): Tally => ({ fresh: 0, cached: 0, written: 0, output: 0, steps: 0, agentTokens: 0 })

// 12345 -> 12.3k, 1234567 -> 1.23M
export const compact = (n: number): string =>
  n < 1000 ? String(n) : n < 1_000_000 ? `${(n / 1000).toFixed(n < 10_000 ? 1 : 0)}k` : `${(n / 1_000_000).toFixed(2)}M`

// Everything the prompt sent and received, the cache included.
export const total = (t: Tally): number => t.fresh + t.cached + t.written + t.output

export const createLedger = (keep = 200) => {
  const entries: Entry[] = []
  let current: Entry = { label: '(start)', tally: empty() }

  return {
    // A new prompt starts a new tally; the old one stays in the ledger when it was used.
    begin: (label: string): void => {
      if (current.tally.steps > 0) {
        entries.push(current)

        if (entries.length > keep) {
          entries.shift()
        }
      }

      current = { label: label.replace(/\s+/g, ' ').trim().slice(0, 60), tally: empty() }
    },
    // A subagent's request counts apart, so the main loop's figure stays its own.
    add: (usage: Usage, isAgent: boolean): void => {
      const { tally } = current
      tally.steps += 1

      if (isAgent) {
        tally.agentTokens +=
          usage.input_tokens + usage.output_tokens + usage.cache_read_input_tokens + usage.cache_creation_input_tokens

        return
      }

      tally.fresh += usage.input_tokens
      tally.cached += usage.cache_read_input_tokens
      tally.written += usage.cache_creation_input_tokens
      tally.output += usage.output_tokens
    },
    current: (): Entry => current,
    // The prompts that used most, biggest first, the running one included.
    top: (count: number): Entry[] =>
      [...entries, current]
        .filter(entry => entry.tally.steps > 0)
        .sort((a, b) => total(b.tally) + b.tally.agentTokens - (total(a.tally) + a.tally.agentTokens))
        .slice(0, count),
    all: (): Tally => {
      const sum = empty()

      for (const { tally } of [...entries, current]) {
        sum.fresh += tally.fresh
        sum.cached += tally.cached
        sum.written += tally.written
        sum.output += tally.output
        sum.steps += tally.steps
        sum.agentTokens += tally.agentTokens
      }

      return sum
    },
  }
}

// "38k tokens (in 3.1k, cached 31k, out 4k) + 12k agents"
export const describe = (t: Tally): string => {
  const parts = [`in ${compact(t.fresh + t.written)}`, `cached ${compact(t.cached)}`, `out ${compact(t.output)}`]
  const agents = t.agentTokens > 0 ? ` + ${compact(t.agentTokens)} agents` : ''

  return `${compact(total(t))} tokens (${parts.join(', ')})${agents}`
}
