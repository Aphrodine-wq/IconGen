I have identified the cause of the crash. The error `Cannot find module 'electron-squirrel-startup'` happens because this library is currently listed as a **developer dependency** (used only for building), but your application actually needs it **at runtime** to handle Windows startup events.

### The Fix
1.  **Move `electron-squirrel-startup`**: I will move this package from `devDependencies` to `dependencies` in your `package.json`. This ensures it gets bundled into the final `.exe`.

### Regarding "Updating"
Once the crash is fixed, the auto-updater can run. However, there are two important notes for testing updates:
1.  **Use the Installer**: You are currently running the `.exe` from the `win-unpacked` folder. Auto-updates work best when you install the app using the `Setup` file (e.g., `ICONGEN Setup 1.0.0.exe`) that is generated in the `release` folder.
2.  **Repository URL**: The auto-updater needs to know *where* to check for updates. Your `package.json` currently has a placeholder URL (`https://github.com/YOUR_GITHUB_USERNAME/icongen.git`). You will need to update this with your actual GitHub repository URL.

I will proceed with fixing the `package.json` to resolve the crash.
