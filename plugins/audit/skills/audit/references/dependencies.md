# Dependencies, build, and releases

This is about what the project trusts without having written it: packages, base images, build steps, and whoever can publish a release.

## Known vulnerabilities

1. Scan the lock files, and also the **finished image or program**, which holds more than the lock files say.
2. Write down the date and the source of the vulnerability data. If the network blocked it, the scan didn't happen: say so.
3. For each hit, find out whether the vulnerable part is used. Tools that follow calls, such as `govulncheck`, tell you. Otherwise search for the function in the advisory.
4. Reached by outside input: rate it by its harm. Only present, or only a development tool: one line together with the others, and "update".

## The packages

- Abandoned, moved, or renamed ones, and ones with a single maintainer in a sensitive place. Version numbers alone say little: an old, finished package is fine.
- Libraries copied into the project. No lock file lists them and no scanner sees them, so read the version in each and look it up by hand.
- Very large ones for a small use, two that do the same, and unused ones.
- Lock files are there, committed, and used by the build (`npm ci`, `--frozen-lockfile`). Runtimes and databases that are out of support, or will be within a year.
- Scripts and fonts loaded from other servers at run time, without a hash.

## Build and release

- Who or what can publish? Look at workflow permissions, tokens that live long, and whether a pull request from a stranger can run with secrets (`pull_request_target`, or text from an issue or title put into a shell).
- Actions, base images, and downloaded tools fixed to a digest, commit, or checksum. Pipes from `curl` into a shell.
- Could a user check that a release came from here: signatures, checksums, or attestations? Do the instructions for that work? Try them.
- What ends up in the package? Unpack the image, archive, and web bundle, and list the files: `.env` copies, databases, keys, tests, the history, and source maps. Build it once from a folder with such files in it, as people do at home.
- Does the published version match the tag, and do the tests run before publishing?

## Staying current

- Would anyone notice a new vulnerability next week? Look for scheduled scans or update pull requests, and whether they get merged.
- Is there a private way to report a security problem (`SECURITY.md`)?

## Licenses

- The project has one, and those of its dependencies fit with it and with how it is given out or hosted. Copyleft in something closed is worth a finding.
- Most licenses ask to include their text. Does the image, program, or web bundle have the notices?
- Fonts, icons, pictures, and copied code count too. Licenses also change between versions: read the one of the version that is used.

Say what you saw and that it isn't legal advice.

## Usually not a finding

- "Outdated" by itself.
- A long list of hits in development tools, or in system packages that nothing calls. Summarize them.
- No signatures on something nobody else installs.
