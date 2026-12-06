# Modularity

The third priority: small files with clear jobs make the next change, and the next error report, cheaper.

## Folder and TOC

```
MyAddon/
  MyAddon.toc
  Libs/                 # embedded libraries, if any (LibStub first)
  Data.lua              # static data: catalogues, constants
  Core.lua              # state, defaults, migrations, events, core logic
  Integrations/
    DaylightUI.lua      # one file per optional addon
    Auctionator.lua
  UI.lua                # windows and widgets
  Minimap.lua
  Slash.lua             # slash commands, last
```

```
## Interface: 16001
## Title: MyAddon
## Notes: One line on what it does.
## Author: ubermuda
## Version: @project-version@
## SavedVariables: MyAddonDB
## SavedVariablesPerCharacter: MyAddonCharDB
## OptionalDeps: DaylightUI, Auctionator, ForeverDB
## IconTexture: Interface\Icons\INV_Misc_Bag_10

Data.lua
Core.lua
Integrations\DaylightUI.lua
Integrations\Auctionator.lua
UI.lua
Minimap.lua
Slash.lua
```

`OptionalDeps` makes those addons load first when present, so your integration files can see them at load. Use `Dependencies` (`RequiredDeps`) only if the addon truly can't run without the other one.

## Namespace, not globals

Every file starts with `local ADDON, ns = ...`. Share functions and state through `ns` (`ns.Refresh`, `ns.view`). Inside a file, keep helpers `local`. All addons share one global environment, so a stray global can collide with another addon or taint something; `check-addon.mjs` lists every global write.

Expected globals: the SavedVariables names, `SLASH_<NAME>1` and the `SlashCmdList` entry, `BINDING_*` strings, named frames, and optionally one public API table.

## Integrations as plug-ins

The core shouldn't know which integrations exist. Each integration file registers what it provides, and does nothing if its addon is absent:

```lua
-- Core.lua
ns.priceSources = {}
function ns.RegisterPriceSource(name, fn, priority)
    ns.priceSources[#ns.priceSources + 1] = { name = name, fn = fn, priority = priority or 0 }
    table.sort(ns.priceSources, function(a, b) return a.priority > b.priority end)
end
function ns.Price(id)
    for _, src in ipairs(ns.priceSources) do
        local ok, price, age = pcall(src.fn, id)
        if ok and price then return price, src.name, age end
    end
end

-- Integrations/Auctionator.lua
local ADDON, ns = ...
if not (Auctionator and Auctionator.API and Auctionator.API.v1) then return end
ns.RegisterPriceSource("Auctionator", function(id)
    return Auctionator.API.v1.GetAuctionPriceByItemID(ADDON, id)
end, 10)
```

The same pattern fits theming (DaylightUI vs stock), quest data (Questie vs Polestar) and item data (ForeverDB vs a built-in list).

If the other addon might load later (load-on-demand), register on `ADDON_LOADED` for that addon name instead of checking only at file load.

## Public API

If other addons (including the user's own) should use yours, publish a small, versioned table and keep `ns` private:

```lua
MyAddon = MyAddon or {}
MyAddon.API = { version = 1 }
function MyAddon.API.GetBestFor(class, level, role) return ns.Compute(...) end
```

Add functions freely; bump `version` only for breaking changes, and keep old functions working for a while.

## Shared code between the user's addons

If two addons need the same code (item classification, ForeverDB reads), make it a LibStub library embedded in both (`LibStub:NewLibrary("LibForeverItems-1.0", minor)`) or a small dependency addon. Libraries must not use the embedding addon's `ns`.

## Size limits

A file over ~800 lines, or a function over ~80, usually has two jobs. Split it along the seams above. Smaller files also make a destructive edit easier to notice in a diff.
