# Architecture

> [Korean architecture guide](ARCHITECTURE.ko.md)

```text
Codex local state (~/.codex) ───────────────┐
Codex renderer (random 127.0.0.1 CDP) ──────┼─ src/plugin.js ── localhost WebSocket ── Stream Deck
Codex Accessibility metadata ───────────────┤          │
Codex App Server (weekly usage) ──────────────┤          ├─ control-plane.js
CodexBar CLI (optional fallback) ───────────┘          │
                                                       ├─ micro-cdp.js (preferred)
                                                       ├─ src/*.js domain modules
                                                       └─ keybridge (legacy + macOS audio/AX)
```

ThreadDeck keeps its runtime dependency-free. A Node.js process composes small CommonJS domain modules, visual rendering, Stream Deck events, and an optional Codex Micro renderer adapter; one universal native helper retains the macOS input, audio, Accessibility, and compatibility operations Node cannot provide reliably.

The control plane is Micro-first but not Micro-only. It may fall back to the legacy adapter only after a definite pre-dispatch `unavailable` result. A timeout, disconnect, or verification failure after possible delivery is ambiguous and is never replayed through Accessibility, preventing double Fast toggles, duplicate submissions, or two task switches.

## Runtime components

### Node.js plugin

`src/plugin.js` is the composition and runtime entry point. It owns external I/O, caches, timers, SVG rendering, the Stream Deck WebSocket, and calls to the native helper. The build copies every top-level `src/*.js` module byte-for-byte to the matching `com.yechan.threaddeck.sdPlugin/bin/*.js` path. The manifest starts `bin/plugin.js`, which loads its sibling CommonJS modules.

It:

- connects to Stream Deck through the localhost plugin WebSocket;
- merges pinned and recent local SQLite tasks with only explicitly pinned cached remote summaries from Codex JSON state, deduplicating by conversation ID;
- normalizes working, completed, queued, error, and idle states;
- reconstructs remote starts from UUIDv7 turn IDs and freezes ends only from explicit lifecycle markers or confirmed live runtime transitions, never summary recency timestamps;
- normalizes remote reasoning-summary verbs into conservative intermediate phases in a separate turn-scoped, monotonic activity cache without exposing the source text;
- tracks the active Desktop session so closed temporary Side Chats do not reappear as ordinary tasks;
- renders every ThreadDeck-owned 144 × 144 key as SVG;
- animates active reasoning cues, queue-advance acknowledgements, and completion pulses;
- reads the seven-day quota window through the local Codex App Server and falls back to CodexBar when needed;
- delegates keyboard, media, and push-to-talk operations to `keybridge`;
- serializes push-to-talk media transitions behind an owner lease, so overlapping voice holds share one pause and only the final owner can resume playback;
- lets a held task key open that task, dictate a follow-up, detect transcription completion using text fingerprints, and submit it on release;
- gives each recording attempt a monotonically increasing session token, makes a new hold on any task key supersede the previous global composer session, and requires asynchronous transcription and submission callbacks to match that token before they can update the current session;
- routes remote opens through a target-scoped single flight: repeated presses for one task coalesce, a newer different target cancels stale work, accessible controls prefer exact UUID identity, unified search opens at most once, and a lightweight focused-header probe verifies that Codex activated the right task and host.
- routes user controls through `control-plane.js`, using Codex Micro first and the existing native adapter only when no Micro event could have been delivered;
- preserves the separate eight-task monitor while mapping exact identities found in Codex's six native Micro slots to direct `AG00`–`AG05` switching.

No Codex file is opened for writing.

### JavaScript module boundaries

The I/O-free modules under `src/` keep private Codex formats and deterministic policies out of the runtime coordinator:

| Module | Responsibility |
|---|---|
| `config.js` | Action UUIDs, timing constants, action maps, and stable fallback view state |
| `i18n.js` | English/Korean runtime copy, stable activity codes, and legacy-label migration |
| `runtime-info.js` | Stream Deck registration parsing, language selection, and platform capability boundary |
| `control-plane.js` | Micro-first command routing, read-only health caching, and no-replay fallback semantics |
| `micro-cdp.js` | Persistent renderer discovery, privacy-bounded read-only snapshots, native Micro commands, PTT, exact power selection, and six-slot switching |
| `micro-main-inspector.js` | Exact-PID bootstrap evaluation through a short-lived loopback Node inspector |
| `micro-prepared-bridge.js` | Startup-prepared, authenticated Unix-domain command transport into the existing Codex renderer |
| `micro-bootstrap.js` | Codex process discovery, non-invasive loopback health observation, and local bridge state |
| `reasoning-options.js` | Read-only Codex desktop configuration/model-cache parsing and the globally visible Effort catalog |
| `text.js` | Title normalization, NFC/NFD fingerprints, ambient-title filtering, and grapheme-aware layout helpers |
| `time.js` | UUIDv7 timestamps, recency normalization, duration formatting, and timing labels |
| `text-input.js` | Composer text-state parsing, comparison, and draft-reset detection |
| `queue-state.js` | Parsing accessibility fingerprints for localized queued-message controls and deriving queue counts |
| `thread-selection.js` | Local-first deduplication, explicit pinned-remote inclusion, recency ordering, and slot limits |
| `thread-privacy.js` | Structural subagent provenance checks and exact legacy injected-title fallbacks shared by every task source |
| `codex-state.js` | Parsing one Codex global-state snapshot into pinned IDs, prompt history, and normalized remote summary rows |
| `local-lifecycle.js` | Classifying local rollout activity and reducing JSONL events into lifecycle state |
| `remote-state.js` | Reducing remote lifecycle, activity, reasoning-effort, and runtime observations into display state |
| `log-lines.js` | UTF-8-safe append-only log framing, bounded partial-line carry, and file-rotation cursor validation |

### Native helper

`native/keybridge.m` is compiled by `scripts/build-bridge.sh` for `arm64` and `x86_64`, then joined into one universal executable.

It:

- emits Codex shortcuts and Return;
- holds and releases push-to-talk modifiers across Stream Deck key-down/key-up events;
- attaches an explicit Latin `D` to push-to-talk events while retaining the physical key code, making the shortcut independent of the active keyboard input source;
- sends media-key events only as a guarded fallback for dictation pause/resume;
- resolves each active Core Audio process to its GUI owner without an app allowlist and verifies semantic pause/play controls;
- pauses those controls directly, uses the normal macOS media command only as a fallback, and records only bundle identifiers in a ten-minute local lease so release resumes the exact apps without retaining PIDs or media text;
- traverses the visible Codex accessibility tree once for the target UUID and normalized title fingerprints, activates only identity-safe pressable results, rejects title-only ambiguity in strict mode, verifies both the safety-critical frontmost task and the passive current task from the active Codex window header, and counts localized queue-action buttons without returning message text.

The helper uses macOS system frameworks only. Stream Deck needs Accessibility permission for synthesized input. Micro-native Effort, Fast, Side Chat, normal Send, New Task, PTT, and six-slot switching do not require synthesized shortcuts once the renderer bridge is connected; the helper remains authoritative for media handling, composer verification, queues, remote/non-slot navigation, long Send, and compatibility fallback.

### Codex Micro renderer adapter

`src/micro-cdp.js` accepts only a debugger endpoint bound to loopback, validates the endpoint and main `app://` renderer target, then communicates over its CDP WebSocket. When that persistent route exists, its periodic snapshot is mutation-free and returns only the active task identity, next-run Effort, Fast state, theme, six privacy-bounded slot rows, and capability booleans. It does not return prompt, response, queued-message, or transcript text.

Mutating Micro activation is lazy: only the first physical control that needs HID/PTT installs an in-memory renderer feature-gate override and announces a connected Micro device. Official keycap commands drive Fast, Side Chat, Send, and New Task; host PTT events drive microphone input; Effort requests one exact mounted power-controller selection rather than replaying a compact physical encoder; and `AG00`–`AG05` drive exact native slots. The override exists only in that renderer process.

After an `AG00`–`AG05` delivery, ThreadDeck verifies the canonical destination UUID from either the active composer identity or the exact Micro slot marked `selected`. The selected-slot signal is authoritative when the composer DOM is one frame behind; a bounded retry window still rejects an unconfirmed delivery. Only that verified result updates Current Task and acknowledges a persisted unread completion.

`src/micro-bootstrap.js` observes the running Codex generation and reuses a healthy persistent loopback bridge when one is already available. It validates the explicit launch port first, then rechecks only loopback listeners owned by that exact Codex PID so an endpoint can recover even when its port is absent from the command line. It never sends a termination signal, launches Codex, or scans arbitrary ports. Only process-generation, persistent port, health, and timestamp data are stored under `~/Library/Application Support/ThreadDeck`.

When an ordinary Codex launch has no persistent renderer endpoint, plugin startup prepares the command-only route before the first physical input. `src/micro-main-inspector.js` resolves the exact Codex main PID, refuses port 9229 if another PID owns it, sends `SIGUSR1` to that Codex process, and accepts only the resulting loopback Node target. It then installs the `src/micro-prepared-bridge.js` server in Codex main-process memory and closes an inspector opened by ThreadDeck after the short bootstrap window. The server exposes only newline-framed, size-bounded renderer evaluations over a randomized Unix-domain socket with mode `0600` and a 256-bit token retained only in the two process memories. Button commands reuse that already-open socket and are serialized inside Codex; they do not reopen the inspector. The socket is replaced after a Codex process-generation change and removed when either endpoint closes cleanly. This route never foregrounds or restarts Codex and is never used by the periodic read-only observer. If preparation fails before delivery, only a safe legacy operation may run; an ambiguous post-delivery result remains fail-closed.

### Neo profile

The editable profile source lives under `profiles/source/unpacked`. `scripts/build-profile.sh` creates the `.streamDeckProfile` archive referenced by the plugin manifest. Hardware UUIDs are removed before publication so importing the profile does not bind it to the author's device.

ThreadDeck owns the configurable page-navigation action used by its two-page profile. It uses Stream Deck's official `switchToProfile` command with a page index, so navigation remains native while the key participates in plugin-rendered completion overlays. Previous or Next is selected in the Property Inspector; settings-free legacy instances still default to Previous. The action remains available in the Stream Deck action list because, unlike Elgato's generic navigation actions, its key artwork follows ThreadDeck's light and dark appearance.

The Dashboard keeps a Current-configured Codex task at keypad position `0,1` and the combined Effort/Fast control at `1,1`. Three copies of the grouped Codex command action are configured as New Task, Side Chat, and Send. The second page reuses the grouped Codex task action for Top 1–7. Both grouped actions persist their selection through an autosaving Property Inspector.

### Language and platform boundary

Stream Deck passes `application.language` and `application.platform` in its registration payload. ThreadDeck normalizes language once at startup, defaults unsupported languages to English, and renders stable domain activity codes through `src/i18n.js`. The same package also carries `en.json` and `ko.json` for action-list localization, so English and Korean never require separate plugin binaries.

The manifest deliberately declares only macOS today. `src/runtime-info.js` exposes the platform capability boundary, while all native input, Accessibility, audio, and active-app behavior remains behind `keybridge`. A future Windows port should implement that verified command contract as a platform adapter rather than scatter platform checks throughout the renderer and lifecycle reducers. See [Platform porting](PORTING.md).

## Data refresh and rendering

- Task metadata refreshes every 3 seconds while any ThreadDeck-owned action is visible.
- SQLite rows, remote summaries, and Side Chats pass through one privacy boundary before selection. Subagent provenance is rejected structurally before any sidebar title override; exact guardian and ambient prompt signatures remain a fallback for older metadata. A separate persistent-ID read prevents a hidden subagent from being reclassified through prompt history as a Side Chat.
- Each task refresh creates one read of the Codex global-state file and shares that same promise with the pinned-ID, remote-summary, and Side Chat prompt-history parsers. All three therefore observe the same file generation; if that read fails, each consumer applies its existing safe fallback instead of mixing fields from separate reads. Side Chat discovery supplements prompt history with an incremental reduction of successful desktop-log `thread/fork` → `thread/inject_items` pairs, preserving the exact parent and every distinct ephemeral UUID even when prompt history omits a sibling. An exact `thread/unsubscribe` closes only its matching UUID. The discovery state and byte cursors reset at the app-server session boundary, while a transient state-file rewrite retains the last verified rows.
- Pinned local tasks and explicitly pinned remote summaries are placed first; only local tasks and Side Chats fill the remaining recent slots. A local record wins if the same conversation ID appears in both sources.
- While the Dashboard is visible, a lightweight 750 ms observer combines a read-only Micro identity only when a persistent endpoint exists with the existing local and Accessibility window probes. The command-only inspector is never opened by this timer. A manual in-app switch still reaches Current Task and every dependent control in under a second. Send, microphone, Effort, Fast, and Side Chat re-confirm the same identity before acting. Before a new Side Chat UUID exists, the existing provisional lease may focus only a geometrically verified right-side composer; it is replaced by the real UUID on discovery. Queue controls remain associated with their enclosing task pane so main-task and Side Chat counts decrement independently.
- At plugin startup and after a Codex App Server or renderer generation change, ThreadDeck reads `config.toml` and `models_cache.json` to prime the visible Effort catalog, then reconciles it with a trustworthy composer value. Every tap starts a 320 ms eased track transition and rapid input keeps repainting without waiting for Codex. After the input settles, ThreadDeck sends one exact model/Effort selection through the mounted power controller when that target is exposed; otherwise it opens `Advanced`, rescans the live account/model options, and selects only the final requested level. The exact Ultra warning handler and composer-focus restoration remain scoped to that final selection. Direction reverses at either endpoint. A 600 ms hold fires Fast immediately through the native command and cannot dispatch again on release.
- Remote Desktop logs are tailed with a per-file byte offset and bounded raw-byte carry. Only complete UTF-8 lines are reduced, so a long reasoning-summary line or a multibyte character split across two polls is completed on the next poll. File identity and a boundary fingerprint detect rotation, truncation, and rapid same-path replacement before the cursor is reused.
- Active task timers and animation frames render at device-appropriate intervals. `src/device-frame-policy.js` maps the official Stream Deck device type plus reported rows/columns to a per-key and aggregate budget; the measured Neo lane uses 30 fps per animated key with a 90 fps aggregate ceiling, while unmeasured hardware starts at the public conservative cadence. `src/image-delivery.js` keeps an independent aggregate clock per device, coalesces each context to its newest frame, backs a lane off when the shared plugin socket accumulates data, and returns toward its model ceiling only after a quiet recovery window.
- Weekly usage refreshes every 60 seconds while a ThreadDeck-owned action is visible, keeping the quota value warm before its page appears.
- macOS appearance is checked every 2 seconds and swaps the renderer between the existing dark and light palettes.
- Completion is detected by comparing end timestamps with an overlapping observation window and a startup grace period; queue observations fence stale handoffs but never create completion evidence by themselves. The first global frame is fanned out to every visible ThreadDeck-owned key before later frames are split into device-safe groups. The matching task key receives the longer initial pulse, then a lower-bandwidth breathing cue that persists locally until successful navigation or an exact frontmost Codex-task match acknowledges it.

The plugin caches the last image for each context and avoids sending unchanged frames. Device connect/change/disconnect events update or reset only the affected delivery lane, so two attached Stream Decks do not consume one shared frame budget.

## Build and verification boundaries

`scripts/build.sh` mirrors every top-level JavaScript source module into the plugin's `bin/` directory without transforming it and removes stale bundled JavaScript modules. `scripts/verify.sh` syntax-checks both copies and compares each pair byte-for-byte.

`pnpm run test` runs the I/O-free module contracts under `test/` with Node's built-in `node:test` runner. The runtime entry point retains small inline contract modes for behavior that depends on its coordinated context and caches: completion fan-out, refresh resilience, usage caching, voice submission, fast-mode rendering, remote-switch single-flight/search limits, stale-hold guards, and serialized media ownership. The full `pnpm run check` path runs both groups along with native-helper, manifest, documentation, and release checks.

## Documentation renderer

`scripts/render-docs.mjs` runs the same key-rendering functions in sanitized demo mode. It exports dark and light 4 × 2 feature overviews and exact individual-key PNGs. `scripts/render-animation.mjs` renders a deterministic 72-frame overview that steps the reasoning track, arms and enables Fast mode, dictates into a task, advances its queue, and fans out completion feedback; it also renders focused task hold-to-talk, dedicated-microphone, Send long-press, and app-launcher guide sequences. The shared `scripts/rasterize.mjs` helper uses the development-only Sharp dependency to rasterize SVGs deterministically; the repository-owned Swift/ImageIO helper encodes GIFs. ThreadDeck key states remain production renderer output with bilingual timelines around them. The Elgato-owned app-launcher behavior is represented by an explicitly neutral guide key rather than copied native artwork. Neither Sharp nor the documentation encoder is included in the runtime plugin.

## Stability boundary

The Stream Deck plugin protocol and profile manifest are public APIs. Codex files under `~/.codex` are not. Parsers therefore:

- accept missing or renamed optional fields;
- prefer stable IDs over titles;
- keep all access read-only;
- show a safe fallback instead of mutating state;
- isolate the private format boundary inside the task-reading functions.

Codex App Server now has an experimental per-thread Effort update method, but Codex Desktop owns a private stdio child process with no supported external attachment transport. A separately started server can update its own resumed thread state but cannot synchronize the task already loaded in Desktop. ThreadDeck therefore does not run a shadow server or write Codex session files. The current renderer bridge is explicitly an undocumented compatibility layer: capability discovery, one-shot fallback, and the stable `control-plane.js` interface allow a future supported transport—or a Windows adapter—to replace it without changing the Stream Deck renderer or task reducers.
