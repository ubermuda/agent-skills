local ADDON, ns = ...

-- ---------------------------------------------------------------------------
-- Settings: defaults, merge, migrations
-- ---------------------------------------------------------------------------
local DEFAULTS = {
    schemaVersion = 1,
    enabled = true,
}

local CHAR_DEFAULTS = {}

-- One function per schema step (key = the version it upgrades TO).
-- Never edit a step after it has shipped; add a new one.
local MIGRATIONS = {
    -- [2] = function(db) end,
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

local function InitDB()
    if type(MyAddonDB) ~= "table" then MyAddonDB = {} end
    if type(MyAddonCharDB) ~= "table" then MyAddonCharDB = {} end
    local db = MyAddonDB
    for v = (tonumber(db.schemaVersion) or 1) + 1, DEFAULTS.schemaVersion do
        local step = MIGRATIONS[v]
        if step then
            local ok, err = pcall(step, db)
            if not ok then ns.Print("settings upgrade " .. v .. " failed, using defaults there: " .. tostring(err)) end
        end
    end
    Merge(db, DEFAULTS)
    db.schemaVersion = DEFAULTS.schemaVersion
    Merge(MyAddonCharDB, CHAR_DEFAULTS)
    ns.db, ns.char = db, MyAddonCharDB
end

-- ---------------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------------
function ns.Print(msg)
    print("|cff33ccff" .. ADDON .. "|r: " .. tostring(msg))
end

-- Run fn now, or after combat if a protected change is blocked right now.
local pending = {}
function ns.RunOutOfCombat(fn)
    if InCombatLockdown() then pending[#pending + 1] = fn else fn() end
end

-- Coalesce bursts of events into one refresh.
local queued
function ns.QueueRefresh()
    if queued then return end
    queued = true
    C_Timer.After(0.1, function()
        queued = false
        if ns.Refresh then ns.Refresh() end
    end)
end

-- ---------------------------------------------------------------------------
-- Events
-- ---------------------------------------------------------------------------
local ev = CreateFrame("Frame")
local handlers = {}

handlers.ADDON_LOADED = function(name)
    if name ~= ADDON then return end
    InitDB()
    ev:UnregisterEvent("ADDON_LOADED")
end

handlers.PLAYER_LOGIN = function()
    -- Player data is available here: read initial state once.
end

handlers.PLAYER_REGEN_ENABLED = function()
    for i = 1, #pending do pending[i]() end
    wipe(pending)
end

for event in pairs(handlers) do ev:RegisterEvent(event) end
ev:SetScript("OnEvent", function(_, event, ...)
    local h = handlers[event]
    if h then h(...) end
end)
