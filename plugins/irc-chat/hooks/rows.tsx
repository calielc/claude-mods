// How the rows look. Each takes the surface's elements and returns a tree.
import type { Elements } from 'claude-code'

import { codeOf, splitBlocks } from './markdown'

type Ui = Pick<Elements[keyof Elements], 'Box' | 'Text' | 'Markdown'>
type ReplyUi = Ui & Pick<Elements[keyof Elements], 'Button'>

// mIRC event colours.
export const JOIN_COLOUR = '#00c000'
export const QUIT_COLOUR = '#5c7cfa'
export const MODE_COLOUR = '#009300'
export const NOTICE_COLOUR = '#33aaaa'

// A dark slate that the syntax colours stay readable on.
const CODE_BACKGROUND = '#1e2633'

const STAMP_WIDTH = 8

const stamp = ({ Box, Text }: Ui, at: string) => (
  <Box flexShrink={0} width={STAMP_WIDTH}>
    <Text color="#888888">{at}</Text>
  </Box>
)

// [14:32] <nick> text, for the person, agents and bots.
export const chatRow = (
  ui: Ui,
  row: { at: string; nick: string; colour: string; text: string; bold?: boolean; textColour?: string; note?: string },
) => {
  const { Box, Text } = ui

  return (
    <Box flexDirection="row">
      {stamp(ui, row.at)}
      <Box flexShrink={0} marginRight={2}>
        <Text bold color={row.colour}>&lt;{row.nick}&gt;</Text>
      </Box>
      <Box flexShrink={1}>
        <Text bold={row.bold} color={row.textColour}>
          {row.text}
          {row.note ? <Text color="#888888"> ({row.note})</Text> : null}
        </Text>
      </Box>
    </Box>
  )
}

// Plain prose that names the person shows their nick in their own red, like an mIRC
// highlight. Markdown cannot colour one word, so only a paragraph with no markdown in it
// is drawn that way; any other paragraph stays Markdown.
const isPlain = (paragraph: string, person: string): boolean => {
  const rest = paragraph.split(person).join('')

  return !/[*_`\[\]<>|~#]/.test(rest) && !/^\s*([-+]|\d+[.)])\s/m.test(rest)
}

const prose = ({ Box, Markdown, Text }: ReplyUi, body: string, person: string) => {
  if (person === '' || !body.includes(person)) {
    return <Markdown text={body} />
  }

  return (
    <Box flexDirection="column" gap={1}>
      {body.split(/\n{2,}/).map(paragraph =>
        paragraph.includes(person) && isPlain(paragraph, person) ? (
          <Text>
            {paragraph.split(person).flatMap((piece, i) =>
              i === 0
                ? [piece]
                : [
                    <Text key={`n${i}`} bold color="#ff5555">
                      {person}
                    </Text>,
                    piece,
                  ],
            )}
          </Text>
        ) : (
          <Markdown text={paragraph} />
        ),
      )}
    </Box>
  )
}

// Claude's replies. Prose and code blocks are indented beside the nick; the copy button
// gives the code without that padding. Tables start at the left edge: sized to the whole
// terminal width, they would wrap.
export const replyRow = (
  ui: ReplyUi,
  reply: { at: string; nick: string; person: string; text: string; isFirst: boolean; copy: (code: string, surface: string) => void; hasBackground: boolean; hasCopyButton: boolean },
) => {
  const { Box, Button, Markdown, Text } = ui
  // A block that ends in a question is Claude asking for something back: highlight the nick.
  const isAsking = /\?[\s*_`)"'»]*$/.test(reply.text.trim())
  const labelWidth = reply.nick.length + 5

  const label = isAsking ? (
    <Text bold color="#000000" backgroundColor="#ffff55">
      &lt;#{reply.nick}&gt;
    </Text>
  ) : (
    <Text bold color="#55ff55">
      {reply.isFirst ? '<#' + reply.nick + '>' : ''}
    </Text>
  )
  const stampBox = stamp(ui, reply.isFirst ? reply.at : '')

  const beside = (body: string) => (
    <Box flexDirection="row">
      {stampBox}
      <Box width={labelWidth} flexShrink={0}>
        {label}
      </Box>
      <Box flexShrink={1}>{prose(ui, body, reply.person)}</Box>
    </Box>
  )

  const parts = splitBlocks(reply.text)

  if (parts.every(part => !part.isWide)) {
    return beside(reply.text)
  }

  return (
    <Box flexDirection="column" gap={1}>
      {parts[0]!.isWide && (isAsking || reply.isFirst) ? (
        <Box flexDirection="row">
          {stampBox}
          {label}
        </Box>
      ) : null}
      {parts.map((part, i) =>
        part.isWide && /^(```|~~~)/.test(part.body) ? (
          // A code block, on its own background and only as wide as the code.
          <Box flexDirection="column" alignSelf="flex-start" marginLeft={STAMP_WIDTH + labelWidth}>
            <Box backgroundColor={reply.hasBackground ? CODE_BACKGROUND : undefined}>
              <Markdown text={part.body} />
            </Box>
            {reply.hasCopyButton ? (
              <Button
                key={`copy:${reply.at}:${i}:${part.body.slice(0, 60)}`}
                label="copy"
                dimColor
                onPress={press => reply.copy(codeOf(part.body), press.surface)}
              />
            ) : null}
          </Box>
        ) : part.isWide ? (
          <Markdown text={part.body} />
        ) : i === 0 ? (
          beside(part.body)
        ) : (
          <Box paddingLeft={STAMP_WIDTH + labelWidth}>
            <Box flexShrink={1}>{prose(ui, part.body, reply.person)}</Box>
          </Box>
        ),
      )}
    </Box>
  )
}
