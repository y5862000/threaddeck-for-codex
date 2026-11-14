<p align="center">
  <img src="assets/plugin.svg" width="112" alt="ThreadDeck logo">
</p>

<h1 align="center">ThreadDeck for Codex</h1>

> [!IMPORTANT]
> **Maintenance ended — November 14, 2026**
> This project is no longer maintained, and this repository is archived. No further bug fixes, compatibility updates, releases, issue triage, or pull request reviews are planned.
>
> Existing source code and releases remain available under the MIT license. You are welcome to fork the project and maintain your own version. Compatibility with future Codex, macOS, or Stream Deck versions is not guaranteed.
>
> Thank you to everyone who tried ThreadDeck, reported issues, and contributed. The documentation below describes the last maintained version.


<p align="center"><strong>An open-source physical dashboard for Codex on Stream Deck.</strong></p>

<p align="center">
  Monitor live Codex Desktop tasks, switch local or remote work, control Effort and Fast mode,<br>
  and hold a task key to dictate and submit a follow-up — all from one local-first macOS dashboard.
</p>

<p align="center">
  <a href="https://github.com/y5862000/threaddeck-for-codex/releases/latest"><img alt="Latest release" src="https://img.shields.io/github/v/release/y5862000/threaddeck-for-codex?include_prereleases&style=flat-square"></a>
  <a href="https://github.com/y5862000/threaddeck-for-codex/actions/workflows/ci.yml"><img alt="CI status" src="https://img.shields.io/github/actions/workflow/status/y5862000/threaddeck-for-codex/ci.yml?style=flat-square&label=build"></a>
  <a href="LICENSE"><img alt="MIT license" src="https://img.shields.io/badge/license-MIT-10A37F?style=flat-square"></a>
  <img alt="Archived" src="https://img.shields.io/badge/status-archived-808080?style=flat-square">
  <img alt="macOS 13 or later" src="https://img.shields.io/badge/macOS-13%2B-111111?style=flat-square">
  <img alt="Stream Deck" src="https://img.shields.io/badge/device-Stream%20Deck-111111?style=flat-square">
</p>

<p align="center"><strong>English (default)</strong> · <a href="docs/README.ko.md">Korean</a> · <a href="https://threaddeck.dev/">Website</a> · <a href="docs/INSTALL.md">Install</a> · <a href="docs/PROFILE.md">Neo profile</a> · <a href="#keys-with-hold-gestures">Gestures</a> · <a href="https://github.com/y5862000/threaddeck-for-codex/releases/latest">Download</a></p>

<p align="center"><strong>Try ThreadDeck before installing:</strong> <a href="https://threaddeck.dev/">open the interactive web demo →</a></p>

ThreadDeck turns a Stream Deck into a physical Codex task monitor and controller. It is inspired by the compact hardware-agent workflow explored by [Codex Micro](https://github.com/mpociot/codex-micro-stream-deck-emulator) and uses Codex's own Micro renderer events without requiring physical Micro hardware. Its independent eight-task monitor, renderer, and verified macOS adapter remain in place, so an unavailable native path falls back safely instead of disabling the deck. If you searched for a **Codex Stream Deck**, **Codex StreamDeck**, or a larger open-source Codex Micro-style controller, this is the project.

The overview and gesture demos are generated from the plugin's real SVG key renderer with sanitized example tasks. English is the default documentation and release language; the same plugin automatically switches its action names, button settings, and key UI to Korean or Russian when Stream Deck uses that language. No separate language build is required. See the [generated English/Russian key comparison](docs/media/russian-localization.png) for both themes.

![ThreadDeck workflow showing reasoning effort steps, Fast mode, task-key dictation, queue progress, and the coordinated completion pulse](docs/media/threaddeck-overview.gif)

> [!IMPORTANT]
> ThreadDeck is an independent integration that reads undocumented local Codex metadata and an undocumented local renderer API. A Codex update can temporarily break either path. It never writes to Codex database or session files.

## What it puts on your desk

- **Live task cards** — activity, title, pin, queue count, goal badge and goal-wide elapsed time, reasoning intensity, and fast/standard service cues.
- **Reliable switching** — open local tasks directly and activate the correct computer for an explicitly pinned remote task without moving or clicking the mouse pointer.
- **Hardware dictation** — hold a task key to speak and auto-submit a follow-up, or use the dedicated microphone to leave a draft for review.
- **Completion feedback** — after a fresh final-turn end is confirmed with no queued continuation, every visible ThreadDeck-owned key acknowledges the first completion frame. The matching task then keeps a slower green pulse until that exact task is successfully opened or viewed frontmost in Codex. Queue edits and dequeue-to-execution transitions never count as completion.
- **Workflow controls** — change the current model's reasoning effort, toggle Codex Fast mode, create a task or Side Chat, send, change pages, and optionally show a weekly quota ring.
- **Custom controls** — choose Current or Top 1–8 from **Codex task**, and New task, Side Chat, Send, Approve, or Decline from **Codex command**. The dedicated **Task actions** action exposes the same Approve/Decline behavior and target settings.
- **Micro-first reliability without restarts** — Effort, Fast, Side Chat, push-to-talk, Send, New Task, and the six native Micro task slots use Codex's own internal commands first. When no persistent renderer endpoint exists, ThreadDeck checks whether the running Codex build supports inspector activation before preparing an authenticated local command socket at startup. It closes an inspector it opened before the first key press. Disabled or unverifiable builds skip activation; Accessibility and shortcuts remain a verified fallback for the eight-task dashboard and unsupported builds.

## Install in 60 seconds

### Requirements

| Component | Supported |
|---|---|
| macOS | 13 or later |
| Stream Deck | 7.4 or later |
| Device | Stream Deck Neo |
| Mac architecture | Apple silicon and Intel |
| Codex | Codex Desktop installed as `com.openai.codex` |
| Optional quota key | CodexBar; currently requires macOS 14 or later |

### Install

1. Download `com.yechan.threaddeck.streamDeckPlugin` from [Releases](https://github.com/y5862000/threaddeck-for-codex/releases) and double-click it.
2. Select the installed **ThreadDeck for Codex** profile, allow **Stream Deck** in **System Settings → Privacy & Security → Accessibility**, then reopen Stream Deck.

   <img src="docs/media/macos-accessibility-stream-deck.png" alt="Elgato Stream Deck enabled in macOS Accessibility settings" width="420">

   On current macOS versions the switch is named **Elgato Stream Deck.app**. No Screen Recording, Input Monitoring, or Full Disk Access permission is required.

3. Confirm the four Codex shortcuts below so the verified fallback remains available, then test the microphone key. With no persistent Micro renderer endpoint, ThreadDeck prepares a private command socket only when the running build supports inspector activation. Otherwise it skips activation and retains the safe local/Accessibility fallback; no Codex restart or extra permission enables this build-time capability.

The package contains an editable ready-to-use profile, one universal Apple silicon/Intel helper, and English, Korean, and Russian localization. For screenshots of every setup step, updates, removal, and the read-only doctor command, see [Install ThreadDeck on another Mac](docs/INSTALL.md).

| Codex function | Legacy fallback shortcut | Used by |
|---|---:|---|
| Start dictation | `⌃⇧D` | Dedicated microphone and task-key hold |
| Open a new task in the current project | `⇧⌘O` | New task key when Current Task belongs to a project |
| Open a new standalone task | `⌥⌘O` | New task key when Current Task is outside projects |
| Open Side Chat | `⌥⌘S` | Side Chat key |

With the Micro bridge connected, these actions use Codex's native internal commands and the shortcuts are not sent. On the fallback path ThreadDeck sends an explicit Latin `D`, so dictation also starts while Korean or another non-Latin input source is active. On release it activates Codex's visible stop-dictation control because the current app shortcut does not act like a physical push-to-talk key.

## How to press each key

`Hold` and `push-to-talk` are deliberately different:

- A **task key** or a Codex command configured as **Send** waits for a threshold before arming its alternate action.
- The **microphone key** starts recording immediately and must stay pressed while you speak.
- Settings in the Property Inspector save immediately; there is no separate Save button.

| Key | Press behavior | Hold or release behavior |
|---|---|---|
| Codex task: Current | Opens the task selected in Codex's active window | Hold at least **0.55 s** to start dictation in that task; release to transcribe, auto-submit, and verify the draft cleared |
| Codex task: Top 1–8 | Starts opening the configured position in the sorted local, pinned-remote, and Side Chat list | Hold at least **0.55 s** to start dictation in that task; release to transcribe, auto-submit, and verify the draft cleared |
| Microphone | Starts dictation in the verified current composer and pauses supported audio-producing media apps | For a brand-new Side Chat, can use its verified right-side composer before a task UUID exists; keep held while speaking, then release to leave a draft **without submitting** and resume media |
| Codex command: Send | Verifies the current composer; release before 0.6 s to send Return | Waits for an in-progress task or Side Chat switch; at **0.6 s** the key turns blue, then release to send Command+Return |
| Codex command / Task actions: Approve or Decline | Captures the request for the configured target and shows Checking | Release sends one decision after the request is rechecked; a short tap is sufficient. Blue Sent reports dispatch, not completion of the underlying operation |
| Weekly quota | — | Release to refresh CodexBar immediately |
| Codex command: New task / Side Chat | — | New Task mirrors Current Task's scope: project tasks create inside that project, standalone tasks stay outside projects. Until Codex assigns an ID, Current Task points to a provisional `New task` composer. ThreadDeck uses native `NEW` when context-aware creation is available, with `⇧⌘O` / `⌥⌘O` fallbacks; Side Chat uses native `PARTY` or `⌥⌘S` and keeps the same protected provisional-composer behavior |
| Reasoning + Fast | Release before 0.6 s to move the next-run level (`LIGHT`–`ULTRA`); the track begins a smooth 320 ms transition immediately from the first tap | Rapid taps are folded into the last ping-pong position. After input settles, ThreadDeck sends one exact model/Effort choice through the mounted power controller when exposed; otherwise it opens `Advanced`, scans the live account/model list, and selects only the final requested level. It never replays every intermediate physical-knob step. Direct Codex changes are mirrored with the same animation. An exact Ultra warning selects only `Use Full access`, never `Continue`. At **0.6 s**, the key toggles next-run Fast mode immediately through Codex's native command. When Fast is verified, the level name remains exactly centered and its bolt sits immediately to the left so a pressing finger does not cover it |
| Page navigation | — | Choose Previous or Next in the Property Inspector, then release to move through the ThreadDeck pages. The current profile uses Previous on both pages |

The Dashboard's Codex task key is configured as Current and follows the task selected in Codex's active window, including a task you select directly in the app. The same action can instead be configured as Top 1–8 for another key. The read-only Micro snapshot is the first source for active task, next-run Effort, Fast state, theme, and six native slot identities; renderer keys such as `local:<UUID>` are normalized to the exact ThreadDeck task while the raw key is retained for native switching. The existing local state and Accessibility observer extend this to eight task cards, remote tasks, queues, goals, and Side Chats. Send, microphone, Effort, Fast, and Side Chat re-confirm that same current task immediately before acting. A newly opened New Task or Side Chat retains a navigation lease only until Codex exposes its real identity or the renderer reports that the user selected another task manually; an exact manual selection immediately wins. A transient or ambiguous read keeps the last verified identity instead of guessing.

Reasoning and speed have two deliberate timelines. A working task card keeps the exact Effort and Fast/standard setting captured when that turn started; changing the Codex composer or ThreadDeck's combined control does not rewrite an answer already in progress. The combined control instead shows the live setting for the **next run**, including a setting changed directly in Codex. Both tracks animate smoothly when their own trustworthy value changes: the control follows the next-run composer immediately, while a task header moves only when new turn metadata reaches that card. Codex's current queue stores the follow-up content and starts it later through the live composer, so a queued follow-up uses the setting present when it actually begins. Once dequeued, its new turn metadata becomes the task-card header. The amber `+N` remains a queue count rather than pretending every queued item has its own frozen setting.

## Approve and Decline

![Generated Approve and Decline keys in English, Korean and Russian, in light and dark themes, using a synthetic task title](docs/media/approval-actions.png)

Add **Task actions** to any key and choose Approve or Decline, or select the same commands in **Codex command**. Both use the same handler. Existing profiles and keyboard shortcuts are preserved.

- **Task selected on Stream Deck** (default): press a **Codex task** key first. Its title appears on Approve/Decline, and that exact task stays selected even if you switch tabs manually in Codex. A subsequent approval press uses the running desktop's local IPC and works without focusing Codex or sending a keystroke. Select the task again after restarting the plugin. Only local tasks are supported.
- **Current dialog (foreground)**: keep the intended task and permission card in front. ThreadDeck uses an already-ready Micro connection or activates the verified native approval control. For **Review findings**, review the findings and check the acknowledgment in Codex yourself; Approve can then activate **Continue chat**. Decline does not dismiss that safety review.

An empty, ambiguous, changed, or unsupported request is not acted on. A task-bound request never falls through to another visible dialog. Decisions are scoped to one request, with no session-wide permission grant, bulk approval, or replay after uncertain delivery. The task-key target is explicit; ThreadDeck does not automatically select the only waiting request across all tasks.

The local IPC and Micro interfaces are internal and versioned, so a Codex update can make them unavailable. The background IPC route has fixture and read-only live coverage; physical background approval/decline on Neo remains unverified. Blue **Sent** confirms that the desktop accepted dispatch or the native control was activated, not that the backend operation succeeded.

## Keys with hold gestures

### Task key: open or dictate and submit

![Task key hold-to-talk sequence: hold, speak, release, transcribe, submit, and verify](docs/media/task-hold-to-talk.gif)

Tap a task key to open it. Hold for at least **0.55 seconds** and wait for `Listening` before talking; a slow remote switch first shows `Switching` while the exact task and composer are verified. Releasing stops dictation; ThreadDeck waits for a stable transcript, activates Codex's visible Send control, and only shows `Sent` after the composer reset is confirmed. ThreadDeck discovers the GUI owner of active Core Audio output, activates only a semantic pause control it can verify, and falls back to the normal macOS media command when needed. The selected task card shows every stage. A task switch and composer activation use accessibility focus plus keyboard activation, so the pointer does not move.

### Dedicated microphone: dictate a draft, do not send it

![Dedicated microphone push-to-talk sequence ending with a draft ready in the composer](docs/media/voice-hold-to-dictate.gif)

The microphone starts recording as soon as it is pressed. Keep holding while you speak, then release. ThreadDeck stops dictation, resumes supported media only when it issued the pause, and leaves the transcript in the Codex composer for review. It **does not submit the message**. If a visible target task is known, that task card can mirror the recording state.

### Send key: Return or Command+Return

![Send key sequence showing Return on a tap and the blue Command-Return armed state after a long press](docs/media/send-long-press.gif)

Both Send actions fire on release. A tap sends Return. The elapsed-time threshold is **0.6 seconds**; the blue border confirms that the long action has been armed. For an unambiguous Command+Return, wait for blue and then release.

## Read a task card

| Example | Meaning |
|---|---|
| <img src="docs/media/working-task-key.png" width="104" alt="Working task key"> | The header shows the current phase. The pin precedes the title, the timer updates every second, and the track plus lightning cue preserve the Effort and Fast/standard setting of the **turn already running**. A target at the timer's left marks an unfinished goal; while it is present, the timer is the whole goal's accumulated time rather than only the latest turn. An amber `+N` is the observed queued-follow-up count. |
| <img src="docs/media/completed-task-key.png" width="104" alt="Completed task key"> | The check and frozen timer mean the latest observed turn completed. Completed cards hide the fast-service lightning cue so the check remains the single status signal. The final duration is never rewritten by a later resume observation. |
| <img src="docs/media/quota-key.png" width="104" alt="Weekly quota key"> | Optional remaining weekly capacity from CodexBar. The last good value appears immediately during page changes and survives a transient refresh failure. |
| <img src="docs/media/side-chat-key.png" width="104" alt="Side Chat key"> | A workflow action using the same light/dark visual system as task cards. |

Task status uses a small, consistent vocabulary: active blue/purple, current phase, pin, live or frozen time, amber queue count, completion check, error/stopped state, and the green completion pulse. An unviewed completion keeps breathing green across plugin restarts and clears only after the exact task is opened. Light appearance preserves the same hierarchy.

![ThreadDeck dashboard in light appearance](docs/media/neo-preview-light.png)

## Which tasks appear

ThreadDeck fills up to eight slots with user-facing tasks only:

1. pinned and recent **local** tasks;
2. **remote** tasks only when you explicitly pin them in Codex, apart from the current-task exception below;
3. temporary **Side Chats** while their Codex session remains open.

Unpinned remote history does not consume ordinary Top Task slots. The separate Current Task action is the single exception: when the task selected in Codex's active window is remote, that exact task may remain on the key without a pin. Internal helper and review tasks are excluded by structural provenance before titles reach the renderer. Archived persistent task IDs cannot re-enter through prompt history as fake Side Chats.

To put a remote task on the deck, open its computer in Codex once so its summary is cached, then pin only the task you want. Pressing the key prefers the exact task UUID exposed by Codex, then activates the verified sidebar or single unified-search result from the keyboard, which switches both the computer and task. Known duplicate titles require strict UUID identity; if Codex does not expose enough identity, ThreadDeck reports a duplicate instead of guessing.

<details>
<summary><strong>How remote status, timing, and reasoning stay conservative</strong></summary>

Remote summary timestamps are used for ordering, never as invented completion times. ThreadDeck reconstructs a turn start from its UUIDv7 ID and freezes duration only at an explicit terminal marker or a confirmed live active-to-not-loaded transition. Goal time follows Codex's own accumulated counter: only `active` advances, while paused, blocked, limited, completed, stopped, error, and confirmed remote-idle states freeze at one fixed value. A newly active continuation releases a provisional between-turn cutoff. Focused remote goal detection exact-matches only Codex's fixed status labels plus its compact duration or token-progress field, never the goal objective or conversation text. The last observed remote state and time are kept locally for up to seven days so a plugin restart does not erase the badge; a remote goal that has never been focused cannot be inferred from Codex's summary metadata. When a token-budget row does not expose elapsed time, the badge remains and the timer shows `--:--` instead of inventing a value or advancing after a block. If no trustworthy end exists after a cold start, it shows an unknown duration. Intermediate reasoning summaries are reduced to privacy-safe phases such as Planning, Analyzing, Implementing, Verifying, Running, and Summarizing without rendering or storing the source summary text. Reasoning intensity and Fast/standard speed are accepted only from explicit metadata tied to the exact remote task or an exact focused-task composer match. The live observation is cached only for that exact turn, so it cannot bleed into another task or a later turn; ambiguous summary `mode` fields are deliberately ignored. The task-card lightning cue and Fast mode action therefore agree when a trustworthy value exists and remain unknown instead of guessing otherwise. State refresh after a task switch never opens the model picker. Codex renders the closed picker's bolt as a separate SVG hidden from Accessibility text, so ThreadDeck reads reasoning from the closed button while preserving speed from exact task metadata or the last verified value. The model menu opens only for an explicit Fast mode or reasoning-effort key press.

</details>

## Included profile

<p align="center"><img src="docs/media/neo-preview.png" width="680" alt="Recommended ThreadDeck for Codex profile on Stream Deck Neo"></p>

The bundled recommended Stream Deck Neo profile has two Codex-only pages and can be rearranged in Stream Deck. Release builds also export a standalone recovery or manual-import copy; see the [visual layout and import guidance](docs/PROFILE.md).

1. **Dashboard** — quota and three configured Codex command keys on the top row; a Current-configured Codex task, combined reasoning/Fast, microphone, and back navigation on the bottom row.
2. **Tasks** — seven copies of the same Codex task action configured as Top 1–7, plus back navigation. Add another copy and choose Top 8 in its Property Inspector for a custom layout.

## Optional weekly quota ring

Every feature except the quota key works without CodexBar.

```sh
brew install --cask codexbar
codexbar usage --format json
```

Open [CodexBar](https://github.com/steipete/CodexBar) once, enable Codex in its provider settings, and confirm the command returns JSON. Common Homebrew paths are detected automatically; set `CODEXBAR_PATH` only for a custom install. ThreadDeck prefetches and caches the last successful value while any of its pages is visible.

## Local-first and privacy boundaries

ThreadDeck has no account, telemetry, analytics, update server, or cloud backend. It does not contact a remote Mac directly; remote cards come from metadata already cached locally by Codex Desktop.

| Source | Access | Purpose |
|---|---|---|
| `~/.codex`, `config.toml`, `models_cache.json`, and Codex Desktop logs | Read-only | User task titles, pins, cached remote summaries, lifecycle, goal status and accumulated time, activity, timing, service metadata, temporary Side Chat lifecycle, and the globally visible/model-supported Effort catalog |
| `~/Library/Application Support/ThreadDeck/remote-goals-v1.json` | Local read/write | Last observed remote goal status and numeric time for at most seven days; no objective, title, or conversation text |
| `~/Library/Application Support/ThreadDeck/unread-completions-v1.json` | Local read/write | Task UUID and numeric completion/notice timestamps for unviewed completion cues; no title or conversation text |
| `~/Library/Application Support/ThreadDeck/media-pause-lease-v1.plist` | Temporary local read/write | Bundle identifiers of media apps paused by the current voice hold; expires after ten minutes and contains no title, URL, PID, or media text |
| `~/Library/Application Support/ThreadDeck/bin/keybridge-<sha256>` | Local executable cache | Content-addressed copy of the packaged native helper, used so Marketplace DRM can keep the distributed plugin immutable; contains executable code only and no user data |
| Codex renderer bridge on loopback | Local read/control | Reuses a persistent process-owned endpoint when available. Otherwise it verifies the loaded Electron framework's inspector fuse and rechecks the Codex process identity before signaling. Unsupported or unverifiable builds skip activation. On supported builds it opens the loopback inspector, verifies the listener owner, prepares an authenticated mode-`0600` Unix-domain command socket, and closes its inspector before the first key press. Commands reuse that socket; passive polling never does |
| `codex-micro-bootstrap-v1.json` and `codex-micro-bridge.json` | Local read/write | Process generation, loopback port, health, cooldown, and numeric timestamps only; no title, prompt, transcript, or credential |
| CodexBar CLI | Optional child process | Weekly remaining quota only; CodexBar has its own provider behavior |
| Stream Deck plugin socket | Localhost | Receive key events and send rendered key images |
| macOS Accessibility and Core Audio | Local system APIs | Keyboard/media actions, focused-composer checks, fixed goal status/time labels, queue counts, remote selection, and push-to-talk audio handling |

ThreadDeck never writes to Codex database or session files, but a physical key press can intentionally open Codex UI or submit the message you dictated. Remote titles are passed to the native helper through stdin rather than command-line arguments. Queued message text and arbitrary accessibility text are never returned, logged, or stored. Anyone who can see the physical device can see the task titles displayed on it; review [Security and privacy](.github/SECURITY.md) before sharing logs or screenshots.

## Quick troubleshooting

| Symptom | First check |
|---|---|
| No key actions work | Follow the key warning: `Allow access` means Accessibility, `Input access` means event posting, `Check Codex` means confirmed Codex-operation failures, and `Check media` means active playback could not be safely controlled. ThreadDeck rechecks permissions every 30 seconds and clears operation warnings after a verified recovery. |
| A native control cannot connect | ThreadDeck reuses an existing process-owned endpoint or prepares its local command socket only after verifying inspector compatibility. Disabled or unverifiable builds, or a port owned by another process, use the verified fallback where replay is safe. This does not require enabling another macOS permission. See [Micro connection troubleshooting](docs/TROUBLESHOOTING.md#a-micro-native-control-does-not-respond). |
| Music or browser audio keeps playing during dictation | Update to the latest build. ThreadDeck now resolves any active Core Audio process to its GUI owner and uses verified semantic controls; Apple Music plus Chrome and Safari YouTube were physically tested. |
| Korean input source blocks dictation | Confirm Codex Start dictation is `⌃⇧D`; ThreadDeck sends a Latin `D` independently of the active layout |
| Microphone release does not send | This is expected for the dedicated microphone; it leaves a draft. Use a task-key hold for auto-submit or press Send afterward |
| Task-key hold does not record | Hold past 0.55 s until the speaking state appears; keep Codex available, grant microphone permission, and check `⌃⇧D` |
| Send hold takes the short path | Keep holding until the key turns blue before releasing |
| Remote task is missing | Open that computer once in Codex, then explicitly pin the task |
| Remote task reports a duplicate | Give the tasks distinct titles or leave only one pinned |
| `State unavailable` appears | Update to the latest release and keep Codex open while ThreadDeck retries with the last good list; if it persists, restart Stream Deck and report the two app versions |
| Weekly quota is unavailable | Run `codexbar usage --format json` and enable Codex in CodexBar |

See the full [Troubleshooting guide](docs/TROUBLESHOOTING.md) if the first check does not solve it.

## Build and reproduce the media

Requires Node.js 20+, pnpm, Xcode Command Line Tools, and Stream Deck.

```sh
pnpm install --frozen-lockfile
pnpm run build
pnpm run audit
pnpm run check
pnpm run pack
```

The universal native helper is built for Apple silicon and Intel. The release artifact is written to `release/`. Documentation images and all five GIFs are reproducible from the checked-in renderer and documentation pipeline:

```sh
pnpm run render-docs
pnpm run render-animation
```

The GIF pipeline uses Node.js and the development-only Sharp dependency for SVG rasterization, then the repository's Swift/ImageIO helper for encoding. Sharp is not bundled in the runtime plugin, and no copied product UI is included.

## Current limits

- The bundled profile and physical QA target macOS and Stream Deck Neo; English, Korean, and Russian are selected automatically from Stream Deck. Actions placed manually on another model use its official device type and key geometry for an independent conservative frame budget, but those layouts are not yet published as supported profiles.
- Task and Side Chat detection depend on private Codex file and log formats and can lag behind a Codex release.
- Native controls depend on an undocumented Codex Micro renderer API. The bridge is bound only to a random loopback port, and ThreadDeck falls back only when it can prove no Micro action was delivered.
- Codex exposes six native Micro task slots; ThreadDeck keeps its separate eight-card monitor and uses the legacy verified switch path for the remaining two or for tasks not assigned to a Micro slot.
- Queue counts are observed from the currently open task; Korean and English accessibility labels are recognized.
- Shortcut actions currently assume the Codex bindings listed above.
- Active media is discovered from Core Audio rather than an app allowlist. ThreadDeck uses a verified semantic pause/play control when available, falls back to the normal macOS media command conservatively, and resumes only apps it paused after the final voice key is released. A browser session can still represent more than one tab.
- Configurable shortcuts and ready-made profiles for additional Stream Deck models are planned for future releases.

## Project documents

- [Troubleshooting](docs/TROUBLESHOOTING.md) · [Korean](docs/TROUBLESHOOTING.ko.md)
- [Install on another Mac](docs/INSTALL.md) · [Korean](docs/INSTALL.ko.md)
- [Security and privacy](.github/SECURITY.md) · [Korean](docs/SECURITY.ko.md)
- [Architecture](docs/ARCHITECTURE.md) · [Korean](docs/ARCHITECTURE.ko.md)
- [Platform porting](docs/PORTING.md) · [Korean](docs/PORTING.ko.md)
- [Open-source inventory](docs/OPEN_SOURCE.md) · [Korean](docs/OPEN_SOURCE.ko.md)
- [Brand guide](docs/BRAND.md) · [Korean](docs/BRAND.ko.md)
- [Related projects](docs/ALTERNATIVES.md) · [Korean](docs/ALTERNATIVES.ko.md)
- [Contributing](.github/CONTRIBUTING.md) · [Korean](docs/CONTRIBUTING.ko.md)
- [Support](.github/SUPPORT.md) · [Korean](docs/SUPPORT.ko.md)
- [Recommended Neo profile](docs/PROFILE.md) · [Korean](docs/PROFILE.ko.md)
- [Changelog](CHANGELOG.md) · [Korean](docs/CHANGELOG.ko.md)

## License and trademarks

ThreadDeck is MIT-licensed, independent, and unofficial. It is not affiliated with, endorsed by, or sponsored by OpenAI or Elgato. See [NOTICE.md](NOTICE.md) for trademark and asset notices.

Contact: [y5862000@gmail.com](mailto:y5862000@gmail.com)
