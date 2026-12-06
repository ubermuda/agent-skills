---
name: wow-forever-addons
description: Build, fix, review and ship World of Warcraft Forever (WoW Forever, WoW:F, 1.60 client) addons in Lua. Use for any Forever addon work, including writing a new addon, adding a feature, debugging a Lua error or taint ("attempt to call a nil value", ADDON_ACTION_BLOCKED), patching a third-party addon with Patch Keeper, adding a settings panel or SavedVariables, or preparing a CurseForge release. Also use for BuffShop, AutoWhisper, BankTriage and DaylightUI plugins.
---

# WoW Forever addon development

WoW Forever runs a modern WoW client branded 1.60 (TOC `## Interface: 16001`) with Classic-era game data plus thousands of new Forever items. That mix is the main trap: **the API is mostly modern, but the data is not Classic's**, and neither is fully documented. Check what the installed client and installed addons actually do before relying on memory of Retail or Classic.

## Workflow

1. **Look before writing.** Read the addon's `.toc` and the files you'll touch. For a Forever API question, grep the addons installed on the game PC (DaylightUI ships an `API.md`; ForeverDB holds item data) before assuming an API exists. Feature-detect at runtime when unsure (`if C_Item and C_Item.GetItemInfo then … end`).
2. **Plan against the four priorities, in order:** stability, performance, modularity, configurability. When they conflict, the earlier one wins.
3. **Write the change.** Follow the rules below and the matching reference.
4. **Check it.** Run `node scripts/check-addon.mjs <AddonFolder>` (needs `npm i luaparse` once in this skill's `scripts/`). It parses every file the `.toc` loads as Lua 5.1, fails on missing or empty files, and lists accidental global writes. Don't install or commit anything that fails it.
5. **Install and test in game.** See `references/environment.md` for the game PC, the device bridge and the install path. Tell the user to `/reload`, and say exactly what to try and what output to paste back. Code tested only outside the client is untested; say so.
6. **Commit with care.** Before committing, `git diff --stat` and confirm no file shrank unexpectedly. A past commit wiped BuffShop's 1,174-line `Core.lua` to zero bytes; the check script catches empty files, but a big unexplained deletion in the diff needs the same scrutiny.

## Rules that matter most

**Stability**
- Every file starts `local ADDON, ns = ...`. Nothing global except SavedVariables, `SLASH_*`, `BINDING_*` and a deliberate public API table.
- Never assign fields on Blizzard frames or Blizzard globals, and never replace Blizzard functions. Use `hooksecurefunc` / `frame:HookScript`, once, at load.
- Anything touching protected frames or actions: check `InCombatLockdown()` and queue the change for `PLAYER_REGEN_ENABLED`.
- Read SavedVariables only after your own `ADDON_LOADED` (`arg1 == ADDON`). Treat them as possibly missing or malformed every time.
- Guard every optional dependency and every call into another addon (`if Auctionator and Auctionator.API then … end`, `pcall` around foreign APIs). Their APIs change without notice.
- Item and spell IDs from Classic memory are guesses on Forever. Verify them against the client (`GetItemInfo` name check) or ForeverDB, and give the user an audit command for data-heavy addons.

**Performance**
- React to events; avoid `OnUpdate`. If you must use it, throttle it. Coalesce bursty events (`BAG_UPDATE_DELAYED`, a short `C_Timer.After` debounce) into one refresh.
- Build heavy UI lazily, on first open. Keep big data in a `LoadOnDemand` addon or load it on first use.
- Don't micro-optimize globals into upvalues by reflex; cache only what profiling or obvious hot paths justify. Cache results of expensive calls on hot events.
- Keep SavedVariables small: no unbounded caches; expire or cap them.

**Modularity**
- One concern per file, loaded in `.toc` order: data → core logic → integrations → UI → slash commands. Files share state through `ns` only.
- Optional integrations (DaylightUI, Auctionator, Questie, Polestar, ForeverDB) each live in their own file that registers itself with the core and does nothing if the other addon is absent.
- If other addons should use yours, expose a small versioned global API table (`BuffShop.API = { version = 1, … }`) instead of making `ns` global.

**Configurability**
- One `defaults` table, merged into the SavedVariables at `ADDON_LOADED`, plus a `schemaVersion` with stepwise migrations.
- Every setting reachable from both the UI and a slash subcommand; `/<cmd> help` lists them.
- Per-account vs per-character is a deliberate choice: preferences per-account, character state (shopping lists, positions) per-character.

## References: read the one you need

- `references/forever-client.md`: what's known about the Forever client, data and ecosystem (DaylightUI, ForeverDB, Bugsy, Load Profiler). Read for any API or data question.
- `references/stability.md`: taint, hooks, combat lockdown, load order, defensive coding, error capture. Read when fixing an error or touching Blizzard UI.
- `references/performance.md`: events vs polling, throttling, lazy UI, LoadOnDemand, measuring. Read when adding anything that runs often.
- `references/modularity.md`: file layout, `.toc`, namespace, integrations, public API, libraries. Read when starting an addon or adding an integration.
- `references/configurability.md`: SavedVariables, defaults, migrations, settings UI, slash commands. Read when adding or changing a setting.
- `references/environment.md`: the game PC, repos, the device bridge install loop, Patch Keeper, releasing to CurseForge. Read before installing, committing or releasing.

## Templates

`assets/template/` is a minimal addon skeleton following these rules (`.toc`, `Core.lua` with defaults and migrations, `Slash.lua`). Copy and rename it to start a new addon.
