# Performance

Measure first. Reading code tells you where to look, and is often wrong about what is slow. Without a number, a finding here is at most "Suspected".

## Set up

Nothing else may run on the machine: no other agents, tests, or builds. Check the load before you start, and throw away what was measured next to other work.

1. Find out what fast means here: a target in the docs, or what the person waits for most, such as opening the main page, saving, and searching. Without a target, use as a guide: under 100 ms feels instant, under 1 second keeps the thought, and for web pages LCP under 2.5 s, INP under 200 ms, and CLS under 0.1.
2. Build it as it ships, not in development mode.
3. Fill it with an ordinary amount of data, and with 10 and 100 times as much. The shape matters more than the time: when ten times the data takes a hundred times as long, it will hurt someone later.
4. Do a warm-up, then at least 20 runs. Report the median and the slowest 5%, the machine, and the data size. Test with several users at once too: run the slowest action nonstop, and time an ordinary one meanwhile.
5. **Check that the work was done.** A version that fails quickly, answers from a cache, or stops saving looks fast. Compare the result as well as the time. In the browser, look at a screenshot once: a sign-in or setup page is fast too.

## Where to look

**Server**
- Queries in a loop, queries that load everything and use a few, and lists without a limit. Log all queries for one page and count them.
- Query plans on the large data set: full scans, sorting without an index, and `LIKE '%x%'`. Also indexes that nothing uses, since every write pays for them.
- Work done on every request that could be done once: compiling patterns, reading files, building clients, and counting.
- Locks: long transactions, a lock held during a network call, one writer that all wait for, and a connection pool that is too small or never full.
- Calls to other systems one after the other that could go together, and without a time limit.
- What each change sends to each connected person: one change for 100 people shouldn't mean 100 full reloads.

**Web**
- How much is downloaded for the first screen, compressed. What is in the bundle that isn't needed yet. Fonts, images without a size or in a much larger size than shown, and scripts that block.
- Requests that wait for each other. Caching: files with a hash in the name can be kept forever, and the page itself not.
- Too much redrawing: one change redraws the whole list, layout is read and written in turns, and handlers on scroll or drag do real work. Record a trace with a slowed processor (4 to 6 times), because phones are slow.
- An idle page should do nothing: look for timers, polling, and animations that never stop.

**Everywhere**
- Nested loops over the same data, adding to strings or arrays in a loop, copying large values, and converting back and forth.
- Startup time, for command line tools, containers, and functions.
- Time spent waiting against time spent computing. A profile tells you which; they need different fixes.

## Proposing a fix

Say what it would gain, from a trial if you can, and what it costs in complexity. Leave out a fix that saves a few milliseconds nobody notices. Put what you measured and found fast under "Checked and fine", with the numbers, so the next audit can compare.

## Usually not a finding

- Something inefficient that runs once, or on data that can't grow. Say what limits it.
- Small differences within the noise. Run it again before believing 5%.
- A benchmark from the machine with other work going on.
