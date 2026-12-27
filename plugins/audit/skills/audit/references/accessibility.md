# Accessibility

The measure is WCAG 2.2, level AA, unless the project names another. But start from the tasks: can someone finish the main ones with only a keyboard, with a screen reader, at 400% zoom, by voice, and with less motion?

Automatic checks find about half of the problems by number, mostly contrast and missing names, and almost none of those with keyboard and focus. So a clean scan is where the work starts.

## 1. Scan every state

Run axe on each important page, and also with each dialog, menu, error, and empty state open, in light and dark, on a wide and a narrow screen. Most problems hide in states that a scan of the first page never sees.

## 2. Use it without a mouse

Do each main task in a real browser with the keyboard alone. Write down each stop.
- Can everything be reached and used, also what appears on hover, by dragging, or with a right click?
- Is the focus always visible, not hidden behind a sticky bar, and in a sensible order?
- Opening a dialog moves the focus into it, Tab stays inside, Escape closes it, and the focus returns to where it was. After deleting something, it goes somewhere useful and not to the top of the page.
- No traps, also in editors, where Tab may indent.
- Shortcuts with a single letter can be turned off or changed (2.1.4), because speech input sets them off.

## 3. Listen to what it says

Read the accessibility tree, which browser tools can show, for each control: name, role, and state.
- Names: icon buttons, checkboxes that content or a library generates, inputs with only a placeholder, and ten buttons all called "Delete". The visible text is part of the name (2.5.3).
- State: open, selected, checked, busy, and invalid change in the tree when they change on the screen.
- Real elements first. A `div` with a role needs the keyboard behavior too, and wrong ARIA is worse than none.
- Headings, landmarks, lists, table headers, the page language, and a title that changes with the page.
- What happens without a page load is announced: saved, failed, new results, where something went after moving it with the keyboard, and changes by others. Not so much that it never stops talking.
- Errors are tied to their field, say what to do, and don't rely on color.

## 4. Look at it

- Contrast in every theme and state: 4.5 for text, 3 for large text, icons, borders of inputs, and focus rings. Include text on colors that *users* pick, links inside content, placeholders, and text on images.
- Nothing is told by color alone.
- 320 pixels wide, and 200% text size: nothing cut off, nothing on top of something else, and no scrolling in two directions, apart from things that need it, such as boards and maps.
- `prefers-reduced-motion`, high contrast (`forced-colors`), and nothing that flashes or moves for over 5 seconds without a way to stop it.

## 5. New in WCAG 2.2, often missed

- Focus not hidden by other content (2.4.11).
- A way without dragging for everything that can be dragged (2.5.7).
- Targets of at least 24 by 24 pixels, or enough space around them (2.5.8).
- Help in the same place on each page (3.2.6), and nothing asked twice (3.3.7).
- Signing in without a memory test: pasting and password managers work (3.3.8).

4.1.1, Parsing, was removed. Don't report it.

## Not a web page

- **Command line**: works without color (`NO_COLOR`) and without a terminal, doesn't tell things by color or symbols alone, has plain output for scripts, and keeps spinners out of logs.
- **Native apps**: the platform's own labels, text size settings, focus order, and its accessibility inspector.
- **Emails and documents**: headings, alternative texts, contrast, and a plain text version.

## How sure

Name the criterion and who can't do what. "Medium" is for a barrier in an important task, and "High" when some people can't use the app at all. If you had no real screen reader, phone, or other browser, put them under "Not checked": the tree shows what is offered, not what each reader says.

## Usually not a finding

- An axe "needs review" that you reviewed and that is fine.
- Decorative images without a description, or disabled controls with low contrast.
- Missing ARIA on an element that already has that meaning.
