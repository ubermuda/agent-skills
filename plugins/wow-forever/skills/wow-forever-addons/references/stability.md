# Stability

The first priority: an addon that errors, taints the UI or loses settings is worse than one that's slow or rigid.

## Taint

Blizzard's own code runs "secure"; all addon code and addon SavedVariables are tainted from load. Taint spreads: when secure code reads a value or calls a function that an addon wrote, the rest of that execution path becomes tainted, and a later protected call fails with `ADDON_ACTION_BLOCKED` / `ADDON_ACTION_FORBIDDEN` ("Interface action failed because of an AddOn"), often blamed on the wrong addon.

Do:
- Hook with `hooksecurefunc(tbl, "Method", fn)` or `frame:HookScript("OnShow", fn)`. These run after the original without tainting it. Hooks can't be removed and stack if repeated, so install each once at load and gate behavior with your own flag.
- Prefer Blizzard's public toggles (`ToggleGuildFrame()`) over reaching into a frame's methods (`CommunitiesFrame:SetDisplayMode(...)`), which have side effects that taint.
- Parent your frames to `UIParent`, give them your own names (`BuffShopFrame`), and keep them separate from Blizzard frames.

Don't:
- Assign keys on Blizzard frames or tables (`SomeBlizzardFrame.foo = …`).
- Set Blizzard globals, including "harmless" ones like constants.
- Replace a Blizzard function (`local orig = X; X = function(...) … orig(...) end`).
- Use `UIDropDownMenu` carelessly on taint-sensitive panels. If a taint can't be avoided, TaintLess (a drop-in `.xml`) fixes several known FrameXML taint sources.

## Combat lockdown

Lockdown starts after `PLAYER_REGEN_DISABLED` and ends before `PLAYER_REGEN_ENABLED`. During it, protected frames (secure templates, action buttons, unit frames, anything parented to them) can't be shown, hidden, moved or re-attributed from addon code, and macros and bindings can't be changed.

```lua
local pending = {}
local function RunOrQueue(fn)
    if InCombatLockdown() then pending[#pending + 1] = fn else fn() end
end
local ev = CreateFrame("Frame")
ev:RegisterEvent("PLAYER_REGEN_ENABLED")
ev:SetScript("OnEvent", function()
    for i = 1, #pending do pending[i]() end
    wipe(pending)
end)
```

Only guard what's really protected; plain frames can show and hide in combat. While a hide is queued, `SetAlpha(0)` can stand in.

Sending chat messages from a button click is fine (hardware event). Doing it from a timer or event is not allowed for some channels and is spammy anyway: rate-limit any message-sending feature (BuffShop's LF button has a 15 s cooldown).

## Load order and init

1. Addon Lua files run in `.toc` order. SavedVariables are not loaded yet.
2. The addon's SavedVariables load, then `ADDON_LOADED` fires with `arg1 == ADDON`. Initialize the DB here, and nowhere earlier.
3. `PLAYER_LOGIN`: the player's data is available (class, level, name). Read initial state here.
4. `PLAYER_ENTERING_WORLD`: fires on every loading screen (`isInitialLogin`, `isReloadingUi` args).

State events (combat, resting, mounted) fire only on change. Read the current state once at login, then follow the events.

Item data may not be cached: `GetItemInfo` can return `nil` the first time. Request it, listen for `GET_ITEM_INFO_RECEIVED`, and refresh then. Don't loop or poll.

## Defensive coding

- Check that every optional global exists before indexing it: `local LibStub = _G.LibStub; local ldb = LibStub and LibStub("LibDataBroker-1.1", true)` (the `true` makes LibStub return nil instead of erroring).
- Wrap calls into other addons in `pcall`, and degrade quietly when one fails: one chat line at most, never a spam loop.
- Check types where data comes from another addon or from SavedVariables (`type(spec.tip) == "function"`: the DaylightMogul `spec.tip()` crash came from a field that was sometimes a string).
- Validate SavedVariables shape at load; if it's broken, reset that part to defaults rather than erroring every frame.
- Don't let one bad row break a whole list: skip and count it, and show the count in a debug or audit command.
- No `error()` in event handlers or `OnUpdate`; an error there repeats every time the event fires.

## Error reports

The user runs Bugsy (Forever's BugGrabber-style catcher). For any error, ask for the full report, including the stack and the locals, not a paraphrase. Then:
1. Open the exact file and line from the top of the stack in the installed copy (it may differ from the repo).
2. Find the root cause, not just the line that blew up: who passed the nil, and why.
3. If the bug is in a third-party addon, fix it as a Patch Keeper snippet (see `environment.md`), not by editing the addon in place, and suggest reporting it upstream.
