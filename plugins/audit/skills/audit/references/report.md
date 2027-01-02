# The report

Write for the owner: someone who knows the product, has little time, and has to decide what to do. Say what happens to people first, and then the technical cause. Use plain words, full sentences, and no filler.

## Where it goes

- When a document connector is available, make a private document. Otherwise write a Markdown file outside the repository, and say where it is.
- The findings can help an attacker until they are fixed. Don't publish or share the report, and don't commit it.
- Turn findings into issues or cards only when asked. On a public tracker, leave out the security ones.

## Form

```markdown
# <Project> <version> audit

<Date, commit, areas covered, quick or full, how many rounds and what the last one still found>

<Two or three sentences: how the project is doing, how many findings, and the one or two things to fix before anything else.>

## All findings

| # | Severity | Area | Finding | How sure | Decision |
|---|---|---|---|---|---|
| 1 | High | Bugs | A payment that times out is charged twice | Reproduced | |

## Fix first
### 1. <What goes wrong, in words the owner would use>
**What happens:** <steps and result, with the numbers you measured>
**Who it affects:** <which installs, users, or situations, and what it takes>
**Where:** <file:line, and the siblings>
**Fix:** <the smallest change that stops it, whether you tried it, and how to check that it did>

## Fix soon
<Medium: the same form, shorter>

## Small things
<all Low findings, one or two lines each: number, what, where, fix>

## Suspected, not confirmed
<what it might be, which step is missing, and what would settle it>

## Checked and fine
<what you tried that held up, one line each, with numbers where you measured>

## Not checked
<what was left out, and what prevented it: no account, no device, blocked by the network. How the owner can check it>
```

- The title of a finding is the harm, not the kind of weakness. "Anyone with a link can read all invoices", not "Insecure direct object reference (CWE-639)". A CWE or WCAG number may follow in the text.
- Leave the Decision column empty. It is for the owner: fix, later, or leave.
- Sort by severity, then by how cheap the fix is.
- When several small things have nothing in common, give each its own number. Bundles such as "various hardening" can't be decided on.
- One cause is one finding, however many places it is in. Two causes are two findings, even in one file.
- With more than about 20 small things, put them under their areas, start with the ones worth doing first, and say in one sentence which those are. Forty equal lines help nobody.
- Leave out the sections that would be empty, except "Not checked": there is always something.
- "Checked and fine" is worth its space. It tells the owner what they can stop worrying about, and the next audit where to look less.
- When nothing serious was found, say so. Don't raise a Low to have something to show.

In the message that hands it over, give the result in a few sentences: the state, the findings to fix first, what couldn't be checked, and the link.
