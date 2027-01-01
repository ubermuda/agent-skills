---
name: app-design-principles
description: "Use when designing, building, or reviewing an app's interface: layout, controls, wording, motion, or phone behavior. Holds my design principles."
---

# App design principles

These come from an app the owner of this skill designed and used every day. They are defaults for a new project.

- ★ marks what the owner asked for or confirmed. Ask before going against it.
- Everything else was chosen while building and never confirmed. Change it for a good reason.
- The project's own `DESIGN.md` or design system wins over this skill. So does what the owner says now.
- Colors, fonts, and logos belong to each project. Don't carry them over from another one.

## Principles

- ★ Simple first. Sensible defaults, with options for those who look for them. Leave features out on purpose, and write down which.
- ★ Instant: a change shows at once, and saving happens behind the scenes.
- ★ Text that isn't saved is there again after closing or reloading, until it is saved or cancelled.
- Never lose what someone typed. If saving fails, the text comes back.
- What somebody else changes never interrupts what a person is doing.
- Stay quiet until needed: forms, options, and history wait behind a click.
- Everything works with a mouse, a finger, and a keyboard, in light and dark.

## Look

- ★ Every color carries a meaning, such as the accent for the main action, or red for a problem. None is only decoration.
- ★ A dim accent color with low contrast to what is around it. Text on it still needs 4.5 to 1.
- ★ A quiet focus outline. It still needs 3 to 1.
- ★ Corners are only slightly round, and buttons aren't pills. What sits inside something doesn't have larger corners than what is around it.
- ★ No full-width colored header bands. A small colored label is enough.
- ★ In light mode, messages are light too. Black ones are too aggressive.
- ★ Don't crowd: show the short form in a list, and the full one when the item is open.
- Only what floats has a strong shadow.
- Colors and corner sizes are variables, each color with a light and a dark value.

## Controls

- ★ Everything that can be clicked has the hand cursor and a pressed state.
- ★ Buttons next to each other, or doing the same kind of job, have the same height.
- ★ A button that switches a view is highlighted while it is on, and a second click switches back.
- ★ Tooltips and dropdowns are the app's own, never the browser's. Tooltips show at once, by default above the element and centered.
- ★ An arrow that points down collapses something. It never closes it for good; that is what the × is for.
- ★ A scrollbar shows only while the pointer is over what scrolls, and takes no room.
- ★ All icons come from one set, Lucide by default. Section titles have one.
- One meaning per icon. A button with only an icon has a label for screen readers.
- One filled button per form or dialog, for the main action. The others are quieter.
- What can't be done now is dimmed in a menu, not left out, so the others keep their place.
- What appears on hover has its space reserved, so nothing moves. On touch it is always visible or in a menu.

## Forms and editing

- ★ A form to add something hides behind a button, and closes when it is left empty.
- ★ Click text to edit it in place, with a hover state and no Edit button. The keyboard needs a way in too.
- ★ A box for longer text starts small and grows when used.
- After adding an item to a list, the form stays open for the next one.
- Enter saves a single line, and Cmd or Ctrl with Enter saves longer text. Escape closes the innermost thing only.
- ★ A name that is taken is an error. The app never changes a name on its own.

## Loading, success, and failure

- ★ Every action that needs the server has a loading state and a success state: small cues on the thing that was used. Nobody waits for them.
- ★ What the page fetches by itself, such as a count in a menu, has a light loading cue too, in the place where it will be.
- The loading cue only appears after about 250 ms, so a fast answer doesn't flicker. Neither cue moves anything.
- A failure puts things back as they were, and says what didn't work and what to do.
- ★ Destructive actions ask first, in the app's own dialog. It names the thing and says whether it can be undone, and the button repeats the verb.
- ★ A message that can appear while nobody is looking stays until it is closed.
- ★ After an update, an open page suggests a reload. It never reloads by itself.

## Windows and pages

- ★ A second view replaces the content of a dialog. Don't stack windows, except for a question or a preview.
- ★ Content lines up with its section's title. On a phone nothing is indented.
- An open dialog is never taller than the window: its title and actions stay, and the rest scrolls.
- ★ An address can be guessed by editing it. If `/b/HOME` is a board, its item 42 is `/b/HOME-42`, not another path.
- ★ What depends on the room on the screen, such as collapsed parts, is remembered per device. What a person has already seen is remembered per account.

## Motion

- ★ Animate every change of view or place from the start, also in a prototype. The owner shouldn't have to ask. The months of a calendar slide, and cards that are sorted or grouped another way move to their new spot.
- ★ While an animation plays, hover effects and tooltips are off, or they flicker on what passes under a still pointer. Clicks still work.
- ★ What expands or collapses slides. What appears or disappears fades.
- ★ An item that moves is seen moving, unless the person just dragged it there.
- ★ Menus and other things of the same kind open and close with the same animation everywhere, whatever is in them. Pick one as the standard.
- ★ In a switch, the background of the chosen option slides to the next one.
- ★ A highlight on what changed is calm, and fades in and out.
- About 180 ms for what a click opens, and up to 380 ms for something that travels.
- Motion never makes anyone wait, and there is none for people who ask their device for less.

## Phones

- Nothing depends on hovering. Hover styles go inside `@media (hover: hover)`.
- Text in fields is at least 16 px, or iPhones zoom in.
- The keyboard never covers what is being written, nor the button that saves it.
- A control that looks smaller than a finger takes taps around it too.
- Nothing to tap or read sits under the notch, the clock, or the bar at the bottom.

## Words

- ★ Plain and tight, with the Oxford comma and no filler.
- ★ Say what an option does and who it affects, not whether it is safe. The app doesn't know the person's setup.
- Labels say what happens, such as "Add an item", never "OK" or "Submit".
- Use the same word for the same thing everywhere. Pick one for what can be brought back and another for what can't.

## Working on a design

- ★ Ask design questions one at a time.
- ★ No video recordings of interface changes. The owner tries the running app.
- For a new screen, draw a few options that really differ, and let the owner pick before building.
- ★ Keep a `DESIGN.md` in the project with only design rules: looks, layout, wording, and interaction. Star what the owner decided. What a feature does goes elsewhere.
- A rule belongs there if it would help on a screen that doesn't exist yet.

Before calling it done, look at it in light and dark, at 1280 and 390 px wide, with long text, with nothing in it, with a slow server, and using only the keyboard. Say what wasn't tried, such as Safari or a real phone.
