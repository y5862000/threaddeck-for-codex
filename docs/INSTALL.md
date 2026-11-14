# Install ThreadDeck on another Mac

> [Korean installation guide](INSTALL.ko.md)

ThreadDeck ships as one multilingual Stream Deck plugin. Action names, button settings, and key labels follow Stream Deck's language: English, Korean, or Russian. Unsupported languages use English; no separate language build is required.

## Before you start

- macOS 13 or later
- Stream Deck 7.4 or later
- Stream Deck Neo
- Codex Desktop installed as `com.openai.codex`

Apple silicon and Intel Macs use the same download. Each release also publishes
`com.yechan.threaddeck.streamDeckPlugin.sha256` if you want to verify the file before opening it.

The plugin automatically installs the recommended **ThreadDeck for Codex** Neo profile. Release builds also produce `threaddeck-for-codex-neo.streamDeckProfile` for recovery, manual import, or an editable second copy; see the [profile guide](PROFILE.md).

## Install

1. Download `com.yechan.threaddeck.streamDeckPlugin` from [GitHub Releases](https://github.com/y5862000/threaddeck-for-codex/releases).
2. Double-click the file and approve installation in Stream Deck.
3. In Stream Deck, select the **ThreadDeck for Codex** profile. It is installed without replacing your current profile.
4. Open **System Settings → Privacy & Security → Accessibility**, allow **Stream Deck**, then quit and reopen Stream Deck completely.

   ![Elgato Stream Deck enabled in macOS Accessibility settings](media/macos-accessibility-stream-deck.png)

   The switch is listed as **Elgato Stream Deck.app** on current macOS releases. ThreadDeck does not need Screen Recording, Input Monitoring, or Full Disk Access. If the switch was already on but a key still shows an access warning, turn it off and on once, then quit Stream Deck from its menu-bar icon and reopen it.

5. In **Codex → Settings → Keyboard Shortcuts**, set or confirm the fallback bindings. ThreadDeck does not require a special Codex launch or restart when a persistent Micro renderer endpoint is absent. It prepares a private command socket against the exact running Codex process at plugin startup, while passive monitoring and fallback remain on the local/Accessibility adapters.

| Codex function | Shortcut |
|---|---:|
| Start dictation | `Control+Shift+D` (`⌃⇧D`) |
| New task in the current project | `Shift+Command+O` (`⇧⌘O`) |
| New standalone task | `Option+Command+O` (`⌥⌘O`) |
| Open Side Chat | `Option+Command+S` (`⌥⌘S`) |

6. Hold the microphone key, speak, and release. Codex may request microphone permission on first use.

If **ThreadDeck for Codex** already appears in the profile menu, do not import the standalone profile unless you want a duplicate. An older profile named **Codex Neo** is a separate experimental copy and can be removed after you confirm the maintained profile works.

When the Micro bridge is connected, Effort, Fast mode, Side Chat, normal Send, New Task, push-to-talk, and six native task slots use Codex's own internal events. New Task mirrors the Current Task scope: it stays in the same project or remains standalone. The shortcuts above remain important as a compatibility fallback. ThreadDeck's eight-card monitor, queues, goals, remote tasks, and non-Micro-slot navigation continue to use its existing read-only state and verified macOS adapter.

ThreadDeck does not need Screen Recording or Full Disk Access. The quota key reads Codex's weekly limit directly; [CodexBar](https://github.com/steipete/CodexBar) is an optional fallback.

## If a key warns about setup

ThreadDeck checks Accessibility and keyboard-event access at startup and every 30 seconds. It requests missing macOS permission and keeps a short warning on the keys until the permission is healthy again.

ThreadDeck reuses a healthy process-owned renderer endpoint when one already exists. Otherwise plugin startup briefly opens a command-only loopback inspector on the exact Codex PID, installs an authenticated mode-`0600` Unix-domain socket in process memory, and closes the inspector before the first native-control press. Buttons reuse the prepared socket without reconnecting. If another process owns the local bootstrap port or the running Codex build does not expose the expected renderer, ThreadDeck fails closed and uses the verified fallback only where replay is safe. It never restarts or foregrounds Codex for this connection.

From a source checkout, `pnpm run doctor` prints a read-only installation report, including whether a persistent Codex renderer bridge is connected or commands will use the short-lived exact-process path. The doctor never opens that path and never starts, closes, or modifies either application. For user-facing fixes, see [Troubleshooting](TROUBLESHOOTING.md).

## Update or remove

- To update, install the newer `.streamDeckPlugin` file over the existing version.
- To remove it, right-click **ThreadDeck for Codex** in Stream Deck's plugin list and choose **Uninstall**. Your Codex data is never modified.
