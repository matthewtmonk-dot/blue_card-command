# Blue Command

A multiplayer browser drill for incident command radio practice. One instructor, three engines, a ladder and a battalion chief share a clock. Choose a house, duplex, apartment building or retail warehouse. Each server runs one exercise.

## Run from anywhere

[Open a new GitHub Codespace](https://codespaces.new/matthewtmonk-dot/blue_card-command). Sign in and create the codespace, or resume an existing one from [your codespaces](https://github.com/codespaces). Usage limits and charges may apply.

1. After setup finishes, run `npm start` in the Codespace terminal. Keep it running. If modules are missing, run `npm ci` first.
2. Open the **full instructor URL** printed by the terminal, including the fragment after #. A bare port URL cannot join. Never publish the instructor URL.
3. For additional devices without access to the Codespace, open **Ports**, right-click port **3000** and under **Port Visibility** choose **Public** for the drill only. Your organization's policy may disable this. Public forwarding exposes the app to the internet. A random invitation is required to enter the session. Anyone with the invitation can join and listen.
4. Open **Instructor** and share only the crew QR or the link below it. Scan or open in a regular browser. Use headphones for browser audio.
5. Save the log, stop the server with Ctrl+C, make the port private again and stop the Codespace. Restarting the server invalidates both links and clears all state.

GitHub stores the code. Active drills need a running Node server with Socket.IO. GitHub Pages alone cannot host this app. Use only fictional training data.

## Run on local Wi-Fi

Install Node.js 22 or 24 LTS. In the source folder run `npm ci`, then `npm start`. Prepackaged offline builds include dependencies. See [local setup](README.txt) for Wi-Fi, self-signed certificate warnings and troubleshooting. Use a trusted private network. LAN mode requires the current invitation.

## Instructor workflow

- Use **Physical radios** for no browser mic, or choose **Browser push-to-talk** and enable audio on each participating device. Switching back releases active microphones.
- Leave the instructor unseated to observe or select a crew. Start dispatch. Engine 1 establishes command after its initial radio report.
- Select the unit, task, destination and objective. A pending order appears alongside the crew's current position. The crew confirms its read-back and starts the assigned action. The marker moves at action start. An unacknowledged action uses the task default.
- Crews can confirm location. The instructor can correct an arrived unit with **Place unit**. These are simulated positions, not GPS. Floor sketches are illustrative. Each building has one shared primary search, not per-room clearance. Instructor-only details include unreported findings, hidden victims and exercise timers.
- **Add a timed task** offers session-only additions. For permanent changes edit [tasks.json](tasks.json) and restart. Each array lists seconds, default location and optional completion location. Use an exterior label from [plan.js](plan.js), or current, fire or search. Custom tasks track time and status without changing outcomes. Keep built-in task names for scripted events.
- Choose **End & review** and **Save log** before resetting. Radio reports are self-confirmed.

## Scope

Independent practice, unaffiliated with Blue Card. Review with department instructors. No operational use. Timing and consequences are fictional. The task menu is a starter set, not a complete standard. [Phoenix Regional Command Procedures, M.P. 201.01](https://www.phoenix.gov/firesite/Documents/20101.pdf) informed the radio prompts, transfer sequence and crew management terminology, especially pp. 21–22. See [instructor notes with spoilers](README.txt). Run `npm test` for scenario and board checks.

## Session and evaluation controls

Choose the scenario before sharing the crew QR. New session or changing
scenarios clears seats, notes, clips and history and issues fresh invitations.
Give the separate private evaluator QR only to trusted staff. Close it before
projecting your screen. Never share the host link. Revoke evaluator access
disconnects all evaluators and replaces their invitation. The instructor count
is live browser connections including hosts, not verified identities. Switching
tabs or reconnecting can affect it. Staff joins and exits appear in the timeline.

The host can tap a dot, then its destination, or drag it. Cross out and Remove
dot affect the board only. Restore, move, a new location report or a new action
brings the dot back. Crew status remains visible for accountability.
Evaluators see the board, add shared time-stamped notes and replay radio clips.
Press Listen live for incoming audio. Use headphones. A new transmission
interrupts replay. Click the latest call for instant replay, expand Timeline
for older calls or Play all to hear clips back-to-back in transmission order.

Get participants' permission before enabling recorded browser radio. All keyed
browser transmissions, including pre-drill checks, can be reviewed and saved
by instructors. Physical radios are never captured. Server memory holds up to
one hour of speech per session, 30 seconds per transmission. After that storage
limit, live radio continues without further recording. Save WAV for combined
audio without silent gaps and Save log for the JSON timeline and notes before
starting another session or stopping the server. Handle exports privately.

## Crew photos and shot list

Open **Crew camera** in the instructor or evaluator view to follow a unit.
The photo library link opens the instructor gallery with spoilers. Its
[CSV shot list](public/shot-list.csv) contains 65 included views and 144
additional image prompts. Filter by building and availability. Use the
included front and interior views as visual references for new generations.

Choose 360 size-up for a 30-second simulated walk from A to B, C, D and A.
Forcible entry is an optional timed rear-door action. Make entry, search,
attack, roof, extension, victim and support actions change the crew view.
The front changes with worsening fire and knockdown. Other views are
illustrations of a moment in the drill. Side and roof views use initial
conditions unless you add after-knockdown variants. Shared support shots,
search corridors and entry scenes can represent multiple locations. Room
layouts and exact fire locations may differ from the schematic. Never use
these AI illustrations to evaluate tool technique or operational safety.

To replace or expand a shot, save one landscape JPEG with the exact listed
filename in public/photos/custom and restart the server. Prefer 1536 × 1024.
Specific action overrides take priority while a task runs. Room overrides
fill ordinary interior search views. Findings take priority over search.
The gallery and images are static training material accessible to anyone
who can reach the app. Do not use real patient images or private media.
Regenerate the prompt catalog after editing library.js with node library.js.
