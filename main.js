const { app, BrowserWindow, dialog, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs').promises;
const fsSync = require('fs');
const { execSync } = require('child_process');

// Set app name (fixes "Electron" hover text)
app.setName('FluxCopy');

let mainWindow;
let copyState = {
    isPaused: false,
    isCancelled: false,
    currentOperation: null
};

function createWindow() {
  // Set icon based on platform
  let iconPath;
  if (process.platform === 'darwin') {
    iconPath = path.join(__dirname, 'assets/icons/icon.icns');
  } else if (process.platform === 'win32') {
    iconPath = path.join(__dirname, 'assets/icons/icon.ico');
  } else {
    iconPath = path.join(__dirname, 'assets/icons/icon.png');
  }

  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    title: 'Flux Copy',
    icon: iconPath,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false
    }
  });

  mainWindow.loadFile('index.html');

  if (process.argv.includes('--dev')) {
    mainWindow.webContents.openDevTools();
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(() => {
  createWindow();
  setupIPC();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// IPC Handlers
// Get available disk space for a given path
function getAvailableDiskSpace(targetPath) {
  try {
    if (process.platform === 'win32') {
      // Windows: use wmic
      const drive = path.parse(targetPath).root;
      const output = execSync(`wmic logicaldisk where "DeviceID='${drive.replace('\\', '')}'" get FreeSpace`, { encoding: 'utf8' });
      const lines = output.trim().split('\n');
      if (lines.length > 1) {
        const freeSpace = parseInt(lines[1].trim());
        return isNaN(freeSpace) ? null : freeSpace;
      }
    } else {
      // macOS/Linux: use df
      const output = execSync(`df -k "${targetPath}"`, { encoding: 'utf8' });
      const lines = output.trim().split('\n');
      if (lines.length > 1) {
        // Parse the output: Filesystem 1K-blocks Used Available Capacity Mounted
        const parts = lines[1].split(/\s+/);
        const availableKB = parseInt(parts[3]);
        return isNaN(availableKB) ? null : availableKB * 1024; // Convert KB to bytes
      }
    }
  } catch (error) {
    console.error('Error checking disk space:', error);
  }
  return null;
}

// Calculate total size of files recursively
async function calculateTotalSize(sourcePaths) {
  let totalSize = 0;
  
  for (const sourcePath of sourcePaths) {
    try {
      const stats = await fs.stat(sourcePath);
      
      if (stats.isFile()) {
        totalSize += stats.size;
      } else if (stats.isDirectory()) {
        totalSize += await calculateDirectorySize(sourcePath);
      }
    } catch (error) {
      console.error(`Error calculating size for ${sourcePath}:`, error);
    }
  }
  
  return totalSize;
}

// Calculate size of a directory recursively
async function calculateDirectorySize(dirPath) {
  let size = 0;
  
  try {
    const entries = await fs.readdir(dirPath, { withFileTypes: true });
    
    for (const entry of entries) {
      const fullPath = path.join(dirPath, entry.name);
      
      if (entry.isFile()) {
        const stats = await fs.stat(fullPath);
        size += stats.size;
      } else if (entry.isDirectory()) {
        size += await calculateDirectorySize(fullPath);
      }
    }
  } catch (error) {
    console.error(`Error reading directory ${dirPath}:`, error);
  }
  
  return size;
}

function setupIPC() {
  // Select source (files or folders)
  ipcMain.handle('select-source', async () => {
    const result = await dialog.showOpenDialog(mainWindow, {
      properties: ['openFile', 'openDirectory', 'multiSelections'],
      title: 'Select Source Files or Folders'
    });
    
    if (!result.canceled && result.filePaths.length > 0) {
      return result.filePaths;
    }
    return null;
  });

  // Select target (folder only)
  ipcMain.handle('select-target', async () => {
    const result = await dialog.showOpenDialog(mainWindow, {
      properties: ['openDirectory'],
      title: 'Select Target Folder'
    });
    
    if (!result.canceled && result.filePaths.length > 0) {
      return result.filePaths[0];
    }
    return null;
  });

  // Check disk space
  ipcMain.handle('check-disk-space', async (event, { sources, target }) => {
    try {
      const sourcePaths = Array.isArray(sources) ? sources : [sources];
      
      // Calculate total size needed
      const totalSize = await calculateTotalSize(sourcePaths);
      
      // Get available space on target drive
      const availableSpace = getAvailableDiskSpace(target);
      
      return {
        totalSize,
        availableSpace,
        hasEnoughSpace: availableSpace !== null ? availableSpace > totalSize : null
      };
    } catch (error) {
      console.error('Error checking disk space:', error);
      return {
        totalSize: 0,
        availableSpace: null,
        hasEnoughSpace: null,
        error: error.message
      };
    }
  });

  // Start copy operation
  ipcMain.on('start-copy', async (event, { source, target }) => {
    copyState.isPaused = false;
    copyState.isCancelled = false;
    copyState.currentOperation = { source, target };
    
    try {
      // Handle both single path string and array of paths
      const sources = Array.isArray(source) ? source : [source];
      await performCopyOperation(sources, target);
    } catch (error) {
      event.sender.send('copy-error', { message: error.message });
    }
  });

  // Pause copy
  ipcMain.on('pause-copy', () => {
    copyState.isPaused = true;
  });

  // Resume copy
  ipcMain.on('resume-copy', () => {
    copyState.isPaused = false;
  });
}

// Convert error codes to user-friendly messages
function getUserFriendlyErrorMessage(error, filePath, operation = 'access') {
  const code = error.code;
  
  switch (code) {
    case 'EACCES':
    case 'EPERM':
      if (operation === 'read') {
        return `Permission denied: Cannot read this file. You may need administrator privileges or the file may be protected.`;
      } else if (operation === 'write') {
        return `Permission denied: Cannot write to this location. The destination may be read-only or you may need administrator privileges.`;
      }
      return `Permission denied: You don't have permission to ${operation} this file.`;
    
    case 'ENOENT':
      return `File not found: The file was deleted or moved during the copy operation.`;
    
    case 'ENOSPC':
      return `No space left on device: The destination drive is full.`;
    
    case 'EMFILE':
    case 'ENFILE':
      return `Too many open files: Try copying fewer files at once.`;
    
    case 'EBUSY':
      return `File is busy: The file is being used by another application. Close it and try again.`;
    
    case 'EROFS':
      return `Read-only file system: The destination is read-only and cannot be written to.`;
    
    case 'EEXIST':
      return `File already exists: A file with this name already exists at the destination.`;
    
    case 'EISDIR':
      return `Is a directory: Expected a file but found a directory.`;
    
    case 'ENOTDIR':
      return `Not a directory: Expected a directory but found a file.`;
    
    case 'EINVAL':
      return `Invalid operation: The file path or operation is invalid.`;
    
    case 'ENAMETOOLONG':
      return `File name too long: The file path exceeds the maximum length allowed by the file system.`;
    
    default:
      // Return original message if we don't have a specific handler
      return error.message || `Unknown error: ${code}`;
  }
}

// Generate unique filename if target already exists
function getUniqueFilename(targetPath) {
  // If file doesn't exist, return as is
  if (!fsSync.existsSync(targetPath)) {
    return targetPath;
  }
  
  const dir = path.dirname(targetPath);
  const fullName = path.basename(targetPath);
  
  // Find the last dot to separate name and extension
  const lastDotIndex = fullName.lastIndexOf('.');
  
  let nameWithoutExt;
  let ext;
  
  if (lastDotIndex > 0) {
    // File has an extension
    nameWithoutExt = fullName.substring(0, lastDotIndex);
    ext = fullName.substring(lastDotIndex); // includes the dot
  } else {
    // No extension (or file starts with dot, like .gitignore)
    nameWithoutExt = fullName;
    ext = '';
  }
  
  let counter = 1;
  let newPath;
  
  // Keep trying until we find a unique name
  while (true) {
    const newName = `${nameWithoutExt}_copy_${counter}${ext}`;
    newPath = path.join(dir, newName);
    
    if (!fsSync.existsSync(newPath)) {
      return newPath;
    }
    
    counter++;
  }
}

// Copy operation
async function performCopyOperation(sources, target) {
  const summary = {
    totalFiles: 0,
    totalSize: 0,
    successFiles: 0,
    errorFiles: 0,
    errors: [],
    skippedSymlinks: 0,
    skippedSymlinkPaths: []
  };

  try {
    // Collect all files to copy
    const filesToCopy = [];
    const skippedSymlinks = [];
    
    for (const src of sources) {
      try {
        // Check if source itself is a symlink
        const srcStats = await fs.lstat(src);
        if (srcStats.isSymbolicLink()) {
          console.log(`Skipping symbolic link (source): ${src}`);
          skippedSymlinks.push(src);
          continue;
        }
        
        const stats = await fs.stat(src);
        
        if (stats.isDirectory()) {
          // Collect all files in directory recursively
          // When copying folder contents, we copy everything inside, not the folder itself
          await collectFilesRecursive(src, src, filesToCopy, skippedSymlinks);
        } else {
          // Single file - copy directly to target
          filesToCopy.push({
            sourcePath: src,
            relativePath: path.basename(src),
            size: stats.size
          });
        }
      } catch (error) {
        // If we can't access a source, add it as an error with friendly message
        const friendlyMessage = getUserFriendlyErrorMessage(error, src, 'read');
        summary.errors.push({
          path: src,
          message: friendlyMessage
        });
      }
    }

    // Calculate total size
    summary.totalFiles = filesToCopy.length;
    summary.totalSize = filesToCopy.reduce((sum, file) => sum + file.size, 0);
    summary.skippedSymlinks = skippedSymlinks.length;
    summary.skippedSymlinkPaths = skippedSymlinks;

    // Ensure target directory exists
    await fs.mkdir(target, { recursive: true });

    // Send all files to UI first with not-started status
    for (const file of filesToCopy) {
      mainWindow.webContents.send('file-progress', {
        filePath: file.sourcePath,
        bytesTransferred: 0,
        totalBytes: file.size,
        status: 'not-started'
      });
    }

    // Copy each file
    for (const file of filesToCopy) {
      // Wait if paused
      while (copyState.isPaused && !copyState.isCancelled) {
        await new Promise(resolve => setTimeout(resolve, 100));
      }

      if (copyState.isCancelled) {
        break;
      }

      let targetPath = path.join(target, file.relativePath);
      const targetDir = path.dirname(targetPath);

      try {
        // Ensure target directory exists
        await fs.mkdir(targetDir, { recursive: true });
        
        // Check for conflicts and generate unique filename if needed
        const originalTargetPath = targetPath;
        targetPath = getUniqueFilename(targetPath);
        
        const wasRenamed = originalTargetPath !== targetPath;
        const finalFileName = path.basename(targetPath);

        // Send progress update - starting
        mainWindow.webContents.send('file-progress', {
          filePath: file.sourcePath,
          bytesTransferred: 0,
          totalBytes: file.size,
          status: 'in-progress',
          renamed: wasRenamed,
          newName: wasRenamed ? finalFileName : null
        });

        // Copy file with progress tracking
        await copyFileWithProgress(file.sourcePath, targetPath, file.size);

        // Send progress update - done
        mainWindow.webContents.send('file-progress', {
          filePath: file.sourcePath,
          bytesTransferred: file.size,
          totalBytes: file.size,
          status: 'done',
          renamed: wasRenamed,
          newName: wasRenamed ? finalFileName : null
        });

        summary.successFiles++;
      } catch (error) {
        // Convert to user-friendly error message
        const friendlyMessage = getUserFriendlyErrorMessage(error, file.sourcePath, 'copy');
        
        // Send progress update - error
        mainWindow.webContents.send('file-progress', {
          filePath: file.sourcePath,
          bytesTransferred: 0,
          totalBytes: file.size,
          status: 'error',
          error: friendlyMessage
        });

        summary.errorFiles++;
        summary.errors.push({
          path: file.sourcePath,
          message: friendlyMessage
        });
      }
    }

    // Send completion event
    mainWindow.webContents.send('copy-complete', summary);
  } catch (error) {
    mainWindow.webContents.send('copy-error', { message: error.message });
  }
}

// Collect files recursively from a directory
async function collectFilesRecursive(dir, baseDir, fileList, skippedSymlinks = []) {
  const entries = await fs.readdir(dir, { withFileTypes: true });

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    const relativePath = path.relative(baseDir, fullPath);

    try {
      // Use lstat to detect symlinks (doesn't follow them)
      const stats = await fs.lstat(fullPath);
      
      // Skip symbolic links
      if (stats.isSymbolicLink()) {
        console.log(`Skipping symbolic link: ${fullPath}`);
        skippedSymlinks.push(fullPath);
        continue;
      }

      if (stats.isDirectory()) {
        await collectFilesRecursive(fullPath, baseDir, fileList, skippedSymlinks);
      } else if (stats.isFile()) {
        fileList.push({
          sourcePath: fullPath,
          relativePath: relativePath,
          size: stats.size
        });
      }
    } catch (error) {
      // Skip files that can't be accessed during collection
      const friendlyMessage = getUserFriendlyErrorMessage(error, fullPath, 'read');
      console.error(`Error accessing file ${fullPath}: ${friendlyMessage}`);
    }
  }
}

// Copy file with progress tracking
async function copyFileWithProgress(sourcePath, targetPath, totalSize) {
  return new Promise((resolve, reject) => {
    const readStream = fsSync.createReadStream(sourcePath);
    const writeStream = fsSync.createWriteStream(targetPath);
    
    let bytesTransferred = 0;
    const chunkSize = 64 * 1024; // 64KB chunks for progress updates
    let lastProgressUpdate = 0;
    
    // Handle pause/resume
    const checkPause = () => {
      if (copyState.isPaused) {
        readStream.pause();
        writeStream.cork();
      } else {
        readStream.resume();
        writeStream.uncork();
      }
    };

    // Monitor pause state
    const pauseInterval = setInterval(() => {
      checkPause();
      if (copyState.isCancelled) {
        clearInterval(pauseInterval);
        readStream.destroy();
        writeStream.destroy();
        reject(new Error('Copy cancelled'));
      }
    }, 100);
    
    readStream.on('data', (chunk) => {
      if (copyState.isCancelled) {
        clearInterval(pauseInterval);
        readStream.destroy();
        writeStream.destroy();
        reject(new Error('Copy cancelled'));
        return;
      }

      bytesTransferred += chunk.length;
      
      // Send progress update every chunkSize bytes
      if (bytesTransferred - lastProgressUpdate >= chunkSize || bytesTransferred === totalSize) {
        lastProgressUpdate = bytesTransferred;
        mainWindow.webContents.send('file-progress', {
          filePath: sourcePath,
          bytesTransferred: bytesTransferred,
          totalBytes: totalSize,
          status: 'in-progress'
        });
      }
    });

    readStream.on('error', (error) => {
      clearInterval(pauseInterval);
      reject(error);
    });

    writeStream.on('error', (error) => {
      clearInterval(pauseInterval);
      reject(error);
    });

    writeStream.on('finish', () => {
      clearInterval(pauseInterval);
      resolve();
    });

    readStream.pipe(writeStream);
  });
}
