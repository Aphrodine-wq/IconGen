const fs = require('fs');
const path = require('path');
const http = require('http');
const https = require('https');
const os = require('os');

const COLORS = {
    reset: "\x1b[0m",
    green: "\x1b[32m",
    red: "\x1b[31m",
    yellow: "\x1b[33m",
    cyan: "\x1b[36m",
    bold: "\x1b[1m"
};

const LOG = (msg, color = COLORS.reset) => console.log(`${color}${msg}${COLORS.reset}`);
const PASS = (msg) => console.log(`${COLORS.green}  ✓ ${msg}${COLORS.reset}`);
const FAIL = (msg) => console.log(`${COLORS.red}  ✗ ${msg}${COLORS.reset}`);
const INFO = (msg) => console.log(`${COLORS.cyan}  ℹ ${msg}${COLORS.reset}`);

async function runChecks() {
    LOG(`\n🔍 STARTING SYSTEM VERIFICATION...\n`, COLORS.bold);

    // 1. Environment Check
    LOG(`[1/4] Environment Check`, COLORS.yellow);
    INFO(`Node Version: ${process.version}`);
    INFO(`Platform: ${os.platform()} ${os.release()}`);
    INFO(`Memory: ${Math.round(os.totalmem() / 1024 / 1024 / 1024)} GB`);

    const nodeMajor = parseInt(process.version.slice(1).split('.')[0]);
    if (nodeMajor >= 18) PASS(`Node version compatible (${nodeMajor})`);
    else FAIL(`Node 18+ required (Current: ${nodeMajor})`);

    // 2. Directory Structure
    LOG(`\n[2/4] File System Check`, COLORS.yellow);
    const appData = process.env.APPDATA || (process.platform == 'darwin' ? process.env.HOME + '/Library/Preferences' : process.env.HOME + "/.local/share");
    // Note: specific path depends on app name in electron-builder, but usually:
    // For dev, we might check local project folders

    const modelsDir = path.join(__dirname, '..', 'models'); // In Dev, often separate, but let's check local project structure
    const electronDir = path.join(__dirname, '..', 'electron');

    if (fs.existsSync(electronDir)) PASS("Electron source directory found");
    else FAIL("Electron source directory missing");

    // 3. Dependency Check (Simulated)
    LOG(`\n[3/4] Dependency Check`, COLORS.yellow);
    const packageJson = require('../package.json');
    const deps = ['electron', 'vite', 'react', 'openai'];
    let allDepsFound = true;
    deps.forEach(dep => {
        if (packageJson.dependencies[dep] || packageJson.devDependencies[dep]) {
            // PASS(`${dep} detected`);
        } else {
            FAIL(`${dep} missing in package.json`);
            allDepsFound = false;
        }
    });
    if (allDepsFound) PASS("Critical dependencies declared");

    // 4. Network/Dev Server (Optional)
    LOG(`\n[4/4] Network Check`, COLORS.yellow);
    await checkUrl('https://huggingface.co', 'HuggingFace (Model Host)');

    LOG(`\n🏁 VERIFICATION COMPLETE\n`, COLORS.bold);
}

function checkUrl(url, name) {
    return new Promise((resolve) => {
        const req = https.get(url, { timeout: 5000 }, (res) => {
            if (res.statusCode >= 200 && res.statusCode < 400) {
                PASS(`${name} is reachable (${res.statusCode})`);
            } else {
                FAIL(`${name} returned status ${res.statusCode}`);
            }
            resolve();
        });

        req.on('error', (e) => {
            FAIL(`${name} unreachable: ${e.message}`);
            resolve();
        });

        req.on('timeout', () => {
            req.destroy();
            FAIL(`${name} timed out`);
            resolve();
        });
    });
}

runChecks();
