"use strict";

const { spawn } = require("node:child_process");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const WEEK_MINS = 7 * 24 * 60;

function resolveCodexBinary(home = os.homedir(), {
  binaryPath = process.env.CODEX_BINARY_PATH,
  accessSync = fs.accessSync
} = {}) {
  const candidates = [
    binaryPath,
    "/Applications/ChatGPT.app/Contents/Resources/codex-cli/bin/codex",
    "/Applications/ChatGPT.app/Contents/Resources/codex",
    "/Applications/Codex.app/Contents/Resources/codex-cli/bin/codex",
    "/Applications/Codex.app/Contents/Resources/codex",
    path.join(home, "Applications/ChatGPT.app/Contents/Resources/codex-cli/bin/codex"),
    path.join(home, "Applications/ChatGPT.app/Contents/Resources/codex"),
    path.join(home, "Applications/Codex.app/Contents/Resources/codex-cli/bin/codex"),
    path.join(home, "Applications/Codex.app/Contents/Resources/codex"),
    path.join(home, ".local/bin/codex"),
    "/opt/homebrew/bin/codex",
    "/usr/local/bin/codex"
  ].filter(Boolean);
  for (const candidate of candidates) {
    try {
      accessSync(candidate, fs.constants.X_OK);
      return candidate;
    } catch {
      // Keep looking for an installed Codex binary.
    }
  }
  return null;
}

function weeklyUsedPercent(response) {
  const bucket = response?.rateLimitsByLimitId?.codex ?? response?.rateLimits;
  const weekly = [bucket?.primary, bucket?.secondary]
    .find((window) => window?.windowDurationMins === WEEK_MINS);
  const used = weekly?.usedPercent;
  return typeof used === "number" && Number.isFinite(used) && used >= 0 && used <= 100
    ? used
    : null;
}

function readCodexWeeklyUsedPercent(options = {}) {
  const binary = options.binary ?? resolveCodexBinary();
  if (!binary) return Promise.reject(new Error("Codex app-server binary was not found"));
  const spawnProcess = options.spawnProcess ?? spawn;
  const timeoutMs = options.timeoutMs ?? 8000;

  return new Promise((resolve, reject) => {
    const child = spawnProcess(binary, ["app-server", "--stdio"], {
      stdio: ["pipe", "pipe", "ignore"]
    });
    let pending = "";
    let settled = false;
    const finish = (error, used) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      child.kill("SIGTERM");
      if (error) reject(error);
      else resolve(used);
    };
    const timer = setTimeout(
      () => finish(new Error("Codex weekly usage request timed out")),
      timeoutMs
    );

    child.on("error", (error) => finish(error));
    child.on("close", (code) => {
      if (!settled) finish(new Error(`Codex app-server exited before usage response (${code})`));
    });
    child.stdin.on("error", (error) => finish(error));
    child.stdout.on("data", (chunk) => {
      pending += chunk;
      if (pending.length > 1024 * 1024) {
        finish(new Error("Codex app-server usage response was too large"));
        return;
      }
      let newline;
      while (!settled && (newline = pending.indexOf("\n")) !== -1) {
        const line = pending.slice(0, newline);
        pending = pending.slice(newline + 1);
        let message;
        try {
          message = JSON.parse(line);
        } catch {
          continue;
        }
        if (message.id === 0) {
          if (message.error) {
            finish(new Error("Codex app-server initialization failed"));
          } else {
            child.stdin.write(JSON.stringify({ id: 1, method: "account/rateLimits/read" }) + "\n");
          }
        } else if (message.id === 1) {
          if (message.error) {
            finish(new Error("Codex app-server rate limits were unavailable"));
            return;
          }
          const used = weeklyUsedPercent(message.result);
          finish(used === null ? new Error("Codex weekly usage was not returned") : null, used);
        }
      }
    });
    child.stdin.write(JSON.stringify({
      id: 0,
      method: "initialize",
      params: {
        clientInfo: {
          name: "threaddeck",
          title: "ThreadDeck",
          version: "0.1.0"
        }
      }
    }) + "\n");
  });
}

module.exports = { readCodexWeeklyUsedPercent, resolveCodexBinary, weeklyUsedPercent };
