local ADDON, ns = ...

ns.commands = {}
local help = {}

local function Command(name, description, fn)
    ns.commands[name] = fn
    help[#help + 1] = { name, description }
end

Command("help", "list commands", function()
    ns.Print("commands:")
    for _, h in ipairs(help) do print(("  /myaddon %s - %s"):format(h[1], h[2])) end
end)

Command("toggle", "turn the addon on or off", function()
    ns.db.enabled = not ns.db.enabled
    ns.Print(ns.db.enabled and "enabled" or "disabled")
end)

SLASH_MYADDON1, SLASH_MYADDON2 = "/myaddon", "/ma"
SlashCmdList.MYADDON = function(msg)
    local cmd, rest = (msg or ""):match("^%s*(%S*)%s*(.-)%s*$")
    cmd = cmd:lower()
    if cmd == "" then cmd = "help" end
    local fn = ns.commands[cmd]
    if fn then fn(rest) else ns.commands.help() end
end
