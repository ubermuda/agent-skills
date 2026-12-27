# Tools

Contents: rules, any project, by language, web pages, running programs, when something is blocked.

## Rules

- Use what the project already has first: its lint, test, and check commands, with its settings.
- Install extra tools outside the project, so that no manifest or lock file changes. Take them from their official source, at a fixed version, and check the current flags with `--help`: they change.
- Prefer tools that work locally. Ask before using one that uploads code or results. A lookup of package names and versions is usually fine, but not for private package names.
- Two or three good tools that you read closely beat ten that you skim.
- Give every scanner something it must find, once. If a planted secret or a known bad version isn't reported, the scan isn't working.

## Any project

| For | Tool |
|---|---|
| Known vulnerabilities from lock files | `osv-scanner scan source -r .` |
| Images, and what is in them | `trivy image <image>`, `docker history --no-trunc <image>` |
| Secrets, history included | `gitleaks git .` |
| Patterns that are often unsafe | `semgrep scan --config p/default --metrics=off` |
| GitHub workflows | `zizmor .`, `actionlint` |
| Dockerfiles | `hadolint Dockerfile` |
| Size and languages | `scc` or `cloc` |

## By language

| Language | Vulnerabilities | Bugs | Unused code | Races and memory |
|---|---|---|---|---|
| Go | `govulncheck ./...` | `go vet ./...`, `staticcheck ./...` | `deadcode ./...` | `go test -race ./...`, `pprof` |
| JavaScript, TypeScript | `npm audit` | `tsc --noEmit`, the project's linter | `npx knip` | `node --inspect` with heap snapshots |
| Python | `pip-audit` | `ruff check`, `mypy` or `pyright`, `bandit -r` | `vulture` | `tracemalloc`, `memray`, `py-spy` |
| PHP | `composer audit` | `phpstan`, `psalm` with taint analysis | `composer-unused` | `memory_get_peak_usage`, Xdebug or SPX |
| Rust | `cargo audit` | `cargo clippy` | `cargo machete` | `cargo miri test`, `heaptrack` |
| Ruby | `bundle audit` | `brakeman` | `debride` | `memory_profiler` |
| Java, Kotlin | `osv-scanner` | SpotBugs, Error Prone | the IDE's inspections | JFR, heap dumps with MAT |
| C, C++ | `osv-scanner` | `clang-tidy`, compiler warnings | linker map | AddressSanitizer, ThreadSanitizer, Valgrind |
| Swift | `osv-scanner` | the compiler with strict concurrency, SwiftLint | Periphery | Instruments, `leaks` |

## Web pages

- `@axe-core/playwright`, so that it can run in every state and theme, and not only on the first page.
- Playwright for keyboard walks, the accessibility tree, slow and cut connections, and two people at once.
- Lighthouse for loading, on a production build. Its scores vary, so report the times and not the score.
- The browser's performance trace with a slowed processor, and its coverage view for unused code.

## Running programs

- Load: `k6`, `vegeta`, `hey`, or a short script. A script is best when each answer has to be checked.
- Databases: `EXPLAIN (ANALYZE, BUFFERS)` in PostgreSQL, `EXPLAIN QUERY PLAN` in SQLite, and the log of slow queries.
- Memory: `/proc/<pid>/status`, `docker stats`, and `docker run --memory` to try a small server.
- Dates: `faketime` for programs, and `timezoneId` and `clock` in Playwright.
- Failures: `kill -9`, `docker pause`, `tc netem` or Toxiproxy for bad networks, and a tiny file system for a full disk.

## When something is blocked

Look for the same data from another official place, such as an image registry, an offline database, or the package registry itself: npm, Packagist, and PyPI all answer questions about known vulnerabilities, and the database for `govulncheck -db` can be made from the module `golang.org/x/vulndb`. If a scanner can't be installed, write a small check for the few rules that matter most, and say that it finds less. If there is none, put it under "Not checked", with the command that the owner can run themselves.
