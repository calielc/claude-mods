# claude-mods

Mods for Claude Code. A mod changes how Claude Code looks or behaves on your computer.

| Mod | What it does |
|---|---|
| [`irc-chat`](plugins/irc-chat/README.md) | Draws the chat like an mIRC channel |

Each mod's README says how to install and set it up.

## Development

Add your local clone as a marketplace, so that edits load with `/reload-plugins`:

```
claude plugin marketplace add <path to the clone>
claude plugin install irc-chat@claude-mods
```

Check a mod with `claude plugin validate plugins/<mod>`.

Changes go to `main` through a pull request titled `type: description`.

## Licence

[MIT](LICENSE)
