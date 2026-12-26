---
name: app-architecture-principles
description: "Use when starting an app, or planning or reviewing its structure, API, MCP tools, storage, speed, resilience, or releases. Holds my architecture principles."
---

# App architecture principles

These come from a self-hosted web app with an API, an MCP server, and a command line tool. They are defaults for a new project. Use the parts that fit: a small script needs few of them.

- ★ marks what the owner of this skill decided or confirmed. Ask before going against it.
- Everything else was chosen while building and never confirmed. Change it for a good reason.
- The project's own `CLAUDE.md` and decision records win over this skill. So does what the owner says now.

## Goals

- ★ Easy to install, light on resources, and simple. These weigh more than a long list of features.
- ★ Use the best existing libraries. Don't write your own unless it is really needed.
- ★ Go for a server that has to be small: low memory, a small container, and quicker to build in than Rust. TypeScript for the web app. This was decided for one project, so confirm it for the next.

## Structure

- ★ Modular and domain-driven. Each feature is written once, in a module that holds its rules.
- ★ The web app uses the public API and has no private one, so the two can't drift apart.
- The API and MCP are thin layers over the modules, and the command line tool is a client of the API. No rule lives in any of them.
- Modules define the storage they need. They don't import the database or the API, and use each other only through public functions and events.
- Every change goes through one path that saves the change, its history, and its event in one transaction.
- ★ Plugins, if there will be any, start from events, and get an interface only for what events can't do.
- What only one install needs, such as a public demo, is a separate program in front of the app, not a mode inside it.

## Speed

- ★ Optimistic: a change shows before the server answers. Every action therefore needs a way back for when saving fails.
- ★ The server pushes changes. Never poll.
- ★ Opening the main screen takes under 250 ms.
- ★ When two people change the same text, the last save wins. No offline mode unless it is asked for: merging later is much harder to build well.
- Set budgets for answer time, memory, and download size, and let the checks fail when one is exceeded.
- Measure before choosing. SQLite was ruled out over concurrency, and a trial with 8 writers then showed it was faster and used less memory than PostgreSQL.
- In a benchmark, check that the work was really done. A version that silently stops saving looks fast.

## Resilience

- ★ Expect every part to fail: the network, the database, another service, and the app itself in the middle of something. Decide what happens then as part of the feature.
- Stopping at any moment leaves the data whole. What belongs together is saved in one transaction, and what was cut short is finished or cleaned up at the next start.
- Everything that waits on something else has a time limit. Retries wait longer each time, with some randomness, and stop at some point.
- Only retry what can work the next time, such as a lost connection, and not a refusal.
- When something optional is down, such as email or an update check, only that part stops working, and it says so.
- A client that lost its connection comes back by itself, asks for what it missed since the last event it saw, and reloads when that is too long ago.
- Queues, request sizes, and connections have limits, so one busy client can't take the app down.
- Test the failures too: stop the server during a change, cut the connection, and restore a backup.

## Idempotency

- ★ Doing the same thing twice has the same result as doing it once. Answers get lost, so clients, agents, and jobs will try again.
- Prefer changes that say how things should be, such as "done: true", over "toggle" or "add one".
- What creates or sends something takes a key from the caller, saved in the same transaction. The same key gives the first result again, and with other content it is an error.
- A change that changes nothing succeeds, and adds no history and no event.
- Deleting what is already gone is not a failure.
- Whoever handles events can get one twice, so it remembers the last one it handled.
- Migrations, setup, deploys, and scheduled jobs can be run again after stopping halfway.

## Data

- ★ All SQL sits behind one layer, so that another database can be added.
- With two databases, both pass the same tests, and a test fails when their tables differ.
- An update never loses data. Try each migration on an install of the last release that has data in it.
- Cleaning up only touches what this install made. "Not in my database" doesn't mean "not used": an empty or old database would then delete everything. Give each install an ID and keep its files under it.
- ★ Removed files wait in a trash for 30 days.
- ★ History that can grow without end gets a limit.

## Agents and scripts

- ★ Each has its own name and key, so the history tells who did what, and one can be cut off alone.
- ★ Access is full or read-only, and the person picks it. Refusing is the default for anything not marked as reading.
- Only a person manages access and sign-in.
- MCP tools check strictly what they take in, but don't promise which fields they answer. Connected agents keep the old descriptions, and a new field would break them.
- Several changes in one call are saved all together or not at all, so the caller never has to find out which ones were saved.
- ★ Guides for agents match the running version, not the newest one.

## Privacy

- ★ Fonts and other files come with the app. Nothing loads from other servers.
- No usage data is sent.
- ★ A regular check for updates is off by default. The app never updates itself.
- Pages served without signing in never show people's content, link previews included.

## Changing things

- ★ No code only for how an earlier version worked: no redirects, no fallbacks, no second way to do the same. Migrations stay, and so does what keeps connected agents working through an update.
- ★ Semver: major for breaking changes, minor for features, patch for fixes.
- ★ During 0.x, a breaking change may ship in a minor release. From 1.0 on, be conservative: when in doubt, an API or command line change counts as breaking. MCP answers can be looser, because agents adapt.
- List what stops working in the release notes.
- ★ Only the owner decides when to release.
- ★ Releases are signed.
- ★ No end-to-end browser tests at the start. Test the modules, the storage, and the API.
- The same checks run locally with one command and on every pull request.

## Reaching every place

For each feature, go through this list. Leaving a place out is fine, but say which and why:

web on computer, phone, and keyboard; API; MCP; command line; guides for agents; live updates and history; archive, restore, and delete; what happens when it fails halfway or is sent twice; migrations and backups; settings; docs; tests and speed; and the old way that it replaces.

## Writing decisions down

- ★ Keep short records in `docs/decisions`: an ADR for how it is built, a PDR for what it does and leaves out.
- Write one when another option was seriously considered, something is left out on purpose, or the reason isn't visible in the code. Most features don't need one.
- Each has: status, date, who decided, why it came up, the decision, what was turned down, and what follows.
- Never make up a reason. If none was given, say so.
- A changed decision gets a new record that says what it replaces. ★ The old one moves to an archive. Numbers aren't used again.
- `CLAUDE.md` holds the commands, the module map, and the rules, and points to the records.
