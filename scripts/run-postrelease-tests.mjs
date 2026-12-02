#!/usr/bin/env node
import { spawnSync } from "node:child_process";
const result = spawnSync(process.execPath, ["tests/run-tests.mjs"], {
  stdio: "inherit",
  env: { ...process.env, DESIGN_DIRECTOR_POST_RELEASE_HARDENING: "1" }
});
process.exit(result.status ?? 1);
