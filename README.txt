BLUE COMMAND   |   Local radio practice

Extract the entire BlueCommand folder into Games. Install Node.js 22 or 24 LTS
from https://nodejs.org on the instructor computer. No npm install needed.
Windows - double-click Start.cmd. Mac/Linux - run node server.js from this
folder in Terminal. Leave the terminal open. Ctrl+C ends the session.
Run node test.js to check the scenario logic.

Use only on trusted private Wi-Fi. Allow inbound TCP 8443 for private networks.
The instructor page opens automatically or use the full link in the terminal.
Keep that link private. Your browser may warn about the temporary self-signed
certificate. Only proceed for your own verified localhost or LAN address.
Scan the Wi-Fi QR on the instructor page from each phone. Ignore VPN and
virtual adapter codes. If clients cannot connect, check guest isolation,
firewall and Wi-Fi address. No phone app or account required. Keep tabs awake.

Each person selects a different unit. Instructor may play Engine 1 or observe.
Use Engine 1 for initial command and Battalion 1 for transfer. Unfilled seats
have no automation. Change seats to practice solo. Release a disconnected
seat from the instructor panel if needed. Refresh retains a role in that tab.

Physical radios are the default. For in-browser audio, the instructor must
select Browser push-to-talk first. Then enable radio on each device and grant mic access. Use headphones, hold the
button, wait for Transmitting, speak, release. One sender at a time, 30 s limit.
The mic remains open while enabled but only transmits while keyed. Close the
tab to turn off the mic. Anyone with the current crew invitation
can join and listen. Some mobile browsers block untrusted certificates or mic
access. Use physical radios on an approved training channel if necessary.

Start dispatch at 1x. Give reports aloud before confirming on screen. Command
assigns tasks after issuing radio orders. Crew reads back and starts each
action manually. A recorded assignment is distinct from actual work. Location
is a crew label, not tracked movement. Actions are flexible for role play.
A priority finding needs a report before more work. Resume Primary search
after a find. Evacuation and Patient care are separate jobs. Check extension,
Pull ceiling or Roof report can uncover concealed fire. Raise stick separately.
Battalion requests the briefing, Engine 1 gives it, Battalion acknowledges
and announces command. End & review reveals missed occupants and objectives.
Save log before resetting. New session clears seats, notes and recorded audio.
All state is in memory. No speech analysis, automated grading or live sensors.

Instructor notes and spoilers
Small and Mega have one victim. Medium and Large have two. One shared search
covers the structure. Fire worsens at 300 simulation seconds without attack.
Extension begins on discovery or at 245 seconds and spreads after 150 more.
Missing victims expire after 530 seconds plus size and victim allowances.
Finding a patient gives 210 seconds to evacuate, then 180 to complete care.
These are fictional exercise timers. Arrival images remain as reference photos.
The same basic action model applies across all occupancies. No divisions.
Edit scenes and eta in server.js or task defaults in tasks.json to tune drills. Restart after edits.

Independent, unofficial practice aid only. No operational or certification use.
Review with a qualified instructor under your current local SOPs. Prompts draw
on Phoenix Regional Command Procedures M.P. 201.01 (01/18), initial radio
report, follow-up and transfer sections. This is not a verified Blue Card course.
https://www.phoenix.gov/firesite/Documents/20101.pdf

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
