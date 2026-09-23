"use strict";

const assert = require("node:assert/strict");
const { spawn } = require("node:child_process");
const test = require("node:test");

const {
  readCodexWeeklyUsedPercent,
  weeklyUsedPercent
} = require("../src/weekly-usage");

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
