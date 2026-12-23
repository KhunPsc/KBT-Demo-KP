import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const rootDir = process.cwd();
const apiDir = path.join(rootDir, "src", "app", "api");
const hiddenApiDir = path.join(rootDir, ".api-route-backup");
const outDir = path.join(rootDir, "out");
const nextDir = path.join(rootDir, ".next");

let movedApi = false;

try {
  if (fs.existsSync(nextDir)) {
    fs.rmSync(nextDir, { recursive: true, force: true });
  }
  if (fs.existsSync(apiDir)) {
    if (fs.existsSync(hiddenApiDir)) {
      fs.rmSync(hiddenApiDir, { recursive: true, force: true });
    }
    fs.renameSync(apiDir, hiddenApiDir);
    movedApi = true;
  }

  execSync("npx next build", {
    stdio: "inherit",
    env: {
      ...process.env,
      GITHUB_PAGES: "true",
      PAGES_BASE_PATH: process.env.PAGES_BASE_PATH ?? "/KBT-Demo-KP",
    },
  });

  if (fs.existsSync(outDir)) {
    fs.writeFileSync(path.join(outDir, ".nojekyll"), "");
  }
} finally {
  if (movedApi && fs.existsSync(hiddenApiDir)) {
    fs.renameSync(hiddenApiDir, apiDir);
  }
}
