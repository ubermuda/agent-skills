# Memory, disk, and other things that grow

The question is always the same: **what makes this bigger, and what makes it stop?** Make a list of everything that holds on to something: maps, caches, buffers, queues, histories, listeners, timers, connections, open files, tables, folders, and logs. Write down the limit of each. "None" and "limited by count, but not by size" are candidates.

## Where to look

**In the process**
- Caches and maps that only get entries added, often by address, session, or ID. Who removes them, and does that code really run?
- Limits by number where each item can be large. A thousand small events is nothing, and a thousand with a full document each is hundreds of megabytes.
- Reading a whole file, request, answer, or result set into memory where it could be passed on in pieces. Look for several copies of the same thing at once: raw, decoded, and encoded again.
- What small input can make large: archives, images (width × height × 4 bytes, whatever the file size), nested JSON or XML, and regular expressions.
- How many of the heavy ones can run at once? Multiply by that.
- Goroutines, threads, tasks, timers, and subscriptions that outlive the request or connection that started them. A client that is too slow or gone without saying so.
- A small piece that keeps a large one alive: a slice of a big buffer, or a closure over a whole request.
- Languages without automatic memory: who frees it, on the error paths too? Languages with it: native resources that need closing, and reference cycles.

**In the browser**
- Listeners, observers, timers, and stores that stay after a view closes. Removed elements still held by a variable. Object URLs that are never revoked.
- Pages that stay open for days with live updates. What piles up?

**On disk and in the database**
- History, audit logs, events, sessions, expired tokens, drafts, previews, temporary files, and finished jobs. Which are cleaned up, how often, and how much can be written *between* two cleanups?
- History that stores the full text for each small change.
- Database files that don't shrink after deleting, a write-ahead log that keeps growing because of a long reader, and old images and logs of containers.
- What happens when the disk is full: does it stop cleanly and say so, or damage data?

**Limits around it**
- Is there a memory limit on the container, and does the runtime know about it? What does being killed for memory look like to the user?
- File descriptors, connections to the database, and ports.

## How to prove it

1. Measure the idle process: resident memory, not only the runtime's own number.
2. Repeat one action a thousand times, wait or force a collection, and measure again. Do it three times. Growth in each round is a leak. A step up that then stays level is a cache or the allocator.
3. For peaks, sample during the action, not after it, or read the highest value from the system (`VmHWM` in `/proc/<pid>/status`, or `memory.peak` of the cgroup).
4. Try again with a memory limit like that of a small server, and see whether it survives.
5. Compare two heap snapshots to find what holds the memory, so that the finding names a line and not only a number.

For disk, do a known number of actions, measure the growth, and work out a year of normal use and a day of abuse.

## Usually not a finding

- Memory that the runtime keeps for reuse and doesn't return to the system at once.
- A leak that needs years of normal use to matter. Say the number and leave it Low, or leave it out.
- Growth that is the user's own content.
