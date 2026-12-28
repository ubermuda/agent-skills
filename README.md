# agent-skills

Skills and plugins for Claude, grouped by topic.

The repo is a Claude Code plugin marketplace. Each topic is one plugin, and each plugin holds the skills (and later commands, agents or hooks) for that topic. Every skill folder also works on its own, so it can be zipped and uploaded to claude.ai.

## Layout

```
.claude-plugin/
  marketplace.json          # lists every plugin in plugins/
plugins/
  <topic>/                  # one plugin per topic, e.g. wow-forever
    .claude-plugin/
      plugin.json           # name, version, description
    README.md               # what the plugin covers
    skills/
      <skill-name>/         # one folder per skill; folder name = skill name
        SKILL.md            # required: frontmatter + instructions
        references/         # optional: longer docs loaded only when needed
        scripts/            # optional: helper scripts the skill runs
        assets/             # optional: templates and other files
    commands/               # optional: slash commands
    agents/                 # optional: subagents
    hooks/                  # optional: hooks
scripts/
  validate.py               # checks the marketplace and every SKILL.md
  package-skill.sh          # zips a skill as <name>.skill for claude.ai
```

## Conventions

- Plugin names are topics in kebab-case (`wow-forever`, `symfony`, `homelab`). A new topic gets a new plugin; a new kind of task within a topic gets a new skill in that plugin.
- Skill names are kebab-case and unique across the whole repo, since they can end up installed side by side.
- `SKILL.md` stays short: when to use the skill, the workflow and the rules that matter most. Detail goes in `references/`, which `SKILL.md` links to and says when to read.
- The `description` in the frontmatter decides when the skill triggers, so it names the situations and words that should load it.
- Bump `version` in `plugin.json` when a plugin's skills change.
- Run `python3 scripts/validate.py` before committing.

## Using it

**Claude Code:**

```
/plugin marketplace add ubermuda/agent-skills
/plugin install wow-forever@ubermuda-skills
/plugin install app-principles@ubermuda-skills
/plugin install audit@ubermuda-skills
```

**claude.ai:** run `scripts/package-skill.sh plugins/<topic>/skills/<skill>`, then upload the `.skill` file it produces.

## Plugins

| Plugin | Skills | Covers |
|---|---|---|
| [wow-forever](plugins/wow-forever) | `wow-forever-addons` | Writing, fixing and shipping WoW Forever addons |
| [app-principles](plugins/app-principles) | `app-design-principles`, `app-architecture-principles`, `cli-design-principles` | Design, architecture, and command line principles to reuse in every app |
| [audit](plugins/audit) | `audit` | Audits of a whole project, from security to accessibility |
