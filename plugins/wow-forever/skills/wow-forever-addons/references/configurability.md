# Configurability

The fourth priority: settings should be easy to find and change, and must never break on upgrade.

## Defaults, merge, migrate

One `defaults` table is the single source of truth. Merge it in at `ADDON_LOADED` without overwriting the user's values, then run migrations:

```lua
local DEFAULTS = {
    schemaVersion = 2,
    bestOnly = true,
    lf = { channel = "General", template = "LF {item}" },
    minimap = { hide = false, minimapPos = 210 },
}

local function Merge(dst, src)
    for k, v in pairs(src) do
        if type(v) == "table" then
            if type(dst[k]) ~= "table" then dst[k] = {} end
            Merge(dst[k], v)
        elseif dst[k] == nil then
            dst[k] = v
        end
    end
end

-- One function per step, run in order. Never edit a step once shipped.
local MIGRATIONS = {
    [2] = function(db)  -- 1 -> 2: lfChannel moved into lf.channel
        if db.lfChannel then db.lf = db.lf or {}; db.lf.channel = db.lfChannel; db.lfChannel = nil end
    end,
}

local function InitDB()
    if type(MyAddonDB) ~= "table" then MyAddonDB = {} end
    local db = MyAddonDB
    local from = db.schemaVersion or 1
    for v = from + 1, DEFAULTS.schemaVersion do
        if MIGRATIONS[v] then MIGRATIONS[v](db) end
    end
    Merge(db, DEFAULTS)
    db.schemaVersion = DEFAULTS.schemaVersion
    return db
end
```

Rules:
- Bump `schemaVersion` and add a migration for any rename, move or type change. Additions need no migration; `Merge` fills them in.
- Migrations must tolerate partial or odd data (wrap the body in `pcall` and fall back to the default for that key).
- Don't store values that equal the default if the DB is large; AceDB does this automatically, the hand-rolled version above doesn't. For small addons it doesn't matter.

## Account vs character

- `## SavedVariables` (account-wide): preferences, UI choices, learned data shared across characters (vendor sightings).
- `## SavedVariablesPerCharacter`: character state such as shopping lists, the per-character view and window position if the user wants it per character.

## AceDB or not

The hand-rolled pattern above is enough for one profile per account. Use AceDB-3.0 (with AceDBOptions for the profile UI) only if users need named or switchable profiles. With AceDB, create the DB in `OnInitialize` (after `ADDON_LOADED`), and handle `OnProfileChanged` / `OnProfileCopied` / `OnProfileReset` by re-reading `db.profile` and refreshing the UI.

## Settings UI

- Every setting the user is likely to change belongs in the addon's own window (a gear menu or footer), where they already are. That's where BuffShop's LF template and channel live.
- Also register a panel in the game's options if the client has the API: feature-detect `Settings.RegisterVerticalLayoutCategory` + `Settings.RegisterAddOnCategory`, else `InterfaceOptions_AddCategory`. A minimal panel with a button that opens the addon's window is fine.
- Apply settings live; no `/reload` unless unavoidable, and say so in the UI when it is.
- Text templates with placeholders (`{item}`) need a preview and a "reset to default" action.

## Slash commands

- One short primary command (`/bshop`) plus the full name as an alias.
- No argument: toggle the main window. `help`: list every subcommand with one line each.
- Every toggle reachable by slash: `/bshop minimap`, `/bshop ah`. Print the new state after changing it.
- Debug and audit commands (`/bshop audit`) are part of the product for data-heavy addons.

```lua
SLASH_MYADDON1, SLASH_MYADDON2 = "/myaddon", "/ma"
SlashCmdList.MYADDON = function(msg)
    local cmd, rest = (msg or ""):match("^%s*(%S*)%s*(.-)%s*$")
    cmd = cmd:lower()
    local handler = ns.commands[cmd] or (cmd == "" and ns.ToggleWindow)
    if handler then handler(rest) else ns.PrintHelp() end
end
```
