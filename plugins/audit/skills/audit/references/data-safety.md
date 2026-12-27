# Data safety

Lost data can't be fixed later, so this gets its own area. Make a list of everything that deletes or overwrites, on purpose or as a side effect, and go through it one by one.

## Questions

**Everything that deletes**
- Cleanup jobs, expiry, cascades, "remove unused", overwriting exports, and update scripts. For each: how does it decide what may go? "I don't know this file" isn't the same as "nobody needs it". Run the job with an **empty, older, or wrong database**, with two installs sharing one folder or bucket, and right after a restore.
- What if the clock is wrong, the disk isn't mounted, or a query fails and gives an empty list?
- Is there a way back, such as a trash or a delay? Is a click enough, and does the person know what goes along with it?

**Saving**
- Does "saved" on the screen mean that it is on disk? Look at write-behind, ignored errors on close or sync, and answers sent before the commit.
- Files: written to a temporary name and then renamed, or left half-written after a crash?
- Does the last save silently overwrite someone else's text? Is that a decision, and is the earlier text kept?

**Updating**
- Run each migration on a copy with real-looking data from the last release, not only on an empty database. Stop one halfway and start again.
- Does it lose or change data without saying so: a shortened column, a default for unknown values, dropped rows?
- What if someone goes back to the older version afterwards? Does it refuse, or damage things?
- Large tables: how long is it locked?

**Backup and restore**
- Do the restore, following only the docs, on an empty machine. Then compare counts, and open a few items with their files. A backup nobody restored is a guess.
- Is everything in it: files next to the database, keys, settings, and data in a second store? Is it consistent when people write during the backup?
- Does a failed or half-finished backup look like a good one? Does anyone hear about it?
- Restore a damaged file, an unrelated one, and an empty one. Is the live data still there afterwards?
- Does a restore overwrite newer data without asking? What happens when it stops halfway?

**Moving and copying**
- Moving between databases, servers, or storage: are all tables and types included, also the ones added last? Is the old copy still safe when someone goes back to it?
- Export and import: run the round trip into an empty account and compare. Does everything come back, with every type of field, and does the import even accept the export?

**The database itself**
- Are the rules in the database too, such as foreign keys, unique, and not null, or only in the code? For SQLite: are foreign keys turned on for every connection, how is WAL set, and is the file copied safely?

**Privacy of what is kept**
- What stays after "delete my account" or "delete this file": history, caches, previews, backups, and logs? Does that match what is promised?

## How to prove it

Always on a throwaway copy, with its own folder, database, and bucket: these tests destroy data if they work. Count and checksum before and after. Kill the process with `kill -9` in the middle, not with a polite stop.

## Usually not a finding

- Data loss that needs someone to delete the files or the database by hand.
- No backup feature, when the docs say what to back up and doing that works.
