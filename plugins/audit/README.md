# audit

One skill, `audit`, that audits a whole project and reports proven problems, ranked by harm. It changes nothing in the project.

| Ask for | You get |
|---|---|
| `/audit:audit` | All nine areas |
| `/audit:audit security memory` | Only these areas |
| `/audit:audit quick` | Security, bugs, and data safety, and the riskiest flows |

The areas are security, bugs, data safety, performance, memory, architecture, accessibility, dependencies, and upkeep. Each has its own guide in `skills/audit/references`, which is read only when that area is audited.

A full audit runs the app, tries to break it, and goes through it twice. It takes a while and many tokens.
