// scripts/dev.js
const { spawn } = require("child_process");

process.env.SERVER_BOOT_ID = Date.now().toString(); // new value each restart
process.env.NODE_ENV = "development";

const child = spawn(
    process.platform === "win32" ? "npx.cmd" : "npx",
    ["next", "dev"],
    { stdio: "inherit", env: process.env }
);

child.on("exit", (code) => process.exit(code ?? 0));
