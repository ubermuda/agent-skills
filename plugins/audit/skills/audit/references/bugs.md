# Bugs

A bug is a difference between what the project says or a person expects, and what happens. So first find out what should happen: docs, tests, names, messages in the interface, and how the same thing works elsewhere in the app.

## Where to look

**Halfway**
- For every action with more than one step: stop after each step. What is left behind, and what does trying again do? Look for writes outside a transaction, a file saved without its row, and a message sent before the commit.
- For batches, imports, and agent tools: when item 7 of 10 is refused, are the first six kept, and does the caller know?

**At the same time**
- Read, change, write without a lock or a version check. Two people, two tabs, two workers, or a double click.
- Check first, act later: unique names, limits, positions, stock, and one-time tokens.
- Shared state that is written without a lock, goroutines or promises that nobody waits for, answers that arrive in another order than the requests, and closing or canceling while work goes on.
- Events that come twice, late, never, or before the data they are about.

**Failure**
- Jobs that go through many people or items: does one bad item stop all that come after it? Does a failed one get another try, and does the log tell the truth?
- Errors that are ignored, logged and then treated as success, or turned into an empty list.
- Slow uploads and long jobs against the time limits of the server and the proxy: is the work cut off, or done while the person sees an error?
- Calls to other systems without a time limit. Retries of something that isn't safe to repeat, or of something that can never work.
- One failed read or lost connection: does it recover by itself, or stay broken until a restart?
- Quiet periods: does something take "nothing happened" for "broken", or the other way round?

**In the interface**
- What a person typed is the most valuable thing on the screen. Try to lose it: close the window, press Escape, click beside it, go back, reload, let the session expire, and lose the network, with text in every form.
- Changes shown before they are saved: what happens when saving is refused, or the tab closes before it is done? Is what was typed still there to try again?
- An update from someone else while you are typing, dragging, or have a menu open.
- Does a confirmation say exactly what will happen, and is its number right? Create the odd case, such as things archived in two ways, and compare.
- Self-hosted apps often run on plain http under a name or address. Try that too: copying, saving in the browser, and the camera only work on https or localhost.
- Old pages open during an update of the server.

**Edges**
- Empty, one, many, and the limit itself. Zero, negative, very large, and missing against null.
- Text: a NUL character, emoji, combining accents, right-to-left, upper against lower case, spaces at the ends, very long words, and length counted in bytes or characters.
- Time, wherever there are dates, reminders, or billing. Move the clock (`faketime`) and the browser's time zone, and run the real code on January 31, February 29, December 31, a change to daylight saving, just after midnight, and with something due *today*. Repeat it a few times: does the 31st stay the 31st? Do the server, the jobs, the database, and the browser use the same time zone?
- Numbers: money in floats, rounding, integer overflow, and IDs too large for JavaScript.
- Sorting without a tie-breaker, and pages that skip or repeat when something is added.

**Every field, the same checks**

Simple, and the most often missed. List every field in the pages, the API, the command line, and the agent tools, and try each of these in all of them:
- Empty, and only spaces. Does it say "saved" when nothing was?
- One more than the longest allowed. Is the limit in the page the same as in the server?
- Several pasted lines in a field for one line. Do words run together?
- Arabic or Hebrew, and a mix with English. Escape and Enter while an input method is composing (Japanese or Chinese).
- Something that is gone by now, such as a deleted file or item. Does the message say so, or "try again"?

**Places that should agree**
- The same action or filter offered in two places, such as on an item and in a list of all items: do both work on the right thing and show the same?
- Create and update, web and API and command line, both database drivers, client and server validation. Send the same odd input to each and compare.
- Settings that other saved values depend on, such as the main currency, language, unit, or time zone. Change each on an account with data, and check every total and date. Then change two at once.
- Saving only some fields through the API: do the others keep their value?
- Input that names a place: does a link, path, or ID from *another* install, account, or project get used on this one?

**Leftover assumptions**
- Comments with "should never happen", "for now", and TODO. Disabled tests. Switches without a case for the newest value. Settings that nothing reads.

## How to prove it

Best is a small failing test or script that does what a person would do. For races, add a delay at the bad moment or run many at once, and check the *saved data* afterwards, not only the answers. For the interface, drive a real browser with a slowed or cut connection. Run the race detector where the language has one.

## Usually not a finding

- An error check that is missing because the type, caller, or framework makes the case impossible. Show which.
- Behavior that is documented or recorded as a choice.
- Style, naming, and code that is unusual but right.
