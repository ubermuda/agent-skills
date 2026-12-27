# Security

Start from who might do harm, not from a list of weaknesses. For this project, write down who they are and what they can already do: a stranger on the internet, someone on the same network, a signed-in user, a former user, another tenant, an agent or script with a key, a web page open in the user's browser, and someone who wrote content that the app shows or an AI reads. Skip the ones that don't apply.

## Questions for every way in

**Access**
- What decides who may call this, and is it checked on the server, in one place that a new route can't forget? List all routes and look for the ones without a check. Try each as nobody, as another user, and with a read-only key.
- Is the check on the thing itself, or only on being signed in? This is the most common serious problem and the easiest to miss, because it hides in the one route out of forty. So do it as a table and not by example: **every route that takes an ID, and every ID in it**. As a second user, send the first user's ID in each, one at a time, and then look at the first user's *saved data*, not at the answer. Include IDs inside the body that point to other things (an owner, a category, a parent), lists of IDs, files, exports, search, history, and live updates.
- One request often makes several writes. A check on the first one, such as `WHERE user_id = ?`, says nothing about the ones after it, and an update that matches no rows usually counts as success.
- Does access end when it should: after sign-out, a new password, a removed member, a deleted account, or a revoked key? Look at open sessions and connections, caches, and tokens already given out. Are numbers of deleted accounts given to new ones?
- What can a key in a link do, such as one for a calendar or a feed? Links end up in logs and with other services.
- Can the first visitor to a new install claim it? Can a debug, setup, metrics, or health page be reached from outside?

**Input that turns into something else**
- Follow input into SQL, shell commands, file paths, templates, HTML, headers, redirects, log lines, regular expressions, and deserializers. The dangerous places are the ones that go around the framework: raw SQL, `innerHTML`, sorting by a column from the request.
- Uploads: type, size, name, path, unpacked size of archives, dimensions of images, and from which origin and with which headers they are served.
- Does the server connect to an address that someone else gave it? List **all** outgoing connections, with mail servers, webhooks, previews, imports, AI, and sign-in providers among them. Can any reach internal addresses, also after a redirect or a DNS change, or through a configured proxy?
- Every filter and check is worth an attack of its own. Write the same value differently: `HTTPS://` for `https://`, encoded characters, IPv6 and other forms of an address (6to4 and NAT64 too), a dot at the end, a line break. Does the check read it the same way as the code that then uses it? Is a name looked up once for the check and again for the connection?
- Names from outside, such as from a sign-in provider or an import, get the same care as typed ones, also in mails, logs, headers, and exported files.
- Are unknown fields refused, or can a request set `role` or `owner`?

**What a browser can be made to do**
- Changes by cookie: can another website trigger them? Look at SameSite, the origin check, and any change behind a GET.
- CORS, WebSocket and event stream origins, and for apps on a local network or localhost, the Host header (DNS rebinding).
- Content security policy, framing, and links in user content.

**What one person can use up without an account**
- For each address open to strangers: what does one request cost in time, memory, disk, email, or money, and what stops a million of them? Count what is *stored* for a request that never finishes, such as a sign-in that was only started.
- Changing an email, password, or second step, or making a key: does it ask for the password again, so that an open screen isn't enough?
- What are limits counted by? Behind a proxy all visitors may share one address, so one of them can block everyone. Without a trusted proxy list, a made-up `X-Forwarded-For` gets around it.
- Can someone lock out another person on purpose, or cancel their reset link?

**Sign-in and secrets**
- Password hashing, token randomness, comparison in constant time, how long sessions live, a new session after sign-in, and reset links that work once and expire.
- OAuth and OpenID: exact redirect addresses, state, PKCE, nonce, checks of issuer and audience, and linking accounts only by a verified email.
- Does an answer, its timing, or an error tell whether an account exists?
- Secrets in the code, the history, the image layers, the browser bundle, logs, error pages, and addresses. Search what is *shipped* too: source archives, source maps, and build contexts pick up `.env` copies and databases.

**When things fail**
- When a check throws, times out, or lacks its setting, does it refuse or let through? What happens with an empty secret, a zero limit, or a default password?

**Agents and AI**, when there are any
- Text that others wrote can steer the model. What can it then do, with whose rights, and does something outside the model hold it back?
- Is output from the model treated as untrusted when it goes into HTML, SQL, or a shell?
- Can an agent give itself more rights, or make new keys?

## Settings and deployment

Files in the web folder that nobody should open: tests, scripts, databases with their journals, backups, and installers. Rules that exist for one web server and not for the other. Error messages with paths shown to visitors. Unsafe defaults, services listening on all addresses, database ports published, containers as root, missing time limits on requests, and what the example files make people copy.

## How to prove it

Send the request to a local copy and show what came back or changed. Show the same request being refused where it should be. For exhaustion, measure a small number of requests and work out the rest, and say that you did.

## Usually not a finding

- A missing header or cookie flag with no attack that it would stop here.
- What an admin or the owner of the server can do to their own install.
- A vulnerable package whose vulnerable part is never called. It goes under Dependencies.
- Injection where every value is fixed in the code or passed as a parameter.
- Test keys, example values, and public identifiers that look like secrets.
