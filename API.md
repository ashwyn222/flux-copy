# FluxCopy API Documentation

Internal API documentation for developers working on FluxCopy.

---

## Table of Contents

- [Architecture Overview](#architecture-overview)
- [Main Process (main.js)](#main-process-mainjs)
- [Renderer Process (renderer.js)](#renderer-process-rendererjs)
- [IPC Communication](#ipc-communication)
- [State Management](#state-management)
- [File Operations](#file-operations)
- [Error Handling](#error-handling)

---

## Architecture Overview

FluxCopy follows Electron's multi-process architecture:

```
┌─────────────────────────────────────┐
│         Main Process                │
│  (main.js - Node.js Backend)        │
│                                     │
│  - File system operations           │
│  - IPC handlers                     │
│  - Window management                │
│  - Copy operation logic             │
└──────────────┬──────────────────────┘
               │ IPC Communication
               │ (Events & Handlers)
┌──────────────▼──────────────────────┐
│      Renderer Process               │
│  (renderer.js - Browser Frontend)   │
│                                     │
│  - UI state management              │
│  - User interactions                │
│  - Progress updates                 │
│  - Visual rendering                 │
└─────────────────────────────────────┘
```

---

## Main Process (main.js)

The main process handles backend operations and file system access.

### Window Management

#### `createWindow()`
Creates the main application window.

```javascript
function createWindow()
```

**Behavior:**
- Sets window size (1200x800)
- Loads `index.html`
- Sets application icon (platform-specific)
- Opens DevTools in development mode

---

### IPC Handlers

#### `select-source`
Handles source file/folder selection.

```javascript
ipcMain.handle('select-source', async () => Promise<string[]>)
```

**Returns:** Array of selected file paths or `null`

**Properties:**
- Multiple selection enabled
- Supports both files and directories

---

#### `select-target`
Handles target folder selection.

```javascript
ipcMain.handle('select-target', async () => Promise<string>)
```

**Returns:** Selected folder path or `null`

**Properties:**
- Single directory selection only

---

#### `check-disk-space`
Validates available disk space.

```javascript
ipcMain.handle('check-disk-space', async (event, { sources, target }) => Promise<DiskSpaceResult>)
```

**Parameters:**
- `sources`: Array of source paths
- `target`: Target directory path

**Returns:**
```typescript
{
  totalSize: number,          // Total bytes needed
  availableSpace: number,     // Available bytes
  hasEnoughSpace: boolean,    // Whether space is sufficient
  error?: string              // Error message if check failed
}
```

---

#### `start-copy`
Initiates copy operation.

```javascript
ipcMain.on('start-copy', async (event, { source, target }) => void)
```

**Parameters:**
- `source`: Array of source paths
- `target`: Target directory path

**Sends Events:**
- `file-progress` - Progress updates
- `copy-complete` - Operation complete
- `copy-error` - Critical errors

---

### Core Functions

#### `performCopyOperation(sources, target)`
Main copy operation coordinator.

```javascript
async function performCopyOperation(sources: string[], target: string): Promise<void>
```

**Process:**
1. Validates sources (checks for symlinks)
2. Collects all files recursively
3. Calculates total size
4. Sends initial file list to UI
5. Copies files sequentially
6. Sends completion summary

**Returns Summary:**
```typescript
{
  totalFiles: number,
  totalSize: number,
  successFiles: number,
  errorFiles: number,
  errors: Array<{path: string, message: string}>,
  skippedSymlinks: number,
  skippedSymlinkPaths: string[]
}
```

---

#### `collectFilesRecursive(dir, baseDir, fileList, skippedSymlinks)`
Recursively collects files from a directory.

```javascript
async function collectFilesRecursive(
  dir: string,
  baseDir: string,
  fileList: Array<FileInfo>,
  skippedSymlinks: string[]
): Promise<void>
```

**Parameters:**
- `dir`: Current directory being scanned
- `baseDir`: Base directory for relative path calculation
- `fileList`: Array to populate with file information
- `skippedSymlinks`: Array to track skipped symlinks

**File Info Structure:**
```typescript
{
  sourcePath: string,      // Full source path
  relativePath: string,    // Relative path from base
  size: number            // File size in bytes
}
```

**Behavior:**
- Uses `fs.lstat()` to detect symlinks
- Skips symbolic links
- Recursively processes subdirectories
- Handles access errors gracefully

---

#### `copyFileWithProgress(sourcePath, targetPath, totalSize)`
Copies a single file with progress tracking.

```javascript
async function copyFileWithProgress(
  sourcePath: string,
  targetPath: string,
  totalSize: number
): Promise<void>
```

**Process:**
1. Creates read stream
2. Creates write stream
3. Pipes data with progress events
4. Sends progress updates to renderer
5. Resolves when complete

**Progress Events:**
- Sent every 64KB of data transferred
- Includes bytes transferred and total size

---

#### `getUniqueFilename(targetPath)`
Generates unique filename for conflicts.

```javascript
function getUniqueFilename(targetPath: string): string
```

**Logic:**
- Checks if file exists
- If exists, adds `_copy_N` suffix before extension
- Increments N until unique name found

**Examples:**
- `file.txt` → `file_copy_1.txt`
- `file_copy_1.txt` → `file_copy_2.txt`
- `document.tar.gz` → `document.tar_copy_1.gz`

---

#### `getUserFriendlyErrorMessage(error, filePath, operation)`
Converts error codes to user-friendly messages.

```javascript
function getUserFriendlyErrorMessage(
  error: Error,
  filePath: string,
  operation: string
): string
```

**Supported Error Codes:**
- `EACCES`/`EPERM` - Permission denied
- `ENOENT` - File not found
- `ENOSPC` - No space left
- `EBUSY` - File busy
- `EROFS` - Read-only filesystem
- And more...

---

#### `getAvailableDiskSpace(targetPath)`
Gets available disk space for a path.

```javascript
function getAvailableDiskSpace(targetPath: string): number | null
```

**Platform Support:**
- **macOS/Linux:** Uses `df` command
- **Windows:** Uses `wmic` command

**Returns:** Available bytes or `null` if check fails

---

#### `calculateTotalSize(sourcePaths)`
Calculates total size of sources.

```javascript
async function calculateTotalSize(sourcePaths: string[]): Promise<number>
```

**Returns:** Total size in bytes

---

## Renderer Process (renderer.js)

The renderer process manages UI and user interactions.

### State Management

#### Global State Object

```javascript
let state = {
  sourcePath: '',           // Selected source path(s)
  targetPath: '',           // Selected target path
  isCopying: false,         // Copy operation active
  isPaused: false,          // Operation paused
  files: [],                // Array of file progress data
  logEntries: [],           // Application log entries
  lastSummary: null         // Last operation summary
}
```

---

### Core Functions

#### `selectSource()`
Handles source selection.

```javascript
async function selectSource(): Promise<void>
```

**Process:**
1. Calls `select-source` IPC
2. Updates state with selected paths
3. Updates UI input field
4. Logs selection
5. Updates action button state

---

#### `selectTarget()`
Handles target selection.

```javascript
async function selectTarget(): Promise<void>
```

**Process:**
1. Calls `select-target` IPC
2. Updates state with selected path
3. Updates UI input field
4. Logs selection
5. Updates action button state

---

#### `startCopy()`
Initiates copy operation with validation.

```javascript
async function startCopy(): Promise<void>
```

**Validation Chain:**
1. ✅ Source & target selected
2. ✅ Source paths exist
3. ✅ Target path exists
4. ✅ Source contains files
5. ✅ Source ≠ target
6. ✅ Target not inside source
7. ✅ Sufficient disk space

If all validations pass:
- Shows progress section
- Updates UI state
- Sends `start-copy` IPC

---

#### Validation Functions

##### `validateSourceExists()`
```javascript
function validateSourceExists(): boolean
```

Checks if source files/folders still exist.

---

##### `validateTargetExists()`
```javascript
function validateTargetExists(): boolean
```

Checks if target folder exists and is a directory.

---

##### `validateSourceHasFiles()`
```javascript
function validateSourceHasFiles(): boolean
```

Recursively checks if source contains any files.

---

##### `validateCopyOperation()`
```javascript
function validateCopyOperation(): boolean
```

Validates:
- Source ≠ target
- Target not inside source

---

##### `validateDiskSpace()`
```javascript
async function validateDiskSpace(): Promise<boolean>
```

Calls `check-disk-space` IPC and validates result.

---

#### `updateFileProgress(data)`
Updates progress for a single file.

```javascript
function updateFileProgress(data: FileProgressData): void
```

**Data Structure:**
```typescript
{
  filePath: string,
  bytesTransferred: number,
  totalBytes: number,
  status: 'not-started' | 'in-progress' | 'done' | 'error',
  error?: string,
  renamed?: boolean,
  newName?: string
}
```

---

#### `showCompletionModal(summary)`
Displays operation completion summary.

```javascript
function showCompletionModal(summary: Summary): void
```

**Displays:**
- Total files and size
- Successful copies
- Errors with details
- Skipped symlinks (if any)

---

### Helper Functions

#### `formatBytes(bytes, decimals)`
Formats bytes to human-readable string.

```javascript
function formatBytes(bytes: number, decimals: number = 2): string
```

**Examples:**
- `1024` → `"1 KB"`
- `1536000` → `"1.46 MB"`
- `1073741824` → `"1 GB"`

---

#### `escapeHtml(text)`
Escapes HTML special characters.

```javascript
function escapeHtml(text: string): string
```

Prevents XSS when displaying user-provided text.

---

## IPC Communication

### Events from Main → Renderer

#### `file-progress`
Sent for each file progress update.

```javascript
mainWindow.webContents.send('file-progress', data)
```

---

#### `copy-complete`
Sent when copy operation finishes.

```javascript
mainWindow.webContents.send('copy-complete', summary)
```

---

#### `copy-error`
Sent when critical error occurs.

```javascript
mainWindow.webContents.send('copy-error', { message: string })
```

---

### Events from Renderer → Main

#### `start-copy`
Requests copy operation start.

```javascript
ipcRenderer.send('start-copy', { source, target })
```

---

#### `pause-copy`
Requests operation pause.

```javascript
ipcRenderer.send('pause-copy')
```

---

#### `resume-copy`
Requests operation resume.

```javascript
ipcRenderer.send('resume-copy')
```

---

## File Operations

### Copy Flow

```
1. User selects source/target
2. Click "Start Copy"
3. Renderer validates
4. Renderer sends start-copy IPC
5. Main collects files
6. Main sends file list (not-started)
7. Main copies files sequentially
   - Check for conflicts
   - Generate unique name if needed
   - Copy with progress
   - Send progress updates
8. Main sends copy-complete
9. Renderer shows summary
```

---

## Error Handling

### Error Categories

1. **Validation Errors** - Shown before operation starts
2. **Copy Errors** - File-specific errors during copy
3. **Critical Errors** - Operation-stopping errors

### Error Display

- **Modal dialogs** for validation errors
- **Inline messages** for file copy errors
- **Log entries** for all errors
- **Summary** at completion

---

## Testing Checklist

- [ ] Source selection works
- [ ] Target selection works
- [ ] All validations trigger correctly
- [ ] Copy progress updates
- [ ] Pause/resume works
- [ ] File conflicts handled
- [ ] Symlinks skipped
- [ ] Errors displayed correctly
- [ ] Disk space check works
- [ ] Completion summary accurate

---

For more information, see:
- [README.md](README.md) - User documentation
- [CONTRIBUTING.md](CONTRIBUTING.md) - Contribution guidelines
- [CHANGELOG.md](CHANGELOG.md) - Version history

