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

Install Node.js 22 or 24 LTS. In the source folder run `npm ci`, then `npm start`. Prepackaged offline builds include dependencies. See [local setup](README.txt) for Wi-Fi, self-signed certificate warnings and troubleshooting. Use a trusted private network. LAN mode permits anyone on the network to connect.

## Instructor workflow

- Use **Physical radios** for no browser mic, or choose **Browser push-to-talk** and enable audio on each participating device. Switching back releases active microphones.
- Leave the instructor unseated to observe or select a crew. Start dispatch. Engine 1 establishes command after its initial radio report.
- Select the unit, task, destination and objective. A pending order appears alongside the crew's current position. The crew confirms its read-back and starts the assigned action. The marker moves at action start. An unacknowledged action uses the task default.
- Crews can confirm location. The instructor can correct an arrived unit with **Place unit**. These are simulated positions, not GPS. Floor sketches are illustrative. Each building has one shared primary search, not per-room clearance. Instructor-only details include unreported findings, hidden victims and exercise timers.
- **Add a timed task** offers session-only additions. For permanent changes edit [tasks.json](tasks.json) and restart. Each array lists seconds, default location and optional completion location. Use an exterior label from [plan.js](plan.js), or current, fire or search. Custom tasks track time and status without changing outcomes. Keep built-in task names for scripted events.
- Choose **End & review** and **Save log** before resetting. Voice is relayed without recording. Radio reports are self-confirmed.

## Scope

Independent practice, unaffiliated with Blue Card. Review with department instructors. No operational use. Timing and consequences are fictional. The task menu is a starter set, not a complete standard. [Phoenix Regional Command Procedures, M.P. 201.01](https://www.phoenix.gov/firesite/Documents/20101.pdf) informed the radio prompts, transfer sequence and crew management terminology, especially pp. 21–22. See [instructor notes with spoilers](README.txt). Run `npm test` for scenario and board checks.
