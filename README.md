# Py-Robots

<p align="center">
  <img src="./preview/social-card.png" alt="Py-Robots social card featuring Baddie on a lit display platform" width="100%">
</p>

<p align="center">
  <strong>Code your bot. Enter the arena.</strong><br>
  Write Python strategies, watch your robots battle in 3D, and compete in tournaments.
</p>

## Start here

Try a match with Python 3.12 using the [local SDK](#local-robot-sdk).
The command-line simulator needs no account, payment credentials or hosted database.
For the 3D arena, follow the [WSL2 setup](#wsl2-and-local-supabase).
Use Node.js 24 for server development and install the locked dependencies with `npm ci`.

## License and contributions

PathCast AI releases the **software** under the [MIT License](./LICENSE).
You may modify it, host your own instance and distribute your changes.
Keep the copyright and permission notice with copies of the software.

PathCast AI retains its branding and original artwork, including the logo,
social card and robot designs. See [branding and artwork permissions](./ARTWORK.md)
before redistributing assets or launching a fork. Bundled libraries retain
their [third-party notices](./THIRD_PARTY_NOTICES.md).

Read the [contribution guide](./CONTRIBUTING.md) before opening a pull request.
Report vulnerabilities through the [private security process](./SECURITY.md).

## Local robot SDK

[Download the Python SDK](./sdk/Py-Robots-SDK.zip) or run the sample from this repository.
Open the folder in VS Code and run the following in its terminal with Python 3.12.

    python pyrobots.py sdk/MyBot.py --vs Arc --seed 42
    python pyrobots.py sdk/MyBot.py --vs all --rounds 8 --json

Results include each robot's final HP, winner, reason and layout seed.
The CLI runs the same restricted interpreter without the server's OS isolation.
Use trusted drafts only. See [SDK instructions](./sdk/README.md).
Rebuild the archive with `python tools/build-sdk.py`.

## Database schema

[Browse the searchable PostgreSQL schema](./db/schema.html).
Generate it offline from the migrations with `node tools/render-schema.cjs`.

## Production readiness

Development settings are for local use. Before opening registration, configure
isolated credentials, TLS, sandbox resource limits, backups and monitoring.
Production uses live Stripe Checkout. Local and staging reject live keys.
Guest fights use a shared 50-per-IP allowance per UTC day, enforced by the server.
Only the loopback reverse proxy supplies client addresses in production.

## Staging with hosted Supabase

Use a dedicated Supabase project. Keep the Data API disabled for game tables.
On Windows edit both files in `C:\Py-Robots`. WSL2 reads the runtime file directly.

1. Copy `.env.staging.example` to `.env.staging` if missing. Set the staging
   reference, project URL, publishable key and secret key. For `PYROBOTS_DATABASE_URL`
   use the **pyrobots_app** login with the staging project reference and Session
   pooler host. Use a separate random password (at least 24 characters, URL-encoded).
   Keep an existing generated password. Provisioning sets it on the restricted login.
2. Copy `.env.migrate.example` to `.env.migrate.staging` if missing. Put the
   **postgres** Session pooler URL from Connect and the URL-encoded Supabase database
   password here. Both URLs must point to the same database on port 5432 with
   `?sslmode=verify-full`. Never put operator credentials in the web environment.
3. Run `npm run migrate:staging -- --dry-run` for a rollback-only rehearsal.
   Run `npm run migrate:staging` to provision roles and apply migrations.
   Run it again when deploying schema or permission changes.
4. Run `npm run check:staging` for read-only readiness checks, then
   `npm run staging` to serve the game on port 8795. Replays use private Supabase Storage.

Enable email signup, disable Confirm email and set the staging Auth Site URL to
`http://127.0.0.1:8795`. Hosted Supabase sends recovery emails through its own SMTP settings.

To deliver staging app notifications through Resend, set `PYROBOTS_RESEND_API_KEY`
in `.env.staging` to a sending key for the verified domain in `PYROBOTS_MAIL_FROM`.
Restart staging after changes. Staging sends to real recipients with a [Staging] subject
prefix. Leaving the key blank or set to `re_REPLACE_ME` selects Mailpit. Development
always uses Mailpit. Production requires Resend and omits the staging prefix.

## Stripe sandbox

Use `.env.local` for development and `.env.staging` for staging. Copy the corresponding
example file if needed. Keep both Stripe placeholders unchanged for offline simulated
payments. To test Stripe, set `PYROBOTS_STRIPE_SECRET_KEY` to a restricted sandbox key
(`rk_test_`) or a standard sandbox key (`sk_test_`).
From a Stripe CLI session authenticated to that sandbox run one listener per environment.

```sh
stripe listen --events checkout.session.completed --forward-to http://127.0.0.1:8794/api/stripe-webhook
stripe listen --events checkout.session.completed --forward-to http://127.0.0.1:8795/api/stripe-webhook
```

Put each listener's signing secret in its corresponding `PYROBOTS_STRIPE_WEBHOOK_SECRET`.
For subsequent staging runs, start `node dev/stripe-listen.cjs --staging` from the
WSL project directory in a separate terminal. It reads the staging sandbox key
and checks the signing secret. Keep it running during checkout tests.
Restart the game server and keep the listener running. Use a test card in Checkout.
The annual terms are one-time payments. Automatic refunds are disabled.

## Production email and checkout

On the Linux host, copy `.env.example` to the ignored `.env.production` and restrict
the file to the service account. Set `PYROBOTS_PUBLIC_URL` to your public HTTPS origin.
Keep production Supabase, Resend and Stripe credentials separate from staging.

- Set `PYROBOTS_RESEND_API_KEY` to a production sending key and
  `PYROBOTS_MAIL_FROM` to a sender on its verified domain. Configure Auth SMTP
  and recovery redirects separately in production Supabase.
- Set `PYROBOTS_STRIPE_SECRET_KEY` to a restricted live key (`rk_live_`) with
  Checkout Sessions write access or a standard live key (`sk_live_`). In Stripe live mode,
  register `/api/stripe-webhook` on that HTTPS origin for `checkout.session.completed`.
  Put that endpoint's signing secret in `PYROBOTS_STRIPE_WEBHOOK_SECRET`.
  Preserve the raw request body and Stripe-Signature header through the proxy.
- The server checks credential format at startup. A signing secret has no mode
  indicator. Verify delivery with the live endpoint before opening checkout.
  A browser return alone cannot grant access. The signed session must match the
  environment, stored order, currency and amount. Duplicate deliveries are ignored.

The legacy table name `sandbox_orders` is retained in each isolated database.
Production payments are recorded as real revenue in `support_events`.

## Database permissions

The operator command uses the Supabase project owner to provision roles, restricted
Auth helpers and existing table ownership. It switches to the non-login
`pyrobots_migrator` owner for versioned SQL and grants. Only this command needs
the operator file. For production use `.env.production` and `.env.migrate.production`
on the deployment host and run `npm run migrate:production` before `npm start`.
Keep the migration file inaccessible to the service OS user. Never commit credentials.

The web process and cleanup worker use `pyrobots_app`. They verify the login,
table ownership, row security and applied migrations before serving. Access is
server-wide within the grants in `db/permissions.cjs`. Services still enforce
per-player authorization. The restricted login cannot read Supabase Auth tables.
Recovery calls two boolean functions in `pyrobots_private`. The application uses
named methods in `db/repositories/` with values bound through `db/connection.cjs`.
Add every new game table to the access matrix and test it before deployment.

## Development layout

- tests/ contains the automated checks. Run npm test from the project root after installing dependencies and setting up the sandbox for your OS. This runs Python and Node suites in isolation.
- For live integration checks, start the local stack and run npm run check:supabase and node tests/test-auth-mailpit.cjs in WSL2.
- tools/ contains the demo, social card, documentation and replay version generators. Run them from the project root.
- offline/ contains the standalone tournament template and launcher.
- utils/ is ignored by Git. Keep personal experiments, benchmarks and their output there.

## Arena replays and comments

Open **Arena → Arena replays** to browse matches between different players.
**My matches** filters the list to your robots. Anyone can watch Arena replays,
share links and read comments. Signed-in players can post comments of up to
1,000 characters and delete their own comments. Admins can delete any comment.
Use **Refresh** below the viewer to see new comments without restarting playback.

Completed player vs player Arena fights are saved from this release onward.
Stock fights, same-owner practice and forfeits are excluded. PostgreSQL holds
match details and comments. Compressed replay files live in the `arena`
prefix of the replay bucket. Matches expire after 30 days unless they have comments.
Saving a match or deleting a comment schedules cleanup on a background worker. Deleting
either robot removes its replays and their discussions.

## Replay object storage

Arena, MCP and tournament recordings use private Supabase Storage buckets named
`pyrobots-replays-local`, `pyrobots-replays-staging` and `pyrobots-replays-production`
in their respective projects. The server uses its Supabase secret to create or verify
the bucket. Never make it public. Access goes through the app's replay permissions.
PostgreSQL holds metadata and object keys under arena/, mcp/ and tournament/.
MCP retains up to 500 replays per user for up to seven days.

On first startup with an existing replay directory, the app copies referenced files,
compares downloaded bytes and records completion in the directory. Original files
remain as a migration backup. Retire that backup after verification. Standalone tests
use the filesystem. Back up Supabase Storage separately from PostgreSQL.
Run `node tests/check-storage.cjs local` in WSL or `node tests/check-storage.cjs staging`
to verify private object creation, download, public denial and deletion.

## Game and replay versions

`Foundry 03` adds custom model snapshots. New recordings include
`gameVersion`, arena size, and frame rate. Playback selects the archived viewer
for that version from `game-versions.json`. Older recordings without a version
use the Foundry 02 viewer as a best-effort legacy fallback.

When releasing a game version, add a new entry to `game-versions.json` and
change `current`. Keep existing entries and archived viewers. Build the viewer
with `npx esbuild viewer.js --bundle --minify --outfile=preview/replay.js`,
then run `node tools/snapshot-game-version.cjs` to archive it and regenerate the
viewer registry. The snapshot command checks the arena size and frame rate
against `battle.py` and refuses to overwrite a different published viewer.
Rebuild the app with `npx esbuild app.js --bundle --minify --outfile=preview/app.js`.

## WSL2 and local Supabase

After Windows has restarted with WSL2 enabled, run this in PowerShell from
the Windows project directory. Free port 8794 before starting the server.

```powershell
npm.cmd run dev:wsl
```

The launcher installs Ubuntu 24.04 in a dedicated WSL2 distribution named
`PyRobots` if needed. Complete Ubuntu's first-run username and password prompts
in the terminal. The setup uses sudo for Linux packages, Node 24 and Docker
Engine. It adds the Linux developer account to the Docker group, which grants
root-equivalent access in the distro. Use this only for a trusted development
account. The first start builds the Linux sandbox and downloads the Supabase containers.

For a cloud-init installation with the `pyrobots` user and password login
locked, use the following command from PowerShell.

```powershell
wsl.exe -d PyRobots --cd /home/pyrobots/py-robots
```

This opens a Linux shell in the active project. For system maintenance,
Windows can launch that distribution as root with `wsl.exe -d PyRobots -u root`.

The first setup copies project sources to `~/py-robots` inside Linux and
installs dependencies there. **Edit the Linux copy from then on.** The
launcher never syncs over local edits. Windows accounts, replays, dependencies,
and environment files stay in place. Local Supabase starts with separate data.

In Ubuntu, run `cd ~/py-robots` and `npm run dev:linux` for subsequent starts.
The launcher checks the local database URL, applies the app's migrations
from `db/migrations`, and verifies the leaderboard endpoint. It requires
local Supabase and refuses to fall back to PGlite. Stop Node with Ctrl+C
and run `npm run supabase:stop` from the Linux project to stop the containers.
While the stack is running, `npm run check:supabase` verifies that separate
connections cannot see an uncommitted write and that rollback removes it.
The launcher generates a local password under `.data/` and runs provisioning in
a separate process. `npm run check:permissions` verifies grants and rollback-only
application writes. `npm run check:fresh-db` creates and removes a disposable
database on the local Supabase cluster to rehearse first installation.

| Service | Local URL |
| --- | --- |
| Py-Robots | http://127.0.0.1:8794/ |
| Supabase Studio | http://127.0.0.1:54323/ |
| Mailpit | http://127.0.0.1:54324/ |

### Local registration and password recovery

With `npm run dev:linux`, Supabase Auth manages passwords.
Py-Robots keeps usernames, garages and game sessions.
Log in with your username or email address. New passwords must be 10–128 characters long.
Register at [Py-Robots](http://127.0.0.1:8794/) using a unique test password
and enter an address such as `pilot@example.com` twice. Matching entries
sign you in immediately. No signup email is sent. Matching checks for
typing errors without verifying ownership of the inbox.

### Account security

Profile changes require the current password. Standard email changes require
confirmations from both inboxes within an hour. If the user has lost access
to the old inbox, verifying the proposed address within an hour starts a
48-hour wait. The current address receives a cancellation link. Users can
also cancel in their profile or by resetting their password. The server checks
due changes every minute and signs out game sessions on activation. Test with
`node tests/test-auth-mailpit.cjs --fallback` using a disposable account.
The private account_email_history
table records the current address at migration and subsequent assignments until
account deletion. Unconfirmed proposals expire without entering history.

Password changes sign out game sessions and send an alert to the current address.
The latest **This was not me** link opens a one-hour, single-use reset form.
Recovery also cancels pending email changes and revokes MCP keys. Test with
`node tests/test-auth-mailpit.cjs --security` in WSL2. Development alerts go directly
to Mailpit. Configure external email delivery and HTTPS links before production.

The login dialog offers **Forgot password?**. Enter the account email,
then open the latest link in [Mailpit](http://127.0.0.1:54324/). Resetting
a password signs out existing game sessions. Accounts created before this
change need one login with their previous password before recovery is
available. Their garage stays in place.

With the local stack running, run `node tests/test-auth-mailpit.cjs` and
`node tests/test-auth-mailpit.cjs --legacy` from the Linux project to exercise
the email links and migration on temporary accounts. Leave a minute between
security and fallback tests so repeated confirmations clear the short rate
window. Ordinary registrations share a five-per-hour IP limit. The standalone
`node local-server.cjs` preview still uses its own local passwords.

### Resource limits and tournament hosting

Arena and MCP share one allowance per player. Guests share 50 simulations per
IP each UTC day. Tournament hosts have a separate allowance. Entrants spend
no personal simulations when their robots play in a tournament.

| Host | Robot cap | Open tournaments | Creations per UTC day | Games per UTC day |
| --- | ---: | ---: | ---: | ---: |
| Premium, including students | 32 | 5 | 5 | 500 |
| Active school organizer | 128 | 10 | 10 | 2,000 |

Each host can run one bracket at a time. The server reserves up to
(2 × entrants − 1) × games per match, including a possible second final.
Longer series can lower the entry cap so a full bracket fits in one day.
Only started games count against the start date. Unused slots are released
even if the tournament fails. Deleting an event does not restore a creation.

Under continuous demand the shared worker queue schedules four Arena turns,
two MCP turns and one tournament turn per cycle. Empty lanes are skipped.
Keep a single application instance. Daily counters live in PostgreSQL, while
short request windows and queue ownership reset when the service restarts.
See `limits.cjs` for registration, login, mail, comment and API limits.

### Account deletion

Use **Profile → Admin → User Management** for verified deletion requests.
Confirm the requester controls the account through a trusted channel before
proceeding. The contact form accepts a user-supplied reply address. A message
from that form alone does not prove ownership. Never request a password or
recovery token. The checkbox records the operator's confirmation in the request.

Select **Delete account**, review the consequences, check the verification
box and type the exact username. Administrators are protected. Resolve active
tournaments first. Deleting a school organizer revokes the associated seats.
Unplayed hosted events are cancelled. Completed tournament results keep
their scores with anonymized player labels. Affected recordings are removed.

Migration 020 adds a restricted database operation and a persistent cleanup
queue. The server retries pending Supabase Auth and replay object deletions
every minute. Check the queue and server logs before confirming completion.
Payment records are unlinked. Separately address retention in backups, mail,
third-party billing records and any copies outside the service.

### Linux sandbox

Arena matches, tournament rounds, MCP runs and Workshop syntax checks each
start a separate [nsjail 3.6](https://github.com/google/nsjail/releases/tag/3.6)
worker on Linux. The Ubuntu 24.04 setup pins the source revision and builds
nsjail as the application user under `~/.local/lib/pyrobots`. Use the same
unprivileged Linux account to install and run the server. The worker uses
Ubuntu's `/usr/bin/python3.12`. Linux requires user namespaces and seccomp.

For an existing Linux project with these sources, run the following from
the Linux project directory. The installer skips an existing build and
uses sudo if build packages are missing. On a password-locked installation
an administrator can install the packages first with
`bash dev/install-nsjail.sh --dependencies` as root.

```bash
bash dev/install-nsjail.sh
node tests/test-isolation.cjs
node tests/test-linux-matches.cjs
npm run dev:linux
```

The server checks isolation, compilation and a deliberate strategy forfeit
before listening. An unavailable sandbox prevents startup. The longer
isolation tests deliberately use CPU and wall time to verify termination.
The match tests exercise layout reuse, worker capacity, forfeits and actual
best-of-three series without writing player records.

Each worker has a private process tree, network namespace with loopback
down, empty environment and a read-only filesystem containing the Python
runtime and the files for that operation. It has no project directory,
host home, Docker socket, database credentials or Windows drives. A seccomp
allowlist blocks sockets, file writes and child processes. The single
process has a hard 128 MiB virtual address space limit and five CPU seconds.
The elapsed time limit is seven seconds per match and three per syntax
check. Node caps output, enforces an outer timeout, and defaults to one worker in production and three in development and staging.
Set PYROBOTS_WORKERS (1–32) and PYROBOTS_QUEUE_LIMIT (1–1000, default 150)
to tune worker count and waiting capacity. Arena, MCP, tournament and syntax jobs
share one weighted queue. Jobs within each lane run in arrival order. Each account or guest IP may have one outstanding interactive battle.
Quota is charged when work starts. Waiting requests are in memory and lost on restart.

These checks were exercised on x86-64 WSL2. Run them on any intended Linux
host before deployment. Use a dedicated service account without Docker
group membership for public hosting. The WSL development account manages
local Supabase and has privileged Docker access.

## Local app database

The web preview uses PostgreSQL. By default it runs an embedded PostgreSQL
build through PGlite and persists data under `.data/postgres`. This requires
no separate database process or hosted account. It does not run the full
Supabase service stack locally.

Start the preview with `node local-server.cjs` and open
http://127.0.0.1:8794/. SQL migrations live in `db/migrations` and are applied
at startup. The standalone Python tournament described below remains available.

For local Supabase use `npm run dev:linux`. External PostgreSQL connections
require prior provisioning. The game never migrates an external database on startup.

Database calls are asynchronous. Hosted PostgreSQL uses a connection pool.
Transactions keep one connection for all their queries, including calls from
other modules. Embedded PGlite processes queries on a single connection.
Test concurrency against a separate hosted database before public deployment.

## Offline tournaments

Run npm ci once, then npm run offline to generate offline/Battle.html from
the viewer, template and trusted bots. Open that single file in a browser without
a server. Use npm run offline -- --open to launch the result automatically.
Rebuilding simulates a new tournament. Keep a copy to preserve a particular result.

Keep 2–6 trusted .py files in bots. They execute as ordinary Python with
your account's permissions. Each filename becomes a robot name.

Every 0.1 simulated seconds, set control properties in think(me).
Heading, throttle, turret, lob_angle, weapon and grenade_range persist. The trigger
resets to False each decision. The engine ignores return values.

```python
def think(me):
    enemy = me.scan()
    me.heading = enemy.bearing + 90
    me.throttle = 0.8
    me.turret = enemy.bearing
    me.weapon = "grenade" if enemy.blocked else "machine_gun"
    me.grenade_range = enemy.distance
    if me.weapon == "grenade" and not me.can_lob():
        me.back_away()
        return
    me.fire = True
```

Angles use absolute degrees, zero along +x and 90 along +y. Throttle
runs from -1 to 1 at up to 15.4 units/sec. The arena spans 0 to 170.
me.heading and me.turret set independent world-space targets. Both axes
turn by the shortest path, updated 30 times per second. Read actual angles
through me.actual_heading and me.actual_turret. The chassis turns at
me.chassis_rate (240 degrees/sec) and the turret at me.turret_rate (240
degrees/sec). Bots start facing east and west, guns facing each other.
Throttle moves along the actual chassis direction even during a turn.
Set throttle to zero to pivot in place. Elevation moves at me.elevation_rate (90 degrees/sec). Read the physical
angle via me.actual_elevation. Both axes move simultaneously. Grenades
wait for their automatic or requested elevation and machine guns wait for
a level barrel. Travel speed is independent of turn rate.

me.ready indicates reload status. Setting me.fire requests one shot during
this 0.1-second decision interval, once aligned and reloaded. Set it again
each decision to keep trying. me.can_lob() checks the requested direction
from the current position, so movement during aiming can change clearance.
me.back_away() uses reverse when that requires less turning.

- me.x, me.y, me.hp, me.time (seconds), me.ready (shared reload).
- me.scan(heading=0, width=360) returns the nearest contact or None.
  Contacts expose name, x, y, hp, vx, vy, distance, bearing and blocked.
  Radar sees through cover. Velocity includes bumper momentum.
- Touching an obstacle or wall pushes the robot one chassis diameter (8.8 units)
  away and one sideways over 16 frames, slowing as it goes. A corner pushes
  it clear of both walls. Another robot can obstruct the path. While
  me.recovering is true, the bumper controls movement and the robot can
  still turn, aim and fire. Normal driving resumes after the rebound.
- me.obstacles lists four solid cylinders (x, y, radius, height), randomized in
  mirrored pairs per simulation. Each obstacle edge stays at least 24 units
  from every arena wall and every other obstacle edge. Replaying uses the recorded layout.
- machine_gun fires instantly along the turret ray, once every 0.1 s.
  Damage falls linearly from 1 HP at contact (9 units between centers)
  to 0.8 HP at 170 units and stays there for longer diagonal shots. The first barrier or wall stops the shot.
- me.lob_angle sets elevation in degrees, clamped to 0–75.
  me.max_lob_angle is 75. None restores the standard arc.
  me.back_away() points away from an obstacle blocking the first half
  of the current grenade path at full throttle and returns True.
  Otherwise it leaves movement alone and returns False.
- For a timed retreat, call `me.back_away(blocked_lob)` every decision
  after setting movement, aim and range. Pass True when the planned
  grenade can't clear cover and False otherwise. If launch-side cover
  blocks the shot, the helper holds the escape heading and throttle for
  0.5 seconds, then allows 2.5 seconds of normal movement before another
  retreat. It returns True while steering. You can override its movement
  for safety. A bumper rebound clears the timer.
- A standard grenade travels at 60 units/sec horizontally toward the
  requested range (default 50) or the arena edge. Reload is 0.8 s.
  Explicit angles preserve range, with longer flight times for steep shots.
  At landing, every bot including the shooter takes 10 HP within 4.4
  units, decreasing linearly to zero at 16. Cover does not absorb splash.
  Obstacles are 10 units tall. A low grenade explodes on the first side
  or roof it touches. Blast distance includes the height of that impact.
  Set me.turret and me.grenade_range before calling me.can_lob() to
  check if a grenade will reach the intended landing point.
  Damage uses two decimals. The viewer rounds remaining HP up.
- At 90 seconds higher HP wins. Equal HP or simultaneous KOs go to
  the earlier alphabetical seed.

## Double elimination

All fights are 1v1. Bots start each fight at full health. The first loss
moves a bot to the lower bracket, and the second eliminates it. If the
lower finalist wins the grand final, a reset match decides the title.
Files seed alphabetically in adjacent pairs. With three bots, seed one
gets a bye. With five bots, seeds four and five play in first. With six, two play-ins feed the upper semifinals.

Use the match selector to replay a pairing. Auto advances after each
result. Turn it off to stay on the selected match.

The tournament is computed before playback. Keep think fast and finite.


## 3D controls

Use a browser with WebGL 2. Drag to orbit and tilt, scroll to zoom, or
use the arrow and zoom buttons. Select a health bar to follow a bot.
Overview resets the camera. Space pauses or replays the fight.

Run npm run offline after changing viewer.js to rebuild the standalone replay.


## Five-screen UI preview

Run node local-server.cjs with Node 24 and open http://127.0.0.1:8794/ in a WebGL 2 browser.
The preview uses sample ratings and recorded fights. Guest drafts live only in the current page. Use a test username and unique
test password. Logged-in users can save drafts locally.
The standalone preview stores its embedded database in `.data/postgres`.
The local server is a prototype. Do not expose it to the network.
It simulates support payments with no payment processor or live ad network.
Free accounts have one custom slot in addition to six demo bots. Choose $2, $5, $10 (recommended), $20 or a custom amount.
A simulated donation of at least $2 unlocks ten custom slots, version history,
and removes ads and reminders for that account.
Completed Arena and Tournament playbacks with at least 90% of the running
time played while visible count toward the 15-second reminder every
third watch. Skip unlocks after five seconds. Guest watch counts stay in the browser and account watch counts in PostgreSQL.
The separate offline Battle.html has no account or monetization features.
Run node tests/test-accounts.cjs and node tests/test-watch.mjs to check the prototype.

To regenerate the preview after source changes, run from the project root
with npm dependencies installed and only trusted Python files in bots.

    npx esbuild app.js --bundle --minify --outfile=preview/app.js
    npx esbuild viewer.js --bundle --minify --outfile=preview/replay.js
    python tools/mock.py

## Running a strategy

Run the server under Linux or WSL2 on port 8794. In Workshop, choose Test in Arena
to run the current draft without saving. Select either combatant or choose
Rematch to generate a new layout. The static preview only has demo replays.

The server starts a fresh process per duel. robot_lang.py interprets a
subset of Python syntax without executing submitted source as Python bytecode.
Use think(me), positional helpers, if/else, bounded for loops, flat sequences,
numeric operators, import math and the sensors and controls above. Scalars
and flat tuples can persist across decisions via global. Lists are immutable
in this subset. Files, sockets, reflection and arbitrary imports have no API.
Each robot gets 12,000 source characters, 3,000 syntax nodes, 12 call levels,
64 items per sequence and 4,000 interpreter steps per decision.

The server requires the Linux sandbox described above and fails closed if isolation is unavailable.
Run node tests/test-isolation.cjs to check sandbox boundaries and
python3 -m unittest discover -s tests for physics and language tests.
Only use trusted bots for offline tournaments, which execute ordinary Python.

## Community tournaments and education

The account preview supports public and invite-only registration. Premium
hosts choose 1–4 saved custom robots per player. Invite existing usernames
when creating a private event or later with Invite. Players can update or
withdraw entries. Each entry snapshots the saved strategy. Other players
see roster names and results without the source. Hosts set a future start time. Registration closes automatically then.
Events with fewer than two entries are cancelled.
Each duel uses fresh robot state. Strategy errors forfeit the duel. Results
and compressed replays persist in PostgreSQL and private Supabase Storage respectively.
If the server stops mid-event, the scheduler restarts the event on launch.
Foundry Cup uses bundled demo bots.

Open your profile, then Education. The $20 annual school option requires
a .edu address. Enter the 12-character code delivered to local Mailpit within
15 minutes. Five failed attempts expire the code. Resending replaces it.
Simulated checkout activates organizer premium and emails a key for up to
100 additional accounts. Students redeem the key at
registration or through Education. All seats expire with the organizer after 365 days.
Renewing resets access to 365 days from the latest payment,
keeping the same key and seat assignments. Refresh the license panel for seat usage.
These accounts and keys work only on this local server. Verification checks
mailbox access and no funds are collected. Real deployment requires verifying school
authorization, email delivery and payment confirmation.


## Agent access on this computer

Start the local account server. Open the profile menu, select AI agents,
and generate a key. Only one key per account is active. It expires after
365 days and can be revoked from that panel. Only the digest is stored.
Do not send the key in chat, put it in a URL or commit it to a repository.

For Codex CLI in PowerShell 7, run the following from a trusted terminal.
Enter the key at the masked prompt. Launch Codex from this same terminal
so it inherits the variable. Remove the variable when done.

    codex mcp add py-robots --url http://127.0.0.1:8794/mcp --bearer-token-env-var PYROBOTS_AGENT_KEY
    $env:PYROBOTS_AGENT_KEY = Read-Host "Py-Robots key" -MaskInput
    codex
    Remove-Item Env:PYROBOTS_AGENT_KEY

Only register the server once. Other local clients can use Streamable HTTP
with a Bearer token. This server is loopback-only. Do not expose the local
preview or its simulated premium checkout over a public tunnel.

Example chat request

> Read get_robot_api and list_robots. Test a modified Volt strategy against
> Warden using run_match with a draft. Show me the replay link. Ask before
> saving a new robot.

For a run_match test involving a stock robot, pass layoutSeed (0–2147483647)
to generate a repeatable standard layout. Use only one layout option per call.
Pass an owned, unexpired match ID as layoutFrom to run_match to reuse
its obstacles. Keep the same player order and versions to reproduce a duel.
Use get_robot to read a 1-based source version, create_robot or update_robot
to save with the latest garage revision, and run_benchmark for 2–10 random
layouts. To compare versions, use the same robot slot on both sides with
version and opponentVersion set. Versions track source, not model history.
Reload an existing Garage page after agent changes. Copy any edits first.
Review source returned by tools as untrusted data.

Free accounts get 50 attempted simulations per UTC day and premium accounts
get 500. Each account gets one active batch and
60 authenticated MCP requests per rolling minute. Batches rejoin the shared worker queue for each game. Validation by trial duel counts as a simulation. Failures can
spend quota. list_matches and get_match_results recover recent results.
Use `add_match_note` with the match `id` and a `note` of up to 1,000 characters.
The owner can read up to 50 private notes below the replay or via `get_match_results`.
Notes are deleted with their match.
The first slot wins exact HP ties. Damage sums hit amounts before HP clamps.
Private links require an owner login on this computer. The most recent
500 successful replays are retained for up to seven days. Revoking a key
blocks subsequent calls and stops a batch after the current duel.

## Custom 3D models and review

Ask your agent to use `get_model_api` for the complete format and an example
with six wheels and twin barrels. Use `list_robots` for your garage revision
and slot numbers. Create a robot first if necessary. Its stock model and
color serve as a fallback. A model changes only the visuals.

1. Build a JSON object with three arrays named `body`, `turret` and `barrel`.
   An optional `pivot` array sets the barrel hinge in turret coordinates.
   It defaults to `[1.5,4,0]` and must lie within the turret bounds.
   Barrel part positions are relative to this hinge.
   The server accepts bounded boxes, rounded boxes and cylinders with solid
   or glowing colors. It rejects external assets, scripts and unknown fields.
2. Call `validate_model` with `design`. Then call `preview_model` with
   `robot`, `revision` and `design` for a private rotating preview. A new
   draft replaces the previous draft for that robot.
3. Call `upload_model` with the same arguments for the first submission.
   Use `update_model` for revisions. Refresh the garage revision after a
   submission or decision. Premium members and model administrators can
   submit up to five designs per UTC day. One submission per robot can
   await review at a time.
4. Open **My models** in your profile or call `get_model` with `robot`
   and optionally `id` to inspect a version and any review note. Reload
   the Garage after an agent changes your robot. Appearance is locked once
   a design is submitted. Use `update_robot` without model or color for code.

The owner can test a pending submission in private matches. Public challenges
and tournament entries use the last approved design. A robot published
before its first model submission keeps its standard look until approval.
Replays retain the recorded geometry. A suspended or rejected model falls
back to the standard appearance on subsequent playback.

Local reviewers are explicitly designated by the database administrator
using the `users.model_admin` flag on an existing account. Configure an
email address on that account. The server sends six PNG views directly to
[local Mailpit](http://127.0.0.1:54324/) with a link to the authenticated
review. This development transport does not send external mail. If delivery
fails, the submission remains in **Admin · Model review** with a retry button.
Administrators can rotate the model, approve, reject with a reason, issue a
warning, review reports and suspend a previously approved version. A warning
is an owner-visible review note. Players can report a model after selecting
another player's published robot in the Arena.

Run `node tests/test-models.cjs` for the isolated review and replay tests. They use
a temporary database and an in-memory delivery adapter.
The MCP interface includes no tournaments, billing or account management.
