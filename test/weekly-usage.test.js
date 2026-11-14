"use strict";

const assert = require("node:assert/strict");
const { spawn } = require("node:child_process");
const test = require("node:test");

const {
  readCodexWeeklyUsedPercent,
  resolveCodexBinary,
  weeklyUsedPercent
} = require("../src/weekly-usage");

test("weekly quota finds current and legacy Codex bundles without relying on PATH", async (t) => {
  const home = "/test-home";
  const homebrew = "/opt/homebrew/bin/codex";
  const cases = [
    ["current ChatGPT bundle", "/Applications/ChatGPT.app/Contents/Resources/codex-cli/bin/codex"],
    ["current Codex bundle", "/Applications/Codex.app/Contents/Resources/codex-cli/bin/codex"],
    ["per-user ChatGPT bundle", `${home}/Applications/ChatGPT.app/Contents/Resources/codex-cli/bin/codex`],
    ["per-user Codex bundle", `${home}/Applications/Codex.app/Contents/Resources/codex-cli/bin/codex`],
    ["legacy bundle", "/Applications/ChatGPT.app/Contents/Resources/codex"],
    ["CLI fallback", homebrew]
  ];
  for (const [name, expected] of cases) {
    await t.test(name, () => {
      const available = new Set([expected, homebrew]);
      assert.equal(resolveCodexBinary(home, {
        binaryPath: "",
        accessSync: (candidate) => {
          if (!available.has(candidate)) throw new Error("not executable");
        }
      }), expected);
    });
  }
});

test("weekly quota respects an explicit Codex path and rejects missing executables", () => {
  const binaryPath = "/custom/codex";
  assert.equal(resolveCodexBinary("/test-home", {
    binaryPath,
    accessSync: () => {}
  }), binaryPath);
  assert.equal(resolveCodexBinary("/test-home", {
    binaryPath,
    accessSync: () => { throw new Error("not executable"); }
  }), null);
});

test("weekly quota selects the seven-day Codex window regardless of its position", () => {
  assert.equal(weeklyUsedPercent({
    rateLimitsByLimitId: {
      codex: {
        primary: { usedPercent: 64, windowDurationMins: 10080 },
        secondary: null
      }
    }
  }), 64);
  assert.equal(weeklyUsedPercent({
    rateLimits: {
      primary: { usedPercent: 20, windowDurationMins: 300 },
      secondary: { usedPercent: 42, windowDurationMins: 10080 }
    }
  }), 42);
  assert.equal(weeklyUsedPercent({
    rateLimits: {
      primary: { usedPercent: 20, windowDurationMins: 300 },
      secondary: null
    }
  }), null);
});

test("weekly quota reads the Codex app-server without CodexBar", async () => {
  const server = `
    let pending = "";
    process.stdin.on("data", (chunk) => {
      pending += chunk;
      let newline;
      while ((newline = pending.indexOf("\\n")) !== -1) {
        const message = JSON.parse(pending.slice(0, newline));
        pending = pending.slice(newline + 1);
        if (message.method === "initialize") {
          process.stdout.write(JSON.stringify({ id: message.id, result: {} }) + "\\n");
        } else if (message.method === "account/rateLimits/read") {
          process.stdout.write(JSON.stringify({ id: message.id, result: {
            rateLimits: { primary: { usedPercent: 64, windowDurationMins: 10080 }, secondary: null }
          } }) + "\\n");
        }
      }
    });
  `;
  const used = await readCodexWeeklyUsedPercent({
    binary: "fake-codex",
    spawnProcess: (binary, args, options) => {
      assert.equal(binary, "fake-codex");
      assert.deepEqual(args, ["app-server", "--stdio"]);
      return spawn(process.execPath, ["-e", server], options);
    }
  });
  assert.equal(used, 64);
});
