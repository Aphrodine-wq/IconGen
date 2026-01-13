I will fix the production crash by correctly installing the missing dependency and implement versioned export folders.

### **Phase 1: Fix "Module Not Found" Crash**
1.  **Root Cause**: `electron-squirrel-startup` is required at runtime (in `main.ts`) but is likely missing or in `devDependencies`.
2.  **Fix**: Install `electron-squirrel-startup` as a production dependency.

### **Phase 2: Versioned Exports**
1.  **Logic**: Modify `ExportManager.ts` to automatically detect existing exports.
2.  **Implementation**:
    *   When exporting, instead of just `IconSet`, checking for `IconSet_v1`, `IconSet_v2`, etc.
    *   Create the next available version folder automatically.
    *   Update the success message to show which version was created (e.g., "Exported to IconSet_v3").

### **Verification**
*   **Build**: Verify `package.json` has `electron-squirrel-startup` in `dependencies`.
*   **Export**: Run the export twice and verify two distinct folders are created (e.g., `.../IconSet_v1` and `.../IconSet_v2`).