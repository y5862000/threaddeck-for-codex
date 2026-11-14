# Changelog

> [Korean changelog](docs/CHANGELOG.ko.md)

## Unreleased

- Find the bundled Codex CLI in the new `codex-cli/bin/codex` layout after Desktop updates, preserving legacy and per-user app paths. Weekly quota no longer falls through to a Homebrew CLI that requires Node.js in Stream Deck's `PATH` when the current bundled CLI is available.
- Read the weekly quota from Codex's local App Server, including accounts where the seven-day window is the only returned window. Keep CodexBar as an optional fallback and preserve the last successful value during transient failures.
- Keep fixture verification offline: mock New Task state reads and permission checks, skip native startup/cleanup in contract modes, and fail verification before any external command, connection, process signal, or file write.
- Guard inspector bootstrap against Codex builds that disable `SIGUSR1` activation. ThreadDeck checks the loaded Electron framework's inspector fuse and rechecks the process identity before signaling; disabled or unverifiable builds use the existing safe fallback without sending the signal. Existing process-owned inspector connections remain usable.
- Treat failed local turns as errors instead of successful completions. Task keys show review-required safety pauses as yellow **Need input** and other errors in red, preserve the final elapsed time, and do not return to Thinking while a child process is still running.
- Add Russian action names, button settings, task/activity labels, dictation feedback, and permission messages, selected automatically from Stream Deck's language. The Property Inspector now uses the host language when provided and retains English fallback for unsupported languages.
- Size Cyrillic captions as proportional text so Russian words fit Neo keys without premature truncation.

- Tightened the goal-only timing capsule so the unfinished-goal marker and elapsed time read as one centered group, while preserving the existing compact goal-and-queue layout.

## 0.5.15 — 2026-07-27

- Keep relative page navigation on ThreadDeck's own dynamically rendered action, preserving the matching light/dark key artwork, while the actual move still uses Stream Deck's official profile-switch command. Installed custom profiles now resolve their declared current page even when Stream Deck's runtime action context differs from the ActionID saved in `ProfilesV3`, so Previous works from page 3 and every later page without falling back to a two-page guess.

## 0.5.14 — 2026-07-27

- Confirm task-key dictation submissions from the target task model instead of treating a cleared composer as proof of delivery. A new request, queue entry, or turn now produces **Sent**; an already-cleared composer suppresses a duplicate retry without creating a false success or **Try again** result.
- Resolve relative page navigation from the exact action instance in the installed Stream Deck profile. Previous and Next now use the profile's real page order and wrap correctly across arbitrary custom page counts, including the third page and beyond, while retaining the conservative two-page fallback when profile state is temporarily unavailable.

## 0.5.13 — 2026-07-27

- Restored page navigation to the Stream Deck action list as one configurable **Page navigation** control. Its Property Inspector selects Previous or Next, while existing settings-free instances remain Previous. Custom profiles can therefore use ThreadDeck's light/dark artwork and completion feedback instead of Elgato's fixed generic navigation key.

## 0.5.12 — 2026-07-27

- Added a restart-free, preconnected Micro command path for an ordinary Codex launch. ThreadDeck reuses an existing process-owned renderer endpoint when present; otherwise plugin startup briefly opens Node's loopback inspector on the exact Codex main PID, verifies listener ownership, installs an authenticated mode-`0600` Unix-domain command socket in Codex process memory, and closes the inspector before the first key press. Later buttons reuse that socket with no button-time attach. This path never terminates, relaunches, activates, or continuously polls Codex, and safely falls back if port 9229 belongs to another process.
- Removed physical Micro encoder replay from the Effort button. ThreadDeck now sends one exact model/Effort selection through Codex's mounted power controller when available, otherwise selects the final exposed Advanced option once. Compact sliders and account-specific Max/Ultra visibility can no longer make intermediate knob positions diverge from the level already painted on the key.

## 0.5.11 — 2026-07-26

- Replaced the blocking **Restart Codex** Micro-bridge state with live recovery. ThreadDeck now discovers only loopback listeners owned by the exact Codex process, retries a verified bridge through short renderer reloads, immediately pins controls to the verified Accessibility adapter when no bridge exists, and promotes Micro automatically if it later becomes available. Codex is neither restarted nor brought forward for this recovery.
- Overwrites Stream Deck's persisted Effort image after control-plane recovery even when the logical warning is already clear, so a retired **Restart Codex** overlay cannot survive a plugin reload until the user changes pages.

## 0.5.10 — 2026-07-25

- Simplified the Codex task picker guidance to “Choose a Codex task for this key.”

## 0.5.9 — 2026-07-25

- Fixed the grouped action Property Inspector rendering as an empty panel in Stream Deck 7.5. Its host callback is now declared in the global script scope expected by Stream Deck, object-form action metadata is accepted, and a visible loading fallback replaces the formerly hidden panel while the host connects.
- Rotated the shared action-list icon by 180 degrees so every child action uses the same orientation as the corrected ThreadDeck category icon at both 1× and 2× sizes.

## 0.5.8 — 2026-07-25

- Reworked the Marketplace action list around five Codex-focused controls. One configurable **Codex task** action now covers Current and Top 1–8, while one configurable **Codex command** action covers New task, Side Chat, and Send through an autosaving Property Inspector.
- Reduced the recommended Neo profile from three pages to two. The manual media, volume, app-launcher, and app-switch page is no longer shipped; dictation keeps its private pause/resume safety behavior without exposing unrelated media controls.
- Kept the previous task-slot, Side Chat, Send, and Fast UUIDs hidden for existing profiles, while new profiles use the grouped actions and update their key image immediately when settings change.

## 0.5.7 — 2026-07-23

- Removed automatic Codex termination and relaunch from Micro bridge recovery. A transient renderer or remote-control interruption now leaves the running Codex process untouched, clears stale bridge state, and shows **Restart Codex** until the user chooses to restart it. This release also includes the higher-frame-rate README animations and physical key-press motion prepared after 0.5.6.

- Regenerated every README animation from the current renderer at a higher cadence: the six-second overview now uses an exact 30 ms frame interval (200 frames, about 33.3 fps), while the four focused gesture demos run at 20 fps. Pressed task, Effort, microphone, Send, and launcher keys now sink and shrink around their physical center before a subtle spring return. Each animation also eases through its final frames and lands exactly on its first frame, removing the visible cut at the loop boundary. Timelines, Effort interpolation, voice states, queue progress, and completion pulse remain deterministic and release-verified.

## 0.5.6 — 2026-07-23

- Close only a verified open Codex Model/Effort/Speed popover before a physical task-key switch, then continue through the normal Micro-first task selection and exact destination check. Main, remote, and Side Chat keys no longer fail when the current composer settings menu was left open.
- Added a shared motion system for every transient key state: voice capture and transcription, Send arming and confirmation, usage refresh, permission and bridge alerts, feedback labels, theme changes, and ordinary renderer updates now enter, interpolate, and settle instead of appearing or disappearing in one frame. Motion remains paced by each connected device's adaptive frame budget.
- Render the dedicated microphone and its target task at the active device frame budget while transcription is pending, instead of tying the visible breath to the 100 ms text-probe cadence.
- Make task-key dictation submission confirmation tolerate Codex rebuilding the composer from a focused field into a stable empty aggregate field. The bounded verification window now samples five times, requires two matching reset observations after a focus-shape change, and keeps `Sent` visible slightly longer without weakening exact-task checks.

## 0.5.5 — 2026-07-23

- Graduated the automated GitHub workflow from `-beta` prereleases to stable version tags and titles. The published release now includes the plugin, its SHA-256, the standalone recommended Neo profile, and that profile's SHA-256.
- Fixed interaction-contract verification cleanup so completed release checks terminate instead of being kept alive by simulated hold timers.
- Integrated the maintained three-page Stream Deck Neo layout into the current release pipeline as a standalone `threaddeck-for-codex-neo.streamDeckProfile` artifact with its own SHA-256 file. Added bilingual visual profile guides, duplicate-import guidance, current plugin-version stamping, and release auditing for every recommended key coordinate.
- Prepared the Stream Deck package for Marketplace DRM with SDK 3, organization-aligned author metadata, current 256/512 px plugin icons, and an immutable bundle. A content-addressed KeyBridge copy is now verified and executed from local Application Support instead of changing the distributed native helper in place.
- Reframed the README around ThreadDeck as a physical Codex dashboard for Stream Deck. Neo now appears only where the bundled layout or tested hardware compatibility needs to be explicit.
- Fixed a race where holding the combined Effort/Fast key while an Effort update was still settling could adopt a successor Effort promise as the Fast result and silently skip the actual toggle. Held Fast intent now drains every active control successor and dispatches exactly once.
- Added the public project website, [threaddeck.dev](https://threaddeck.dev/), to the primary README links and GitHub repository metadata.
- Added per-device animated-image lanes using Stream Deck's registered device type and key geometry. The physically measured Neo policy retains a 90 fps aggregate ceiling; unmeasured physical, Mobile, Virtual, and future device types start from conservative model/size budgets. Each lane coalesces stale frames, automatically slows when the plugin WebSocket backs up, recovers gradually after three quiet seconds, and cannot throttle another connected deck. Physical Neo stress tests remained connected through a 120 fps diagnostic run, while the production Neo policy keeps practical CPU headroom at 90 fps.
- Kept the elapsed-time label optically centered when an active goal icon and queue badge share its capsule. Compact labels now derive their baseline from their actual font size instead of inheriting the larger standalone timer baseline; the completion overlay uses the identical corrected position.

## 0.5.4-beta — 2026-07-22

- Published the beta as GitHub's visible latest release while retaining the `-beta` tag and title, made the release workflow reject an existing version instead of silently overwriting its tag or assets, and synchronized the Stream Deck manifest version from `package.json` during every build.
- Flattened the Fast bolt from a nested SVG viewport into a single transformed path for the physical Stream Deck renderer, which was showing particles but silently dropping the glyph. The visible bolt is also shifted 2 px lower to align its optical center with the Effort label.
- Switched an already listed Side Chat through its exact renderer UUID before focusing the composer. This avoids stale title-based verification and keeps semantic Side Chat misses local to that key instead of raising a deck-wide input-permission warning.
- Added a 720 ms eased release when an unread-completion pulse is acknowledged, so the selected task settles back to its resting card instead of losing the green highlight in one frame.
- Replaced the top-heavy custom Fast overlay on the combined Effort control with the rounded Material Symbols bolt. The Effort label remains geometrically centered while the separately positioned glyph keeps a measured safe gap for every supported level.

## 0.5.3-beta — 2026-07-21

- Moved the verified Fast bolt on the combined Reasoning control from the upper-right corner to immediately left of the current Effort label. The level name itself remains fixed at the exact key center; the larger bolt now uses measured bold-system-font advances for every visible label plus a safe raster gap, instead of the generic title-width estimate that could overlap `MAX`.
- Kept a same-task Micro/composer Fast observation authoritative over a late task-metadata scan. This removes the brief bolt disappearance caused when an older `next_settings` row arrived between renderer polls, while direct changes made in Codex still reconcile through the lightweight Micro observer.
- Regenerated the dark/light dashboard previews and the 20 fps overview GIF from the real renderer so the published media matches the physical key layout.

## 0.5.2-beta — 2026-07-21

- Fixed a false `Switch check` result on native Codex Micro task keys. ThreadDeck now confirms the canonical target UUID from either the active composer or the official Micro slot's selected state, then keeps a bounded 1.3-second retry window for a late renderer frame. A verified switch clears that task's persisted unread-completion pulse without promoting the previous composer again.
- Kept short task-card taps intentionally foregrounded while Micro-backed voice, Send, Effort, Fast mode, and Side Chat controls can operate against a verified current composer without bringing Codex in front. A Micro UUID mismatch fails closed instead of leaking input into another task.
- Added the exact Codex power-selection axis, including Terra Light, guarded Max/Ultra correction, and exact Ultra full-access confirmation. Rapid ordinary Effort taps coalesce through the native Micro controller while exceptional endpoints wait for the stable final request.
- Fixed Fast-state reads that interpreted a reserved Micro slot as enabled, and split queued-follow-up counts with row-local `Steer` controls when Chromium collapses hidden delete actions across a main task and Side Chat.
- Regenerated the main workflow GIF at 20 fps while preserving the renderer's 320 ms interpolation state across frames. Both the working task header and dedicated Effort key now visibly ease between levels instead of jumping.
- This correction builds on the renderer-event and slot-state approach adapted from the MIT-licensed [Codex Deck](https://github.com/dazer1234/codex-stream-deck). The MIT-licensed [Codex Micro Stream Deck Emulator](https://github.com/mpociot/codex-micro-stream-deck-emulator) remains a protocol research reference only; its injection, virtual-HID, and runtime implementations are not included in ThreadDeck.

## 0.5.1-beta — 2026-07-21

- Replaced the Effort transport with the exact internal composer command used by the Codex Micro encoder. Ordinary visible levels now coalesce for only 90 ms and apply the final movement once, while the hardware track begins a 320 ms eased transition immediately on every tap.
- Added a guarded exact-level correction for `Max` and `Ultra`, plus any encoder result that skips the requested level. ThreadDeck waits for the 1.1-second input pause, opens the verified `Advanced` picker, scans only the levels exposed by the current model/account, and selects the exact target. The Ultra warning still activates only `Use Full access`, never the permission-changing `Continue` path.
- Applied the same bidirectional progress animation to both the next-run Effort control and a task header when that task's actual turn metadata changes. A running task still preserves the Effort/Fast values captured for its current turn instead of borrowing the next-run composer setting.
- Normalized renderer-local Micro slot keys such as `local:<UUID>` to ThreadDeck's canonical task identity while preserving the exact raw key for native switching. A task selected manually in Codex now immediately supersedes a provisional Side Chat lease, so Current Task, Effort, Fast, microphone, Send, and new Side Chat actions follow the visible task instead of switching back.

## 0.5.0-beta — 2026-07-21

- Introduced a Micro-first control plane that separates user intent from the transport used to reach Codex. Effort, Fast mode, Side Chat, normal Send, New Task, push-to-talk, and the six native Micro task slots now use Codex's internal renderer events when the guarded loopback bridge is available; the existing Accessibility/keybridge path remains a verified fallback.
- Added a privacy-bounded read-only Micro snapshot for the active task, composer Effort/Fast settings, appearance, capabilities, and six Micro slots. ThreadDeck still owns its eight-task dashboard, queue, goal, timing, and completion model, so native Micro control and the broader ThreadDeck monitor remain a deliberate hybrid.
- Added safe delivery semantics: commands that may already have reached Codex are verified but never replayed through the legacy backend. Only a confirmed unavailable bridge or unavailable capability can fall back, preventing duplicate sends, duplicate Side Chats, and double toggles.
- Added guarded Micro bridge bootstrapping. ThreadDeck never launches a closed Codex and preserves the Codex process that was already running when this version is first installed. After the user later quits and reopens Codex normally, ThreadDeck may perform one cooldown-protected relaunch with a random `127.0.0.1` debugging port; `THREADDECK_DISABLE_MICRO_BOOTSTRAP=1` disables this behavior.
- Extended the read-only doctor, architecture, installation, troubleshooting, security, porting, and open-source documentation for the Micro adapter. The runtime bridge work adapted from the MIT-licensed Codex Deck project is attributed in the repository and packaged plugin.

- Focus the destination composer after every task-key switch. Opening a main task now clears any Side Chat focus lease before placing the caret in that task's composer, while opening a Side Chat finishes with the caret in its right-hand composer; typing, Send, dictation, Fast mode, and Reasoning therefore follow the key that was just pressed.
- Primed the Reasoning key from Codex's read-only desktop configuration and model cache at plugin startup and after a Codex App Server restart. The first tap can now repaint immediately without assuming that optional `Max` or `Ultra` levels exist; the eventual UI transaction still rescans the live picker as the final authority. The experimental App Server update itself benchmarks at sub-millisecond latency, but Codex Desktop currently owns a private stdio server that external clients cannot safely attach to, so ThreadDeck retains the 1.1-second final-input coalescing window instead of running a shadow server or writing session files.
- Changed Effort handling to scan the exact levels exposed by the current Codex model/account before every update and move only inside that list, so optional levels such as `Max` are skipped when absent and used when present. Rapid taps are folded into one ping-pong traversal over that same scanned list. Compact-slider layouts press Codex's exact `Advanced` action instead of manipulating or estimating slider notches, and a picker-shape failure stays on the Reasoning key rather than escalating into a deck-wide `Check input` warning while input permissions are healthy.
- Discover every live Side Chat from Codex's exact `thread/fork` → `thread/inject_items` identity pair as well as prompt history. Multiple Side Chats under one parent task now keep separate keys, and `thread/unsubscribe` removes only the Side Chat that actually closed.
- Split queued-follow-up counts by the enclosing main-task or Side Chat pane instead of assigning a window-wide total to the focused task. A dequeue transition now decrements only its owning task key.
- Added a provisional Side Chat composer lease for the dedicated microphone. Before Codex publishes the new ephemeral task UUID, ThreadDeck verifies the right-side composer from its Accessibility control pair and window geometry, starts dictation there, and hands that exact recording session to the real task identity when it appears. Identity-sensitive Send, Fast, and reasoning actions continue to wait rather than fall through to the parent task.
- Coalesced rapid Reasoning-key taps into one final Codex update. Every tap still repaints the hardware track immediately, but ThreadDeck now waits for a 1.1-second input pause and directly selects only the last stopped Effort instead of replaying every intermediate menu transaction.
- Fixed a newly placed Previous/Next page key with empty settings jumping in the wrong direction. ThreadDeck now identifies the active Neo page from the actions currently visible on that exact device and fails closed when the page is ambiguous.

## 0.4.0-beta — 2026-07-21

- Made English the default ThreadDeck language and added automatic English/Korean runtime selection from Stream Deck's `application.language`. One plugin now localizes both the Stream Deck action list (`en.json`/`ko.json`) and every renderer-owned status, activity, voice, permission, and feedback label.
- Replaced language-bearing lifecycle records with stable activity codes, extracted registration/platform parsing into `runtime-info.js`, and documented the adapter boundary required for a future Windows port. macOS remains the only declared and supported runtime in this release.
- Rebuilt the checked-in screenshots and all five GIF demonstrations with English-only UI copy and shorter Neo-sized activity phrases such as `Thinking`, `Reading logs`, `Checking code`, and `Draft ready`. Korean documentation remains a full supplemental mirror.
- Added a dedicated bilingual installation guide, a read-only `pnpm run doctor`, localized action tooltips, a manifest Support URL, and one universal Apple silicon/Intel release package for easier installation on another Mac.
- Expanded project metadata and related-project attribution around Codex Stream Deck, Stream Deck Neo, Codex Micro, voice dictation, and AI-agent workflows. The vendored MIT Codex Micro protocol snapshot remains research-only and is verified not to enter the runtime bundle.

- Fixed a cold-start race where Current Task rendered before Effort/Fast, microphone, and Send were bound to that task. ThreadDeck now commits the fully hydrated current-task snapshot to every dependent control in one step and repaints the Effort key immediately.
- The combined Reasoning/Fast key now starts its Fast-mode toggle immediately when a hold crosses 0.6 seconds instead of waiting for key-up. Releasing the key only finishes press bookkeeping and cannot dispatch the same toggle twice.
- Split active-turn metadata from live composer settings. Task-card headers now keep the Effort and Fast/standard values captured for the running turn, while the combined control follows direct Codex changes and represents the next run. Queued follow-ups inherit the live composer setting when Codex actually starts them, then promote that new turn snapshot to the card.
- Made `Ultra` a real selectable endpoint above `Max`. When that exact Effort selection opens Codex's `Use Ultra with Full access?` warning, ThreadDeck matches the fixed title, explanatory text, and both unambiguous buttons, then activates only `Use Full access`; it never accepts generic confirmation dialogs or the `Continue` path that changes the task to restricted permissions.
- Made rapid reasoning-key taps paint every requested step immediately without dropping input. Codex menu transactions follow safely in a serialized background queue, preserving endpoint direction reversal and failing closed if the focused task changes before a queued step is applied.
- Raised per-key completion animation updates from roughly 5–6 fps to 25 fps for the coordinated alert and 30 fps for persistent unread breathing. Every key now stays in phase, while both the completed task's stronger three-breath pulse and the two-breath deck-wide acknowledgement use smooth acceleration and deceleration at their boundaries.
- Simplified the combined reasoning/Fast key around a large current level name and compact six-step track, removing the ambiguous direction arrows. Codex builds that expose the compact slider as an anonymous one-pixel Accessibility group are recognized, but ThreadDeck now fails closed instead of tabbing to an assumed control; this prevents an Effort press from activating the adjacent microphone.
- Made the compact slider's verified `Advanced` control the preferred path so ThreadDeck selects from every effort level the model actually offers. After selection it waits for the exact target label, preventing late-updating endpoints such as `Max` from appearing to fail. The bolt is hidden in standard speed; Fast shows a bolt matching the track color and continuously animated particles on both the combined control and working task headers, including non-Ultra levels. The bundled Dashboard now defaults to quota, New Task, Side Chat, Send / Current Task, Reasoning+Fast, microphone, back.

- Added a Dashboard reasoning-effort key in place of the bundled New Task slot while keeping New Task available for custom profiles. A short press paints the next track position immediately, then enumerates the current model's actual `Effort` submenu, moves one available step, and reconciles or rolls back after verification; direction reverses at either endpoint. The same key shows a small verified speed bolt and toggles Fast mode on a 0.6-second hold, while the dedicated Fast action toggles on a normal release.
- Added a lightweight active-window observer that updates the Dashboard Current Task within one second after a manual switch in Codex. Send, the dedicated microphone, Fast mode, and Side Chat now re-confirm that task at press time; Send and microphone focus its composer, and a new Side Chat records it as the parent. Side Chat creation now keeps a navigation lease until the new ephemeral task is discovered and focused, so microphone, Send, Fast, and reasoning controls cannot fall through to the previous task. This also fixes the dedicated microphone overlay following an older last-opened task.
- Added proactive permission and runtime health monitoring. ThreadDeck now checks macOS Accessibility, event-posting access, and a read-only Codex AX probe separately at startup and every 30 seconds; invokes the official macOS permission request with a cooldown when either authorization is missing; keeps a clear warning on visible keys; and acknowledges recovery automatically. Native commands now fail with distinct permission exit codes instead of silently succeeding when synthesized keys were discarded. Two repeated Codex or input-operation failures with healthy permissions raise a persistent diagnostic warning rather than disappearing as a brief key error.
- Repaired push-to-talk media pausing on current macOS builds whose global Now Playing APIs can report `paused` while audio is actually playing. ThreadDeck now resolves active Core Audio processes to GUI owners without an app allowlist, uses verified semantic pause/play controls, and resumes only the bundle IDs in a short-lived local lease. Apple Music plus Chrome and Safari YouTube were physically tested. An unresolved media-control failure raises a persistent `Check media` warning instead of being silently ignored.
- Restored the exact Codex composer focus after every Fast mode transaction, dismissing a still-visible speed menu first and retrying through Chromium composer replacement so Send, dictation, and subsequent shortcuts work immediately.
- Added persistent unviewed-completion attention: the completed task keeps a slow green pulse across plugin restarts until successful navigation or an exact frontmost Codex-task match acknowledges it, while failed switches leave the alert intact.
- Changed the Dashboard key from Current / Last Switched to **Current Task**. It now follows the task selected in Codex's active window, including manual in-app switches, while retaining the stricter frontmost-task check for dictation and submission safety.

## 0.3.2-beta — 2026-07-19

- Collapsed Fast mode read, inversion, and selection into one native transaction, eliminating the repeated model-menu flashes that made a single physical press feel sluggish.
- Stopped treating a merely live CoreAudio process as proof that media is playing. Voice input now pauses only when macOS also confirms active playback, so already-paused music or video cannot be toggled back on; an unknown playback state leaves media untouched.
- Simplified the Fast mode key to an icon-only verified on/off state, kept text for attention states only, and redrew the lightning silhouette with a pointed apex so it no longer looks cropped.
- Made Fast mode refresh after task switches fully read-only, so it never opens the model picker. Because Codex renders the closed picker's bolt as an Accessibility-hidden SVG, ThreadDeck preserves the exact task's recorded `service_tier` and last verified value; the real menu opens only for an explicit Fast mode key press.

## 0.3.1-beta — 2026-07-19

- Fixed packaged installations that stripped the native `keybridge` executable bit. The Node entry point now repairs and verifies the helper before any plugin mode starts, a release test reproduces the installed `0666` layout, and the package fails closed if self-repair does not work.
- Updated Fast mode for the current Codex model menu. ThreadDeck now opens the exact accessibility-scoped selector with keyboard focus and Return when Chromium reports a successful but ineffective `AXPress`, recognizes localized standard/Fast descriptive options, selects them without mouse coordinates, closes the menu with Escape, and confirms the resulting live state.
- Added compatible explicit `sharp` build approval for both the pinned pnpm 10 toolchain and newer pnpm clients.

## 0.3.0-beta — 2026-07-19

- Added a separately selectable **Top Task 1** action (`com.yechan.threaddeck.thread.top1`) without repurposing the existing Current / Last action. The bundled Tasks page now starts with Top Task 1, while the Dashboard keeps Current / Last and Fast mode; both task actions retain tap-to-open and hold-to-dictate behavior.
- Repaired remote reasoning-intensity and service-speed reconciliation. Exact task-and-turn-scoped composer observations now survive remote refreshes without treating the ambiguous summary `mode` field as speed, and the Fast/standard action icon no longer falls into unavailable merely because the old always-visible control is absent.
- Separated queue observation from completion detection: editing, deleting, or dequeuing a waiting prompt no longer starts the green task or whole-deck pulse. A pulse now requires a fresh final-turn end marker with a stable empty queue; delayed remote old-turn markers are fenced at the queue handoff, while the eventual queued turn can still pulse when it actually finishes.
- Added the Lucide Goal target to unfinished-goal task cards and switched their timer from the latest turn to Codex's accumulated goal time. Local goals use the read-only goal database; focused remote goals use privacy-safe fixed-label Accessibility detection and a seven-day objective-free cache. Active time alone advances, blocked/paused/limited/complete/stopped/error/idle states freeze at one immutable value, token-budget rows retain their badge, and a new automatic continuation can resume a provisional cutoff.
- Added a dedicated Codex Fast mode toggle at Dashboard position `1,1`, replacing the bundled app-switcher key while keeping the app-switch action available for custom layouts. The Dashboard's Current / Last key explicitly represents the current task or the last task whose switch ThreadDeck successfully confirmed.
- Made one physical press self-retry and verify local and Side Chat deep links before reporting success. Fast mode now re-reads the live composer state on appearance, after a verified task switch, and on every press; it reconciles late native confirmation and serializes composer-changing actions so a task switch cannot redirect the toggle.
- Made dictation release fail closed and self-healing: a new recording, auto-submit, and media resume now wait for confirmed inactive Codex audio; transient Stop/CoreAudio delays retry through one global generation-safe gate without ever pressing a changed Start control. Persistent unknown start probes no longer cancel a valid hold, rapid handoffs debounce media resume to remove the play/pause blip, and shutdown cleanup is idempotent.
- Made remote task activation single-flight: repeated presses for the same target share one navigation, a newer different target cancels the stale attempt, exact task UUIDs are preferred over normalized title fingerprints, known duplicate titles require strict UUID identity, and unified search is opened and filled at most once with lightweight adaptive readiness polling.
- Preserved task-key hold intent while a remote target and its composer become ready, added a visible preparing state, rejected auto-submit when the exact target composer cannot be verified, and prevented a slow released hold from deleting the next press.
- Replaced process freezing during push-to-talk with the normal macOS media play/pause command, issued asynchronously under a balanced multi-key lease so audio stops more cleanly and resumes only after the final recording owner releases.
- Kept the fast-service lightning cue visible for working, stopped, idle, and error cards while hiding it on completed cards so the check remains the single terminal signal, and added interaction contracts covering the badge, remote fallback, hold races, target guard, and media lease.
- Reorganized the English and Korean user guides around installation and physical key gestures, corrected the overview animation to show the real task-key auto-submit path, and added reproducible GIFs for task hold-to-talk, dedicated-microphone draft dictation, the blue Send long-press state, and the bundled app launchers' long-press-to-quit behavior. Stream Deck action tooltips now spell out the same thresholds and release behavior.
- Excluded Codex subagent and guardian review rows from every task-button source using structural provenance (`thread_source`, `source.subagent`, and `agent_path`), with exact injected-title signatures as a legacy fallback. Hidden persistent IDs also cannot re-enter as temporary Side Chats.
- Mapped turn- and timestamp-validated remote reasoning summaries into privacy-safe intermediate phases such as Planning, Analyzing, Implementing, Verifying, Running, and Summarizing; waiting, error, and terminal states still take precedence, and stale or mismatched phases are hidden.
- Kept pinned/recent local tasks in the automatic list, included only explicitly pinned remote tasks in ordinary Top Task slots, allowed the exact current/last successfully switched remote task as the separate Current / Last exception, and made those remote keys activate the correct computer through Codex's own sidebar or unified search.
- Stopped treating remote-summary recency timestamps as completion boundaries; completed durations now prefer explicit lifecycle ends or confirmed live `active` → `notLoaded` transitions, with transient disconnects ignored and unknown cold-start ends left unspecified.
- Replaced synthesized Codex row, composer-focus, dictation-stop, and Send mouse clicks with exact accessibility focus plus keyboard activation, so task keys are resolution-independent and no longer move the pointer. Long task-key holds now prepare composer focus asynchronously near the hold threshold instead of adding that work after the hold is recognized.
- Guaranteed the first completion pulse frame reaches every visible ThreadDeck-owned key, then reduced grouped animation traffic for reliable Neo updates.
- Made push-to-talk independent of the active keyboard input source, ended current app-scoped dictation through Codex's visible stop control on release, and detected failed audio starts.
- Retried transient task-list read failures and kept the last good list so a one-off error card cannot flash across the keys.
- Prefetched weekly quota on every visible ThreadDeck page and preserved the last good value, removing the multi-second wait when the quota page appears.
- Restored composer focus after dictation, submitted through Codex's visible Send control, verified that the draft cleared, and retried safely with Return when needed.
- Added actionable key feedback for missing Accessibility permission, duplicate remote titles, and unavailable remote tasks, plus regression checks for completion fan-out and voice event encoding.
- Split the monolithic plugin into dependency-free CommonJS domain and parser modules, and shared one global Codex state snapshot across each refresh instead of reading it independently for related views.
- Hardened asynchronous state handling with UTF-8-safe bounded log carry and rotation detection, typed remote-log parsing and reducers, last-good Side Chat snapshots, and global voice-submission session tokens that isolate late results from an earlier send or another task key.
- Added `node:test` fixture coverage and source-to-bundle byte-parity checks, and changed release packaging to build once and pack an exact staging copy so the verified artifact is shipped without dirtying its source directory.

## 0.2.0-beta — 2026-07-18

- Added hold-to-dictate on every task key: open the task, record while held, wait for transcription, and submit on release.
- Added temporary Side Chat monitoring with Desktop-session scoping and closed-chat suppression.
- Hardened completion detection with an observation overlap, startup grace, queue-advance pulses, and full plugin-owned key coverage.
- Added recording, transcribing, submitting, sent, and error visuals shared by the microphone and target task keys.
- Improved light-mode completion contrast, quota/feedback alignment, queue badge spacing, navigation centering, and animation smoothness.
- Added a deterministic animated GIF generated by the real renderer and complete Korean mirrors for project documentation.
- Replaced the bundled native back keys with ThreadDeck-owned previous-page actions, added a next-page action, and extended completion pulses to page navigation.
- Introduced the “Codex tasks, at a glance” brand system and original ThreadDeck usage guidelines.
- Added detailed English and Korean documentation with real dark/light renderer output and feature images.
- Documented the complete MIT-licensed source-to-artifact boundary, local privacy model, and runtime architecture.
- Added reproducible documentation rendering, dependency-license auditing, support guidance, and GitHub contribution templates.

## 0.1.0-beta — 2026-07-18

- Added a three-page Stream Deck Neo profile with a task dashboard, seven task slots plus page navigation, and a compact media/app page.
- Added live Codex task state, elapsed/completed timing, reasoning/service-tier animation, and completion pulses.
- Added a weekly quota ring backed by CodexBar.
- Added task navigation, new task, side chat, push-to-talk, send, app switcher, and media actions.
- Added system light/dark appearance support.
- Added a universal macOS native helper and local-only privacy model.
