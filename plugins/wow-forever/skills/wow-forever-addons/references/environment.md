# The user's environment and release loop

Geoffrey develops in the cloud workspace and plays on a Windows PC linked through the Claude desktop app.

## Paths on the game PC

- Game: `C:\Program Files (x86)\World of Warcraft\_forever_\`
- Addons: `…\_forever_\Interface\AddOns\<Addon>\`
- SavedVariables: `…\_forever_\WTF\Account\<ACCOUNT>\SavedVariables\<Addon>.lua`
- Patch Keeper: config `C:\Users\uberm\Wow Addons\patchkeeper.json`, snippets in `C:\Users\uberm\Wow Addons\snippets\`

## Repos (GitHub: ubermuda)

- `wow-forever-buffshop`: BuffShop (MIT)
- `patchkeeper-snippets`: Patch Keeper snippets for third-party addons
- `agent-skills`: this skill

The repo is the source of truth for the user's own addons; the installed copy is a deployment. If they differ, find out why before overwriting either.

## Install loop through the device bridge

1. If the AddOns folder isn't connected, request it once with `device_request_folder_access` (the folder itself, not the whole drive).
2. Read installed files with `device_stage_files`; they appear under `/mnt/user-data/uploads/AddOns/…`.
3. Edit in the workspace (or the repo clone), run `check-addon.mjs`, then copy the changed files to `/mnt/user-data/outputs/<Addon>/…` and write them back with `device_commit_files`, passing `expectedMtimeMs` from the staging result so a file the user changed meanwhile isn't overwritten.
4. Tell the user to `/reload`, what to try, and what to paste back.

Before reading a file staged more than a few minutes ago, check its mtime again; the user may have changed it.

## Third-party addon fixes: Patch Keeper

Never edit another author's addon in place; the next update wipes the fix. Write a Patch Keeper snippet instead:
- Copy the JSON format of an existing snippet in the snippets folder.
- The find string must match exactly once in the target file; check that.
- Keep the change minimal (a guard, not a rewrite), validate the JSON, and commit it to `patchkeeper-snippets`.
- Don't apply it unless the user asks.
- Suggest reporting the bug upstream, with the minimal fix.

## Git hygiene

- Commit one logical change at a time, with a message that says what changed for the player.
- Before every commit: run the check script, `git diff --stat`, and look at any file with large deletions. Never commit a file that's empty or truncated.
- Ask before pushing.

## Releasing to CurseForge

- Set `## Version:` (or `@project-version@` with the packager) and bump it per release; tag the commit `vX.Y.Z`.
- Include `LICENSE`, a `README.md` with screenshots and commands, and a `CHANGELOG.md` written for players.
- Select the WoW Forever game version on CurseForge and keep the `## Interface:` number in step with the client.
- Exclude dev files from the zip (`.git`, `.github`, `tests/`, `*.md` other than the README if desired), e.g. with a `.pkgmeta` `ignore:` list.
