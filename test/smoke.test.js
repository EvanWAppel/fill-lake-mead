import { test } from "node:test";
import { execFileSync } from "node:child_process";

test("scripts/smoke.sh parses", () => {
  execFileSync("bash", ["-n", new URL("../scripts/smoke.sh", import.meta.url).pathname]);
});
