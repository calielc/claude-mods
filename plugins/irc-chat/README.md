# irc-chat

A Claude Code mod that draws the chat like an mIRC channel.

```
[14:32]  <@you>        can you check the tests?
[14:32]  <@NightHawk>  Running them now.
*** Gh0st (gh0st@Explore) has joined #my-project
[14:32]  <Gh0st>       Find the failing test (Haiku 5.5, low effort)
*** Gh0st has quit (Quit: done)
```

## Install

Type this in a terminal session of Claude Code:

```
/plugin install irc-chat --marketplace calielc/claude-mods
```

Then run `/reload-plugins`.

## Who is who

| Mark | Speaker |
|---|---|
| `<@name>` | You |
| `<@nick>` | This session's Claude. The nick stays the same when you resume the session |
| `<nick>` | Agents and background jobs, each with its own nick and colour |

When Claude ends a message with a question, its nick is highlighted in yellow.

## Channel events

| Line | When |
|---|---|
| `*** nick has joined #folder` | An agent starts. The channel is named after the project folder. The agent then says its task description as a chat line, with its model and effort: `<nick> description (model, effort)`. This line replaces the Agent tool row, which ctrl+o and errors still show |
| `*** nick has quit (...)` | An agent ends: `Quit: done`, `Ping timeout` (failed) or `Killed` (stopped) |
| `*** ChanServ sets mode: ...` | Shows the permission mode, at the bottom right of the prompt |

The mode line updates at your next prompt or tool call, not at the moment you switch.

| Permission mode | Shown as |
|---|---|
| default | `-m` |
| plan | `+m` |
| accept edits | `+v` |
| auto | `+o` |
| don't ask | `+b` |
| bypass permissions | `+q` |

## Copying text

- Code blocks line up with the text, and the `copy` button copies them without the indent. Tables start at the left edge.
- Each code block has its own background and a `copy` button. The button needs Claude Code to receive mouse clicks.
- Code blocks inside a list stay indented and have no button.
- `/copy` copies a whole reply as plain text.

## Settings

Run `/plugin configure irc-chat@claude-mods`, then `/reload-plugins`.

| Setting | Meaning | When empty |
|---|---|---|
| Your nick | Shown on your prompts | Your computer's username |
| Nick list | Comma-separated nicks for the session, its agents and background jobs | 255 built-in nicks |

These switches are all on by default:

| Switch | What it shows |
|---|---|
| Address you by nick | Claude uses your nick now and then, to get your attention (for example when it asks you something), and most replies do not name you. A plain paragraph that names you shows the nick in the same red as your prompts. A paragraph with lists, code or other markdown keeps its normal colours. The mod adds one line to Claude's instructions, built from your nick setting. |
| Welcome banner | ASCII banner as the first lines of a new conversation, scrolling with it, with the project folder's path. |
| Join and quit lines | Lines when agents start and end. |
| Mode line | ChanServ line for the permission mode. |
| Code background | Background colour behind code blocks. |
| Copy button | A copy button under code blocks. |
| Context warning | Warning when the context window is 80% full. |
| Token usage | The tokens a prompt used (fresh input, cached, output, and subagents) on the closing `***` line, and a `/tokens` command that lists the prompts that used the most. |
| Netsplit lines | Line when an MCP server drops. |

## What it can access

It reads your username (`USERNAME` or `USER`), the session id, the project folder path, the context fill and the names of your MCP tools. It writes to your clipboard only when you press `copy`. It calls no model, so it uses no tokens.

## Files

| File in `hooks/` | Contents |
|---|---|
| `register.tsx` | Connects the events |
| `rows.tsx` | How chat and reply rows look |
| `nicks.ts` | Nicks, colours and who is who |
| `tokens.ts` | The token tally per prompt behind the closing line and `/tokens` |
| `format.ts` | Times and the wording of event lines |
| `markdown.ts` | Finds code blocks and tables |
| `server.tsx` | The banner, context warning and netsplit lines |
