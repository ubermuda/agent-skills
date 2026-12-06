# The WoW Forever client

What's known, and how sure. When something here conflicts with what the installed client does, the client wins: update this file.

## Client and TOC

- The client reports version 1.60 (e.g. build 1.60.1 70009, Sep 2026). Use `## Interface: 16001`, the number other Forever addons use (confirmed against AutoWhisper's TOC). If the game marks the addon out of date, the user can enable "Load out of date AddOns", but fix the number instead.
- Addons install to `World of Warcraft\_forever_\Interface\AddOns\<Addon>`; SavedVariables live under `_forever_\WTF\Account\<ACCOUNT>\SavedVariables\` (per-account) and `…\<Realm>\<Character>\SavedVariables\` (per-character).
- Lua is 5.1 (WoW's dialect). No `goto`, no integer division `//`, no bitwise operators; use `bit.band` etc.
- The API is close to modern Classic: namespaced APIs (`C_Item`, `C_Timer`, `C_Spell`, `C_Container`) are generally present, but write fallbacks to the old globals, since presence varies:
  ```lua
  local GetItemInfo  = (C_Item and C_Item.GetItemInfo) or GetItemInfo
  local GetItemCount = (C_Item and C_Item.GetItemCount) or GetItemCount
  ```
- Menus: support both `MenuUtil.CreateContextMenu` and `UIDropDownMenu` (BuffShop does), unless the addon is DaylightUI-styled, in which case use DaylightUI's dropdowns.
- Settings panel: check whether `Settings.RegisterVerticalLayoutCategory` exists before using it; fall back to `InterfaceOptions_AddCategory`, or to the addon's own window. Not yet verified which one Forever ships.

## Data

- Game data is Classic-era plus 5,000+ new Forever items, with some Classic items changed. **Never trust item, spell or quest IDs from Classic memory.** Verify each one in the client: request it with `GetItemInfo(id)`, wait for `GET_ITEM_INFO_RECEIVED` if it isn't cached, and compare the name. Hide mismatches and give the user an audit command (BuffShop: `/bshop audit`) that lists them.
- Required levels and effect text are best read from the client at runtime (tooltip or item spell description), not hard-coded.
- **ForeverDB** (with a `ForeverDB_Full` variant) is a load-on-demand data addon exposing a global `ForeverDB`; items live in `ForeverDB.item[id] = { name, ?, reqLevel, ?, class, subclass, … }`. Stats are not in it. Load it on demand, guard every field, and keep your own fallback list for when it's not installed.
- Talent spec can't be detected on Forever yet, so let the user pick a role or spec by hand.

## SavedVariables

- In the September 2026 beta, SavedVariables were written at logout but came back `nil` at the next login. Build 1.60.1 (70009) was reported to fix it. Keep coding defensively: never assume the DB loaded, and recreate it from defaults when it's missing.

## Ecosystem the user runs

- **DaylightUI**: the user's UI suite. It ships `API.md` in its folder; read it before integrating. It provides themed widgets (dropdowns, fonts, accent color, window opacity), an Auction House module with price data and a Buy tab, and a minimap-button "claim" system. Integrations should fall back to the stock look when DaylightUI is off. Related: DaylightMogul, and DaylightUI's group finder (AutoWhisper plugs into it).
- **Auctionator**: price fallback via `Auctionator.API.v1.GetAuctionPriceByItemID(ADDON, id)` inside `pcall`.
- **Questie / Polestar**: quest data sources (BankTriage plans to read them). Their internals aren't a public API; isolate the access in one integration file per source.
- **Forever Leveling BiS**: has a public scoring API (`ForeverLevelingBiS_API`, version 3) with stat weights by spec.
- **Bugsy**: Forever's error catcher (BugGrabber-style). Ask the user to paste its report, with the stack, for any error.
- **Load Profiler**: ranks addons by load time and in-game stutter; supports Forever. Use it to measure performance work.
- LibStub, LibDataBroker-1.1 and LibDBIcon-1.0 are commonly present via other addons; embed your own copies if you depend on them, and always handle their absence.
