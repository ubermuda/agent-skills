# Architecture and design

This is about how the code is built, and what that costs: changes that take long, break other things, or have to be made in several places. It is where an audit most easily turns into opinions, so every finding needs a **cost you can point to**: a bug it caused, a change that touched nine files, two copies that already differ, or something planned that it blocks.

Judge the project against its own goals and rules, not against a favorite pattern. If the `app-architecture-principles` skill is available, use it for apps of the same owner. The project's own documents win over it.

## Look

1. Draw what is there: the parts, who calls whom, and where data lives. Use the imports and not the folder names. Compare it with the picture in the docs.
2. Pick **three real changes**: two from the history and one that is likely next. Follow each through the code. How many places have to change, how would someone know about all of them, and what fails when they forget one? This finds more than any rule.
3. Look at the largest files, the ones that change most, and the ones that change *together* although they shouldn't know each other.

```bash
git log --since="1 year ago" --name-only --format= | sort | uniq -c | sort -rn | head -30
```

## Questions

**Rules in one place**
- Is each business rule written once? Look for the same check in the web, the API, and a job. Have the copies already drifted apart?
- Can a caller go around a rule by using the storage directly?
- Is there one path for every change, so that history, events, and permissions can't be forgotten?

**Boundaries**
- Do dependencies go one way? Look for cycles, and for a core that knows about HTTP, SQL, or one provider.
- Could one part be tested or replaced without starting everything?
- Does each part have a small surface, or do others use its insides?

**State**
- For each fact: which copy is the true one? What keeps the caches, copies, and derived values right, and what happens when they aren't?
- Can the types or tables hold states that make no sense, such as both `done` and `failed`?

**Too much and too little**
- Layers that only pass things on, interfaces with one implementation and no reason for a second, settings that nobody changes, and a framework for one case. Removing something is a good fix.
- Something written by hand that a well-kept library or the platform does better, above all for sign-in, cryptography, dates, and parsing.
- Two ways to do the same thing, with new code using either.

**Surfaces others build on**
- API, command line, file formats, events, and plugins: are they consistent, are errors useful, and can they change without breaking people? Is it easy to use them wrongly?
- Does the app itself use its public API, or a private one that knows more?

**Running it**
- What is needed to run it, against what it promises? What stops when one part is down, and does it have to?
- Is there state that prevents a second copy or a restart without interruption, and does anyone need that?

**Decisions**
- Is the reason for surprising choices written down? Does the code still follow the records?

## Fixes

Give the smallest step that removes the cost, and one that can be done while the project goes on. "Rewrite" is almost never the answer. When the structure is fine, say so, and name what should be kept: it protects the good parts from the next cleanup.

## Usually not a finding

- A large file that is easy to follow and has one job.
- Duplicated lines that only look alike and change for different reasons.
- Missing patterns, layers, or scale that the project has no use for.
- A choice you would have made differently.
