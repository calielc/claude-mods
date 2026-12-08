export type Block = { isWide: boolean; body: string }

// Splits markdown into prose and the blocks drawn from the left edge: fenced code and
// tables. Only a block starting its line counts: one indented in a list stays there.
export const splitBlocks = (text: string): Block[] => {
  const parts: Block[] = []
  let lines: string[] = []
  let fence: string | undefined
  let inTable = false

  const flush = (isWide: boolean): void => {
    const body = lines.join('\n')

    if (body.trim() !== '') {
      parts.push({ isWide, body })
    }

    lines = []
  }

  const source = text.split('\n')

  for (const [i, line] of source.entries()) {
    const marker = /^(`{3,}|~{3,})/.exec(line)?.[1]

    // A table ends at the first line that is not a row.
    if (inTable && !line.startsWith('|')) {
      flush(true)
      inTable = false
    }

    if (fence !== undefined) {
      lines.push(line)

      if (marker?.startsWith(fence) && line.trim() === marker) {
        flush(true)
        fence = undefined
      }

      continue
    }

    if (marker !== undefined) {
      flush(false)
      fence = marker
    } else if (!inTable && line.startsWith('|') && /^\|[-:| ]+\|\s*$/.test(source[i + 1] ?? '')) {
      flush(false)
      inTable = true
    }

    lines.push(line)
  }

  // A block still streaming has no closing fence yet.
  flush(fence !== undefined || inTable)

  return parts
}

// The code inside a fenced block, without its fence lines.
export const codeOf = (block: string): string => {
  const lines = block.trimEnd().split('\n')
  const fence = /^(`{3,}|~{3,})/.exec(lines[0] ?? '')?.[1] ?? '```'
  const isClosed = lines.length > 1 && lines[lines.length - 1]!.startsWith(fence)

  return lines.slice(1, isClosed ? -1 : undefined).join('\n')
}
