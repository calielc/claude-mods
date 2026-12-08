# claude-mods

Mods for Claude Code. A mod changes how Claude Code looks or behaves on your computer.

| Mod | What it does |
|---|---|
| [`irc-chat`](#irc-chat) | Draws the chat like an mIRC channel |

## irc-chat

```
[14:32]  <@you>        can you check the tests?
[14:32]  <#NightHawk>  Running them now.
*** Gh0st (gh0st@Explore) has joined #my-project
*** Gh0st has quit (Quit: done)
```

### Install

Type this in a terminal session of Claude Code:

```
/plugin install irc-chat --marketplace calielc/claude-mods
```

Then run `/reload-plugins`.

### Who is who

| Mark | Speaker |
|---|---|
| `<@name>` | You |
| `<#nick>` | This session's Claude. The nick stays the same when you resume the session |
| `<nick>` | Agents and background jobs, each with its own nick and colour |

When Claude ends a message with a question, its nick is highlighted in yellow.

### Channel events

| Line | When |
|---|---|
| `*** nick has joined #folder` | An agent starts. The channel is named after the project folder |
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

### Copying text

- Code blocks and tables start at the left edge, so a copy has no padding in front.
- Each code block has its own background and a `copy` button. The button needs Claude Code to receive mouse clicks.
- Code blocks inside a list stay indented and have no button.
- `/copy` copies a whole reply as plain text.

### Settings

Run `/plugin configure irc-chat@claude-mods`, then `/reload-plugins`.

| Setting | Meaning | When empty |
|---|---|---|
| Your nick | Shown on your prompts | Your computer's username |
| Nick list | Comma-separated nicks for the session and its agents | 50 built-in nicks |

These switches are all on by default:

| Switch | What it shows |
|---|---|
| Welcome banner | ASCII banner above the prompt in a new conversation. |
| Join and quit lines | Lines when agents start and end. |
| Mode line | ChanServ line for the permission mode. |
| Code background | Background colour behind code blocks. |
| Copy button | A copy button under code blocks. |
| Context warning | Warning when the context window is 80% full. |
| Netsplit lines | Line when an MCP server drops. |

### What it can access

It reads your username (`USERNAME` or `USER`), the session id, the project folder name, the context fill and the names of your MCP tools. It writes to your clipboard only when you press `copy`. It calls no model, so it uses no tokens.

## Development

Add your local clone as a marketplace, so that edits load with `/reload-plugins`:

```
claude plugin marketplace add <path to the clone>
claude plugin install irc-chat@claude-mods
```

Check a mod with `claude plugin validate plugins/<mod>`.

| File in `plugins/irc-chat/hooks/` | Contents |
|---|---|
| `register.tsx` | Connects the events |
| `rows.tsx` | How chat and reply rows look |
| `nicks.ts` | Nicks, colours and who is who |
| `format.ts` | Times and the wording of event lines |
| `markdown.ts` | Finds code blocks and tables |
| `server.tsx` | The banner, context warning and netsplit lines |

Changes go to `main` through a pull request titled `type: description`.

## Licence

[MIT](LICENSE)
