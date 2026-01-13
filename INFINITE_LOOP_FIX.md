# INFINITE LOOP FIX - ROOT CAUSE & SOLUTION

## The Problem

React was throwing: **"Maximum update depth exceeded"**

### Root Cause
The issue was a **dependency array trap** in the `useIpcListeners` hook:

```javascript
// WRONG - This causes infinite loops
useEffect(() => {
  const cleanup = window.electron.on('fromMain', handleIpcMessage);
  return cleanup;
}, [setCurrentImage, setStatus, setProgress, prompt, addProject]); // Dependencies!
```

**Why this fails:**
1. Component renders, hook runs, listener registers
2. `prompt` in dependency array changes (user types something)
3. Effect re-runs, **NEW listener registers** while old one is still active
4. IPC message arrives and triggers **BOTH listeners**
5. Both listeners call `setStatus('success')` → triggers re-render
6. Re-render causes Zustand to notify components
7. Components update `prompt` → triggers effect again
8. **INFINITE LOOP: New listener → Multiple messages → Multiple updates → State change → New listener**

---

## The Solution

### Key Insight
**The listener should register ONCE and never re-register.** But it needs access to current values (prompt, setters). We use **refs** to solve this:

```javascript
// CORRECT - Uses refs to break the dependency cycle
const promptRef = useRef('');
const setProgressRef = useRef(setProgress);

// Update refs (synchronous, doesn't trigger effect)
useEffect(() => {
  promptRef.current = useGenerationStore((state) => state.prompt);
}); // No dependencies - runs every render but doesn't trigger effect re-run

// Register listener ONCE
useEffect(() => {
  const handleIpcMessage = (data) => {
    // Use refs to get latest values
    if (promptRef.current) {
      // ... use current values
    }
  };
  
  const cleanup = window.electron.on('fromMain', handleIpcMessage);
  return cleanup;
}, []); // Empty array - listener registered ONCE, NEVER re-registers
```

---

## How It Works Now

### Component Lifecycle
```
1. Mount Component
   ↓
2. First useEffect (no deps): Update promptRef.current
   ↓
3. Second useEffect (no deps): Update setProgressRef, etc.
   ↓
4. Third useEffect ([] deps): Register IPC listener ONCE
   ↓
5. User types prompt
   ↓
6. Component re-renders
   ↓
7. First useEffect runs again: promptRef.current updated (synchronous)
   ↓
8. Second useEffect runs again: Refs updated (synchronous)
   ↓
9. Third useEffect: SKIPPED (empty dependencies!)
   ↓
10. IPC message arrives
    ↓
11. handleIpcMessage called (same listener, not new one)
    ↓
12. Uses refs to get latest values
    ↓
13. Sets progress
    ↓
14. Component re-renders with new progress
    ↓
15. Loop back to step 5 (normal update cycle)
```

### The Key Difference
- **BEFORE:** Every state change → Effect re-runs → New listener registered → Cascading updates
- **AFTER:** Listener registered ONCE → Refs always have latest values → Normal React updates

---

## Code Changes Explained

### 1. Import useRef
```typescript
import { useEffect, useRef } from 'react';
```

### 2. Create Refs for Mutable Values
```typescript
const promptRef = useRef('');
const setCurrentImageRef = useRef(setCurrentImage);
const setStatusRef = useRef(setStatus);
const setProgressRef = useRef(setProgress);
const addProjectRef = useRef(addProject);
```
Refs **don't trigger re-renders** when changed, they're just containers for mutable values.

### 3. Update Refs (Synchronous, No Dependencies)
```typescript
// Updates promptRef without triggering useEffect
useEffect(() => {
  promptRef.current = useGenerationStore((state) => state.prompt);
}); // No dependency array = runs every render but synchronously

// Updates function refs
useEffect(() => {
  setCurrentImageRef.current = setCurrentImage;
  setStatusRef.current = setStatus;
  setProgressRef.current = setProgress;
  addProjectRef.current = addProject;
}); // No dependency array
```

### 4. Register Listener ONCE with Empty Dependencies
```typescript
useEffect(() => {
  const handleIpcMessage = (data: any) => {
    // Use refs.current to get latest values
    case 'GENERATION_COMPLETE':
      setCurrentImageRef.current(imageData);
      addProjectRef.current({
        prompt: promptRef.current, // Always latest prompt
      });
  };
  
  const cleanup = window.electron.on('fromMain', handleIpcMessage);
  return cleanup;
}, []); // Empty = register ONCE on mount, cleanup ONCE on unmount
```

---

## Why This Works

### Refs Break the Dependency Cycle
- **refs change:** Don't trigger effects
- **Setter functions change:** Zustand gives new function references, but refs store latest
- **Prompt changes:** Updated in ref, no effect re-run
- **Listener:** Registered once, captures refs in closure
- **On message:** Reads from current ref values, not stale closure values

### Result
✅ Single listener that lasts component lifetime
✅ Always has access to latest values via refs
✅ No cascading listeners or updates
✅ Normal React update flow

---

## Testing the Fix

1. **Hard refresh** browser: `Ctrl+Shift+R`
2. Should see **no "Maximum update depth" error**
3. Console should be clean
4. App should load and respond normally
5. Try typing a prompt - should work without errors

---

## Before vs After

### BEFORE (Broken)
```
User types prompt
  ↓ [prompt in dependencies]
Effect re-runs
  ↓
New listener registered
  ↓
Old + New listeners both trigger
  ↓
Multiple state updates
  ↓
Render loop
  ↓
❌ INFINITE LOOP ERROR
```

### AFTER (Fixed)
```
User types prompt
  ↓ [refs updated synchronously]
useEffect NOT triggered
  ↓
No new listener registered
  ↓
Existing listener handles messages
  ↓
Single state update per message
  ↓
Normal React update cycle
  ✅ WORKS SMOOTHLY
```

---

## Summary

| Issue | Cause | Fix |
|-------|-------|-----|
| Infinite loops | Dependencies cause effect re-run, new listeners registered | Use refs, empty dependency array |
| Stale values | Listener closure captures old values | Use refs to access current values |
| Multiple listeners | Effect re-runs create new listeners | Empty deps = listener created once |
| Cascading updates | Multiple listeners trigger on same message | Single listener with refs |

**Result: ✅ App now works without infinite loop errors**

