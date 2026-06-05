import { existsSync, mkdirSync, rmSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spawn } from "node:child_process";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const repoRoot = path.resolve(__dirname, "..");
const frontendDir = path.join(repoRoot, "frontend");
const backendDir = path.join(repoRoot, "backend");
const appPort = process.env.APP_PORT ?? "42123";
const e2eDir = path.join(repoRoot, ".tmp");
const e2eDatabasePath = path.join(e2eDir, "playwright.db");
const backendPython = process.platform === "win32"
  ? path.join(backendDir, ".venv", "Scripts", "python.exe")
  : path.join(backendDir, ".venv", "bin", "python");

const npmCommand = process.platform === "win32" ? "npm.cmd" : "npm";
const uvCommand = process.platform === "win32" ? "uv.exe" : "uv";

const run = (command, args, cwd, env = process.env) =>
  new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      cwd,
      env,
      stdio: "inherit",
    });

    child.on("exit", (code) => {
      if (code === 0) {
        resolve();
        return;
      }

      reject(new Error(`${command} ${args.join(" ")} failed with exit code ${code}`));
    });
  });

const start = async () => {
  mkdirSync(e2eDir, { recursive: true });
  rmSync(e2eDatabasePath, { force: true });

  if (!existsSync(path.join(frontendDir, "node_modules"))) {
    await run(npmCommand, ["ci"], frontendDir);
  }

  await run(npmCommand, ["run", "build"], frontendDir);

  const serverCommand = existsSync(backendPython) ? backendPython : uvCommand;
  const serverArgs = existsSync(backendPython)
    ? ["-m", "uvicorn", "app.main:app", "--host", "127.0.0.1", "--port", appPort]
    : ["run", "uvicorn", "app.main:app", "--host", "127.0.0.1", "--port", appPort];

  const server = spawn(serverCommand, serverArgs, {
    cwd: backendDir,
    env: {
      ...process.env,
      FRONTEND_STATIC_DIR: path.join(frontendDir, "out"),
      DATABASE_PATH: e2eDatabasePath,
    },
    stdio: "inherit",
  });

  const stopServer = (signal) => {
    if (!server.killed) {
      server.kill(signal);
    }
  };

  process.on("SIGINT", () => stopServer("SIGINT"));
  process.on("SIGTERM", () => stopServer("SIGTERM"));

  server.on("exit", (code) => {
    process.exit(code ?? 0);
  });
};

start().catch((error) => {
  console.error(error);
  process.exit(1);
});
