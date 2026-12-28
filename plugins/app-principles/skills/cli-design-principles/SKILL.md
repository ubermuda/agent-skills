---
name: cli-design-principles
description: "Use when designing, building, or reviewing a command line tool: sign-in, commands, options, output, errors, exit codes, or use by agents. Holds my CLI principles."
---

# CLI design principles

These come from the command line tool of a self-hosted app, used by its owner, by scripts, and by agents. They are defaults for a new project.

- ★ marks what the owner of this skill asked for or approved. It covers the first sentence after it, and the rest of the point is detail. Ask before going against it.
- Everything else was chosen while building, or proposed later, and never confirmed. Change it for a good reason.
- The project's own `CLAUDE.md` and decision records win over this skill. So does what the owner says now.
- When one of the owner's other tools already solved something, do it the same way. Leaving it out is for the owner to decide, so ask instead of only writing it down.

## Principles

- A person comes first, also when agents use the tool most. A person sets it up, and a person reads the errors.
- A tool with one command gets the same sign-in, help, and errors as one with fifty. "It is only one command" is no reason to leave them out.
- ★ It is a client of the public API and holds no rules of its own.
- ★ Use the best existing libraries, for commands and options, for OAuth, and for hidden input.
- Somebody new gets from installing to a first result with two commands: sign in, then use it. Nobody has to edit a shell profile.

## Sign-in

- ★ `tool login <address>` opens the browser, and the person approves it there. This is the normal way, and the first one in the docs.
- ★ A key is the other way, for scripts and for computers without a browser. A key alone is not enough for a tool that people use.
- Nobody copies a secret by hand when a browser is there.
- `login` checks the sign-in with a real request before it says that it worked, and then says where and with which access.
- The address is given once, at `login`, and remembered. A hosted service has its own as the default.
- It stays signed in, and renews by itself. When it can't, the error says to run `tool login`.
- `tool status` says where you are signed in and with which access. `tool logout` ends it on the server too, and removes what was saved.
- ★ Access is full or read-only. `--read-only` asks for less, and the person decides in the browser.
- ★ Each agent or script has its own name and key, so the history tells who did what, and one can be cut off alone.
- If the app opens without signing in, commands that only read work without it too.

How to build it:

- Use OAuth with PKCE in the person's own browser, never in a window of the tool. It comes back to `127.0.0.1` on a free port, which is open only while it waits.
- Print the address as well, in case the browser doesn't open. Stop waiting after a few minutes, and say how to use a key instead.
- That return only works on the same computer. Over SSH or in a container, use a key, or the device flow if the server has it. The device flow is easier to abuse for phishing, so it isn't the default.
- One sign-in on the server for all: if agents already sign in to MCP with OAuth, the tool uses the same. Check that its access also opens the API.
- Keep the sign-in in the system's keychain, or in a file under `~/.config/<tool>` that only the user can read. Replace the file in one step, and let only one command at a time renew.
- `login --with-key` reads the key from the input, or asks for it without showing it. A key is never an argument or option: those end up in the shell history and the list of processes.
- `TOOL_URL` and `TOOL_KEY` in the environment win over the saved sign-in, and then nothing is saved. They are for scripts, not a step of the setup.

## Commands

- `tool <thing> <action>`, such as `card add`. The same action has the same word for everything. What is about the tool itself has one word: `login`, `status`, `watch`.
- Use the words of the app, so nobody learns a second set.
- Arguments say what it is about, and options say how. More than one kind of argument is hard to remember, so the rest are options.
- Options have a long name that says what it does. Only the most used get a letter, and known names keep their meaning: `--help`, `--version`, `--json`, `--yes`.
- Options work before and after the arguments.
- Things can be given by name, code, ID, or link: whatever the person has at hand. A name that fits more than one is an error that lists them. Never guess.
- ★ A name that is taken is an error, and never changed silently.
- Longer text comes from the input with `-`, so nobody fights with quotes.
- Defaults fit most people. What is used every time shouldn't need an option.

## Output

- ★ Readable by default, and JSON with `--json`.
- The result goes to the standard output. Progress, questions, and errors go to the error output, so a pipe gets only the result.
- JSON is what the API answers, not a second format. What keeps running prints one object per line.
- Say what was done, in one line, with the name and the code or link to use next.
- An empty result says so, and is not an error.
- Color and motion only on a terminal, and none with `NO_COLOR`.
- What others wrote, such as titles and names, can't send control characters to the terminal.
- Show something when an answer takes more than a moment.

## Errors

- Say what is wrong and what to do about it, with the command to run. No stack traces, and no bare "401".
- Check everything that can be checked before the first change. A command on several things does all of them or none.
- Exit codes tell apart what a script would handle differently, and are in the help: 0 it worked, 1 it failed, 2 the command isn't right, 3 not found or more than one, 4 not signed in.
- Changing nothing because it is already so is a success.
- Everything has a time limit, except what is meant to keep running. That connects again by itself, and stops only for what waiting can't fix.

## Asking

- ★ What can't be undone asks first, and names the thing.
- Without a terminal it never waits for an answer. It fails and names the option, such as `--yes`.
- Everything it can ask has an option, so scripts can do all of it.
- Ctrl+C stops at once and leaves nothing half done.

## Agents

- `--help` is enough to use it: each command has its own, with an example that really works.
- ★ To wait for something, there is a command that ends when it happens, and continues where it stopped the next time. Agents don't poll.
- Answers are short, since agents pay for each line. Say how much was left out, and how to get it.
- ★ The guide for agents comes with the running version, says what the tool can do for the person, and has the agent offer it instead of setting it up unasked.

## Installing and changing

- One program with nothing else to install, for macOS, Linux, and Windows.
- ★ A package manager installs and updates it, Homebrew first. Building from source is for contributors, not the way to install it.
- The tool isn't called the same as the server's program, if both can end up on one computer.
- `--version` says which one it is. When the server is too old or too new for a command, the error says which of the two to update.
- ★ No usage data and no updating itself. It can say that there is a new version, if the person turned that on.
- ★ Options, JSON, and exit codes are a promise: from 1.0 on, when in doubt, changing them is a breaking change. The readable text can change.

## Before calling it done

Try it as somebody new, on a computer where it was never used:

1. Install it and sign in, using only the README.
2. Run a command signed out, with a key that was cut off, and with the server down. Does each error say what to do?
3. Mistype a command, an option, and a name.
4. Pipe the output, run it without a terminal, and press Ctrl+C in the middle.
5. Let an agent do a task with only `--help`.

Say which of these weren't tried.
