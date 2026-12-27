# Upkeep

Whether someone, the owner included, can change and run this safely a year from now. Keep it short in the report: most of it belongs under "Small things".

## Tests

- Run them all, twice, and in another order if possible. Write down failures, skipped ones, and the time.
- Coverage shows what is never run, and nothing more. Look for the *important* flows without a test: permissions, deleting, migrations, money, and failures.
- Would a test notice? Take three important rules, break each in a copy, and run the tests. One that stays green is a finding, and says more than a percentage.
- Tests that check a mock, or repeat the code they test. Tests that only pass on one machine, or depend on the clock.
- Do the same checks run locally and before a merge, and can they be skipped?

## Docs

- Follow the install and update steps exactly as written, on an empty machine. Then the first example in each guide.
- Compare settings, commands, and API descriptions with the code, in both directions: what is described but gone, and what exists but isn't described. Check version numbers in examples.
- Guides for agents (`CLAUDE.md`, `AGENTS.md`, skills) count as docs, and mistakes there are repeated by every agent.

## Leftovers

- Code, files, settings, translations, and tables that nothing uses. Tools make the list. Check for use by reflection, templates, or outside callers before reporting.
- Half-finished changes: the old and new way side by side, flags that are always on, and TODOs that describe a known bug.

## Running it

- When it breaks at night, would the owner find out, and could they tell why? Do the logs say what failed, for which request, without secrets or private content?
- Does the health check fail when the app can't do its work? And does it stay healthy when only something optional is down?
- Does it stop cleanly, finish what it was doing, and come back after a crash? Wrong settings: does it say so at the start, by name, or fail strangely later?
- Is there one command to set up, one to test, and one to go back to the previous version?

## Usually not a finding

- A coverage number below some target.
- Formatting, names, comments, and function length.
- Missing process or documents for a one-person project that works well without.
