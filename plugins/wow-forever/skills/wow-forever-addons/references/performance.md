# Performance

The second priority. Most addon lag comes from doing work too often, not from slow Lua. Measure before tuning: Load Profiler (supports Forever) shows load time and in-game stutter by addon; `debugprofilestop()` times a block of your own code.

## Do less, less often

- **Events over polling.** Register only the events you need, and unregister the ones you don't need in the current state (e.g. `MERCHANT_*` handling only while the window is open).
- **Avoid `OnUpdate`.** Use `C_Timer.After` / `C_Timer.NewTicker` for delays and periodic work. If you do need `OnUpdate` (animation, a smooth bar), throttle it:
  ```lua
  local acc = 0
  frame:SetScript("OnUpdate", function(self, elapsed)
      acc = acc + elapsed
      if acc < 0.2 then return end
      acc = 0
      -- work
  end)
  ```
  And clear the script (`SetScript("OnUpdate", nil)`) or hide the frame when it's not needed: hidden frames don't receive `OnUpdate`.
- **Coalesce bursts.** `BAG_UPDATE` fires many times per action; use `BAG_UPDATE_DELAYED`, or debounce:
  ```lua
  local queued
  function ns.QueueRefresh()
      if queued then return end
      queued = true
      C_Timer.After(0.1, function() queued = false; ns.Refresh() end)
  end
  ```
- **Skip work for hidden UI.** If the window isn't shown, mark it dirty and rebuild on `OnShow`.

## Build lazily

- Create big frames on first open, not at login.
- Reuse row frames in scrolling lists (a fixed pool sized to the visible rows, or `ScrollBox` where it exists); never create a frame per data item.
- Load large data on demand: a separate `LoadOnDemand` addon (`## LoadOnDemand: 1`, loaded with `C_AddOns.LoadAddOn` or the old `LoadAddOn`, whichever exists), or build lookup tables on first use.

## Memory and garbage

- CPU is scarcer than memory in WoW: caching the result of an expensive call (tooltip scans, item info, computed lists) is usually worth it.
- In hot paths, avoid creating tables, closures and concatenated strings per call; reuse a scratch table with `wipe(t)`.
- Never call `collectgarbage("collect")`; it freezes the client.
- Don't convert every global to a local upvalue by reflex: the gain is tiny outside very hot loops. Do it in hot loops, or for readability.

## SavedVariables size

Every byte is parsed at login. Cap and expire caches (vendor sightings, prices, scan results). Store IDs, not item links or tooltips. Keep per-character data per-character so other characters don't load it.
