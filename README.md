# claude-mods

Mods for Claude Code.

## irc-chat

Draws the chat like an mIRC channel.

```
<@you>        your prompts
<#NightHawk>  this session's Claude
<Gh0st>       agents and background jobs
*** Gh0st (gh0st@Explore) has joined #my-project
*** Gh0st has quit (Quit: done)
*** ChanServ sets mode: +m #NightHawk
```

Code blocks start at the left edge, on their own background, with a copy button. Tables use the full width too.

Install it from a terminal session:

```
/plugin install irc-chat --marketplace calielc/claude-mods
```

### Settings

Change them in the config menu (`/config`).

| Setting | Meaning | When empty |
|---|---|---|
| Your nick | Shown on your prompts | Your computer's username |
| Nick list | Comma-separated nicks for the session and its agents | 50 built-in nicks |
