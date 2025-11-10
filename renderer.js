const { ipcRenderer } = require('electron');
const fs = require('fs');
const path = require('path');

// State management
let state = {
    sourcePath: '',
    targetPath: '',
    isCopying: false,
    isPaused: false,
    files: [],
    logEntries: [],
    lastSummary: null
};

// DOM Elements
const sourceInput = document.getElementById('sourceInput');
const targetInput = document.getElementById('targetInput');
const sourceBtn = document.getElementById('sourceBtn');
const targetBtn = document.getElementById('targetBtn');
const actionBtn = document.getElementById('actionBtn');
const actionText = document.getElementById('actionText');
const actionIcon = document.getElementById('actionIcon');
const fileList = document.getElementById('fileList');
const progressSection = document.querySelector('.progress-section');
const progressTitle = document.querySelector('.progress-title');
const viewSummaryBtn = document.getElementById('viewSummaryBtn');
const settingsBtn = document.getElementById('settingsBtn');
const settingsModal = document.getElementById('settingsModal');
const settingsCloseBtn = document.getElementById('settingsCloseBtn');
const settingsDoneBtn = document.getElementById('settingsDoneBtn');
const darkModeToggle = document.getElementById('darkModeToggle');
const completionModal = document.getElementById('completionModal');
const completionCloseBtn = document.getElementById('completionCloseBtn');
const completionCloseBtn2 = document.getElementById('completionCloseBtn2');
const viewLogBtn = document.getElementById('viewLogBtn');
const logModal = document.getElementById('logModal');
const logCloseBtn = document.getElementById('logCloseBtn');
const logCloseBtn2 = document.getElementById('logCloseBtn2');
const logContent = document.getElementById('logContent');
const errorModal = document.getElementById('errorModal');
const errorModalTitle = document.getElementById('errorModalTitle');
const errorModalMessage = document.getElementById('errorModalMessage');
const errorCloseBtn = document.getElementById('errorCloseBtn');
const errorOkBtn = document.getElementById('errorOkBtn');

// Initialize
function init() {
    loadTheme();
    setupEventListeners();
    initializeUI();
    addLogEntry('Application started', 'info');
}

function initializeUI() {
    // Disable button initially
    actionBtn.disabled = true;
    // Hide progress section initially
    if (progressSection) {
        progressSection.style.display = 'none';
    }
    // Update button state
    updateActionButtonState();
    // Update view summary button state
    updateViewSummaryButton();
    
    // Load dummy data for testing
    // loadDummyData(); // Disabled for production use
}

function loadDummyData() {
    // Show progress section
    if (progressSection) {
        progressSection.style.display = 'block';
    }
    
    // Populate with dummy files - mix of completed, errors, and various sizes
    state.files = [
        {
            path: '/Users/ashwinkumar.sharma/development/flutter/.DS_Store',
            name: '.DS_Store',
            totalBytes: 6144,
            bytesTransferred: 6144,
            status: 'done'
        },
        {
            path: '/Users/ashwinkumar.sharma/development/flutter/.ci.yaml',
            name: '.ci.yaml',
            totalBytes: 201687,
            bytesTransferred: 201687,
            status: 'done'
        },
        {
            path: '/Users/ashwinkumar.sharma/development/flutter/.git/FETCH_HEAD',
            name: 'FETCH_HEAD',
            totalBytes: 0,
            bytesTransferred: 0,
            status: 'done'
        },
        {
            path: '/Users/ashwinkumar.sharma/development/flutter/.git/HEAD',
            name: 'HEAD',
            totalBytes: 23,
            bytesTransferred: 23,
            status: 'done'
        },
        {
            path: '/Users/ashwinkumar.sharma/development/flutter/README.md',
            name: 'README.md',
            totalBytes: 5242880,
            bytesTransferred: 5242880,
            status: 'done'
        },
        {
            path: '/Users/ashwinkumar.sharma/development/flutter/package.json',
            name: 'package.json',
            totalBytes: 1024,
            bytesTransferred: 1024,
            status: 'done'
        },
        {
            path: '/Users/ashwinkumar.sharma/development/flutter/styles.css',
            name: 'styles.css',
            totalBytes: 1234567,
            bytesTransferred: 1234567,
            status: 'error',
            error: 'Permission denied'
        },
        {
            path: '/Users/ashwinkumar.sharma/development/flutter/src/main.js',
            name: 'main.js',
            totalBytes: 45678,
            bytesTransferred: 45678,
            status: 'done'
        },
        {
            path: '/Users/ashwinkumar.sharma/development/flutter/assets/image1.png',
            name: 'image1.png',
            totalBytes: 2048576,
            bytesTransferred: 2048576,
            status: 'done'
        },
        {
            path: '/Users/ashwinkumar.sharma/development/flutter/assets/image2.jpg',
            name: 'image2.jpg',
            totalBytes: 1536000,
            bytesTransferred: 752640, // ~49% progress
            status: 'in-progress'
        },
        {
            path: '/Users/ashwinkumar.sharma/development/flutter/config.json',
            name: 'config.json',
            totalBytes: 2048,
            bytesTransferred: 2048,
            status: 'done'
        },
        {
            path: '/Users/ashwinkumar.sharma/development/flutter/app.js',
            name: 'app.js',
            totalBytes: 98765,
            bytesTransferred: 0,
            status: 'error',
            error: 'Permission denied'
        }
    ];
    
    renderFileList();
    
    // Simulate copy completion after a short delay
    setTimeout(() => {
        // Calculate summary from dummy data
        const summary = {
            totalFiles: state.files.length,
            totalSize: state.files.reduce((sum, file) => sum + file.totalBytes, 0),
            successFiles: state.files.filter(file => file.status === 'done').length,
            errorFiles: state.files.filter(file => file.status === 'error').length,
            errors: state.files
                .filter(file => file.status === 'error')
                .map(file => ({
                    path: file.path,
                    message: file.error || 'Unknown error'
                }))
        };
        
        // Store the summary
        state.lastSummary = summary;
        
        // Reset copying state
        state.isCopying = false;
        state.isPaused = false;
        
        // Update view summary button state
        updateViewSummaryButton();
        
        // Show completion modal
        handleCopyComplete(summary);
    }, 1000);
}

function loadTheme() {
    const isDarkMode = localStorage.getItem('darkMode') === 'true';
    darkModeToggle.checked = isDarkMode;
    document.body.classList.toggle('dark-theme', isDarkMode);
}

function setupEventListeners() {
    // File selection
    sourceBtn.addEventListener('click', () => selectSource());
    targetBtn.addEventListener('click', () => selectTarget());
    
    // Action button
    actionBtn.addEventListener('click', handleActionClick);
    
    // View last summary button
    viewSummaryBtn.addEventListener('click', () => {
        if (state.lastSummary) {
            showCompletionModal(state.lastSummary);
        } else {
            alert('No summary available. Please complete a copy operation first.');
        }
    });
    
    // Settings modal
    settingsBtn.addEventListener('click', () => openModal(settingsModal));
    settingsCloseBtn.addEventListener('click', () => closeModal(settingsModal));
    settingsDoneBtn.addEventListener('click', () => closeModal(settingsModal));
    darkModeToggle.addEventListener('change', toggleDarkMode);
    
    // Completion modal
    completionCloseBtn.addEventListener('click', () => closeModal(completionModal));
    completionCloseBtn2.addEventListener('click', () => closeModal(completionModal));
    viewLogBtn.addEventListener('click', () => {
        closeModal(completionModal);
        openLogViewer();
    });
    
    // Log modal
    logCloseBtn.addEventListener('click', () => closeModal(logModal));
    logCloseBtn2.addEventListener('click', () => closeModal(logModal));
    
    // Error modal
    errorCloseBtn.addEventListener('click', () => closeModal(errorModal));
    errorOkBtn.addEventListener('click', () => closeModal(errorModal));
    
    // IPC listeners
    ipcRenderer.on('file-progress', (event, data) => {
        updateFileProgress(data);
    });
    
    ipcRenderer.on('copy-complete', (event, summary) => {
        handleCopyComplete(summary);
    });
    
    ipcRenderer.on('copy-error', (event, error) => {
        addLogEntry(`Error: ${error.message}`, 'error');
    });
}

// File selection
async function selectSource() {
    if (state.isCopying) return;
    
    try {
        const result = await ipcRenderer.invoke('select-source');
        if (result && result.length > 0) {
            // Store as array to support multiple selections
            state.sourcePath = result;
            // Display first path, or show count if multiple
            if (result.length === 1) {
                sourceInput.value = result[0];
            } else {
                sourceInput.value = `${result.length} items selected`;
            }
            addLogEntry(`Source selected: ${result.length} item(s)`, 'info');
            updateActionButtonState();
        }
    } catch (error) {
        addLogEntry(`Error selecting source: ${error.message}`, 'error');
    }
}

async function selectTarget() {
    if (state.isCopying) return;
    
    try {
        const result = await ipcRenderer.invoke('select-target');
        if (result) {
            state.targetPath = result;
            targetInput.value = state.targetPath;
            addLogEntry(`Target selected: ${state.targetPath}`, 'info');
            updateActionButtonState();
        }
    } catch (error) {
        addLogEntry(`Error selecting target: ${error.message}`, 'error');
    }
}

// Action button handler
function handleActionClick() {
    if (!state.isCopying && !state.isPaused) {
        startCopy();
    } else if (state.isCopying && !state.isPaused) {
        pauseCopy();
    } else if (state.isPaused) {
        resumeCopy();
    }
}

// Show error dialog
function showErrorDialog(title, message) {
    errorModalTitle.textContent = title;
    errorModalMessage.textContent = message;
    openModal(errorModal);
    addLogEntry(`Error: ${message}`, 'error');
}

// Validate that source paths exist
function validateSourceExists() {
    const sources = Array.isArray(state.sourcePath) ? state.sourcePath : [state.sourcePath];
    
    for (const source of sources) {
        try {
            // Check if source path exists
            if (!fs.existsSync(source)) {
                showErrorDialog(
                    'Source Not Found',
                    `The selected source path no longer exists:\n\n${source}\n\nIt may have been moved or deleted. Please select a new source.`
                );
                return false;
            }
        } catch (error) {
            showErrorDialog(
                'Source Access Error',
                `Cannot access the source path:\n\n${source}\n\nError: ${error.message}`
            );
            return false;
        }
    }
    
    return true;
}

// Validate that target path exists
function validateTargetExists() {
    const target = state.targetPath;
    
    try {
        // Check if target path exists
        if (!fs.existsSync(target)) {
            showErrorDialog(
                'Target Not Found',
                `The selected target folder no longer exists:\n\n${target}\n\nIt may have been moved or deleted. Please select a new target folder.`
            );
            return false;
        }
        
        // Check if target is a directory
        const stats = fs.statSync(target);
        if (!stats.isDirectory()) {
            showErrorDialog(
                'Invalid Target',
                `The target path must be a folder, not a file:\n\n${target}\n\nPlease select a folder as the target.`
            );
            return false;
        }
    } catch (error) {
        showErrorDialog(
            'Target Access Error',
            `Cannot access the target path:\n\n${target}\n\nError: ${error.message}`
        );
        return false;
    }
    
    return true;
}

// Check if source contains any files (recursively)
function hasFilesToCopy(sourcePath) {
    try {
        const stats = fs.statSync(sourcePath);
        
        // If it's a file, we have something to copy
        if (stats.isFile()) {
            return true;
        }
        
        // If it's a directory, check recursively
        if (stats.isDirectory()) {
            const entries = fs.readdirSync(sourcePath);
            
            // Empty directory
            if (entries.length === 0) {
                return false;
            }
            
            // Check each entry recursively
            for (const entry of entries) {
                const fullPath = path.join(sourcePath, entry);
                if (hasFilesToCopy(fullPath)) {
                    return true;
                }
            }
            
            // No files found in any subdirectories
            return false;
        }
        
        return false;
    } catch (error) {
        // If we can't access it, assume we can't copy from it
        return false;
    }
}

// Validate that source contains files to copy
function validateSourceHasFiles() {
    const sources = Array.isArray(state.sourcePath) ? state.sourcePath : [state.sourcePath];
    
    let hasAnyFiles = false;
    
    for (const source of sources) {
        if (hasFilesToCopy(source)) {
            hasAnyFiles = true;
            break;
        }
    }
    
    if (!hasAnyFiles) {
        showErrorDialog(
            'No Files to Copy',
            'The selected source is empty or contains no files. There is nothing to copy.\n\nPlease select a source that contains files.'
        );
        return false;
    }
    
    return true;
}

// Format bytes to human-readable size
function formatBytes(bytes, decimals = 2) {
    if (bytes === 0) return '0 B';
    
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
    
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}

// Validate disk space
async function validateDiskSpace() {
    const sources = Array.isArray(state.sourcePath) ? state.sourcePath : [state.sourcePath];
    const target = state.targetPath;
    
    try {
        addLogEntry('Checking disk space...', 'info');
        
        const result = await ipcRenderer.invoke('check-disk-space', {
            sources: sources,
            target: target
        });
        
        if (result.error) {
            // If we can't check disk space, log warning but allow copy to proceed
            addLogEntry(`Warning: Could not verify disk space - ${result.error}`, 'warning');
            return true;
        }
        
        if (result.hasEnoughSpace === false) {
            showErrorDialog(
                'Insufficient Disk Space',
                `There is not enough space on the target drive to complete this copy operation.\n\n` +
                `Required: ${formatBytes(result.totalSize)}\n` +
                `Available: ${formatBytes(result.availableSpace)}\n` +
                `Shortage: ${formatBytes(result.totalSize - result.availableSpace)}\n\n` +
                `Please free up space or select a different target location.`
            );
            return false;
        }
        
        if (result.hasEnoughSpace === true) {
            const percentUsed = ((result.totalSize / result.availableSpace) * 100).toFixed(1);
            addLogEntry(
                `Disk space check passed: ${formatBytes(result.totalSize)} required, ` +
                `${formatBytes(result.availableSpace)} available (${percentUsed}% of available space)`,
                'info'
            );
        }
        
        return true;
    } catch (error) {
        // If disk space check fails, log warning but allow copy to proceed
        addLogEntry(`Warning: Could not verify disk space - ${error.message}`, 'warning');
        return true;
    }
}

// Validate copy operation
function validateCopyOperation() {
    const sources = Array.isArray(state.sourcePath) ? state.sourcePath : [state.sourcePath];
    const target = state.targetPath;
    
    // Normalize target path for comparison
    const normalizedTarget = path.normalize(target);
    
    for (const source of sources) {
        const normalizedSource = path.normalize(source);
        
        // Case 1: Source and target are the same
        if (normalizedSource === normalizedTarget) {
            showErrorDialog(
                'Invalid Operation',
                'Source and target cannot be the same location. Please select a different target folder.'
            );
            return false;
        }
        
        // Case 2: Target is inside source (child folder)
        // Add path separator to ensure we're checking for directory containment
        const sourceWithSep = normalizedSource.endsWith(path.sep) 
            ? normalizedSource 
            : normalizedSource + path.sep;
        const targetWithSep = normalizedTarget.endsWith(path.sep) 
            ? normalizedTarget 
            : normalizedTarget + path.sep;
        
        if (targetWithSep.startsWith(sourceWithSep)) {
            showErrorDialog(
                'Invalid Operation',
                'Target folder cannot be inside the source folder. This would create an infinite recursive loop and fill up your disk.'
            );
            return false;
        }
    }
    
    return true;
}

async function startCopy() {
    if (!state.sourcePath || !state.targetPath) {
        showErrorDialog('Missing Selection', 'Please select both source and target locations');
        return;
    }
    
    // Validate that source paths still exist
    if (!validateSourceExists()) {
        return;
    }
    
    // Validate that target path exists
    if (!validateTargetExists()) {
        return;
    }
    
    // Validate that source contains files to copy
    if (!validateSourceHasFiles()) {
        return;
    }
    
    // Validate the copy operation
    if (!validateCopyOperation()) {
        return;
    }
    
    // Validate disk space (async)
    const hasSufficientSpace = await validateDiskSpace();
    if (!hasSufficientSpace) {
        return;
    }
    
    state.isCopying = true;
    state.isPaused = false;
    state.files = [];
    // Don't clear log entries - keep history
    
    // Show progress section when copy starts
    if (progressSection) {
        progressSection.style.display = 'block';
    }
    
    updateUIForCopying();
    addLogEntry('Copy operation started', 'info');
    
    // Ensure sourcePath is an array
    const sources = Array.isArray(state.sourcePath) ? state.sourcePath : [state.sourcePath];
    
    ipcRenderer.send('start-copy', {
        source: sources,
        target: state.targetPath
    });
}

function pauseCopy() {
    state.isPaused = true;
    updateActionButton('Resume Copy', 'play');
    ipcRenderer.send('pause-copy');
    addLogEntry('Copy operation paused', 'info');
}

function resumeCopy() {
    state.isPaused = false;
    updateActionButton('Pause Copy', 'pause');
    ipcRenderer.send('resume-copy');
    addLogEntry('Copy operation resumed', 'info');
}

function updateUIForCopying() {
    sourceInput.disabled = true;
    targetInput.disabled = true;
    sourceBtn.disabled = true;
    targetBtn.disabled = true;
    actionBtn.disabled = false; // Enable during copying
    updateActionButton('Pause Copy', 'pause');
}

function updateActionButtonState() {
    // Only enable button if both source and target are selected and not copying
    if (!state.isCopying && !state.isPaused) {
        const hasSource = state.sourcePath && (
            Array.isArray(state.sourcePath) 
                ? state.sourcePath.length > 0 
                : typeof state.sourcePath === 'string' && state.sourcePath.length > 0
        );
        const hasTarget = state.targetPath && typeof state.targetPath === 'string' && state.targetPath.length > 0;
        actionBtn.disabled = !(hasSource && hasTarget);
    }
}

function updateActionButton(text, iconType) {
    actionText.textContent = text;
    
    // Clear existing icon
    actionIcon.innerHTML = '';
    
    if (iconType === 'play') {
        actionIcon.innerHTML = '<polygon points="5 3 19 12 5 21 5 3"></polygon>';
    } else if (iconType === 'pause') {
        actionIcon.innerHTML = '<rect x="6" y="4" width="4" height="16"></rect><rect x="14" y="4" width="4" height="16"></rect>';
    }
}

// File progress updates
function updateFileProgress(data) {
    const { filePath, bytesTransferred, totalBytes, status, error, renamed, newName } = data;
    
    let fileItem = state.files.find(f => f.path === filePath);
    
    if (!fileItem) {
        fileItem = {
            path: filePath,
            name: path.basename(filePath),
            totalBytes: totalBytes,
            bytesTransferred: 0,
            status: 'not-started',
            renamed: false,
            newName: null
        };
        state.files.push(fileItem);
        renderFileList();
    }
    
    fileItem.bytesTransferred = bytesTransferred;
    fileItem.totalBytes = totalBytes;
    fileItem.status = status;
    fileItem.error = error;
    
    // Update rename information if provided
    if (renamed !== undefined) {
        fileItem.renamed = renamed;
        fileItem.newName = newName;
    }
    
    updateFileItemUI(fileItem);
    
    if (status === 'done') {
        if (fileItem.renamed) {
            addLogEntry(`Copied: ${filePath} → Renamed to: ${fileItem.newName}`, 'success');
        } else {
            addLogEntry(`Copied: ${filePath}`, 'success');
        }
    } else if (status === 'error') {
        addLogEntry(`Error copying ${filePath}: ${error}`, 'error');
    }
}

function updateFileItemUI(fileItem) {
    const itemElement = document.querySelector(`[data-file-path="${escapePath(fileItem.path)}"]`);
    if (!itemElement) {
        renderFileList();
        return;
    }
    
    const progressBar = itemElement.querySelector('.progress-bar');
    const statusBadge = itemElement.querySelector('.status-badge');
    const statusText = statusBadge.querySelector('.status-text');
    const statusIcon = statusBadge.querySelector('.status-icon');
    
    // Calculate percentage - if done or error, show 100%, otherwise calculate normally
    let percentage;
    if (fileItem.status === 'done' || fileItem.status === 'error') {
        percentage = 100;
    } else if (fileItem.totalBytes > 0) {
        percentage = (fileItem.bytesTransferred / fileItem.totalBytes) * 100;
    } else {
        percentage = 0;
    }
    
    progressBar.style.width = `${percentage}%`;
    
    // Update file size display
    const fileSizeElement = itemElement.querySelector('.file-size');
    if (fileSizeElement) {
        if (fileItem.status === 'in-progress' && fileItem.totalBytes > 0) {
            const transferred = formatBytes(fileItem.bytesTransferred);
            const total = formatBytes(fileItem.totalBytes);
            const pct = Math.round(percentage);
            fileSizeElement.textContent = `${transferred} / ${total} (${pct}%)`;
        } else {
            fileSizeElement.textContent = formatBytes(fileItem.totalBytes);
        }
    }
    
    // Update status badge
    statusBadge.className = `status-badge ${fileItem.status}`;
    
    if (fileItem.status === 'not-started') {
        statusText.textContent = 'Not Started';
        statusIcon.innerHTML = '';
    } else if (fileItem.status === 'in-progress') {
        statusText.textContent = 'In Progress';
        statusIcon.innerHTML = '<circle cx="12" cy="12" r="10"></circle>';
        itemElement.classList.add('in-progress');
        
        // Update rename info if file was renamed
        const fileMeta = itemElement.querySelector('.file-meta');
        const renameInfo = itemElement.querySelector('.file-rename-info');
        if (fileItem.renamed && fileItem.newName) {
            if (renameInfo) {
                renameInfo.textContent = `Saved as: ${fileItem.newName}`;
            } else if (fileMeta) {
                const renameMsg = document.createElement('div');
                renameMsg.className = 'file-rename-info';
                renameMsg.textContent = `Saved as: ${fileItem.newName}`;
                fileMeta.appendChild(renameMsg);
            }
        } else if (renameInfo) {
            renameInfo.remove();
        }
    } else if (fileItem.status === 'done') {
        statusText.textContent = 'Done';
        statusIcon.innerHTML = '<polyline points="20 6 9 17 4 12"></polyline>';
        itemElement.classList.remove('in-progress');
        
        // Update rename info if file was renamed
        const fileMeta = itemElement.querySelector('.file-meta');
        const renameInfo = itemElement.querySelector('.file-rename-info');
        if (fileItem.renamed && fileItem.newName) {
            if (renameInfo) {
                renameInfo.textContent = `Saved as: ${fileItem.newName}`;
            } else if (fileMeta) {
                const renameMsg = document.createElement('div');
                renameMsg.className = 'file-rename-info';
                renameMsg.textContent = `Saved as: ${fileItem.newName}`;
                fileMeta.appendChild(renameMsg);
            }
        } else if (renameInfo) {
            renameInfo.remove();
        }
    } else if (fileItem.status === 'error') {
        statusText.textContent = 'Error';
        statusIcon.innerHTML = '<line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line>';
        itemElement.classList.remove('in-progress');
        
        // Update error message if it exists
        const errorMessage = itemElement.querySelector('.file-error-message');
        if (fileItem.status === 'error' && fileItem.error) {
            if (errorMessage) {
                errorMessage.textContent = fileItem.error;
            } else if (fileMeta) {
                const errorMsg = document.createElement('div');
                errorMsg.className = 'file-error-message';
                errorMsg.textContent = fileItem.error;
                fileMeta.appendChild(errorMsg);
            }
        } else if (errorMessage) {
            errorMessage.remove();
        }
    }
    
    updateProgressTitle();
}

function updateProgressTitle() {
    if (!state.files.length) {
        progressTitle.textContent = 'File Transfer Progress';
        return;
    }
    
    const completedFiles = state.files.filter(f => f.status === 'done').length;
    const totalFiles = state.files.length;
    
    const totalBytes = state.files.reduce((sum, f) => sum + f.totalBytes, 0);
    const transferredBytes = state.files.reduce((sum, f) => sum + f.bytesTransferred, 0);
    
    const percentage = totalBytes > 0 ? Math.round((transferredBytes / totalBytes) * 100) : 0;
    
    progressTitle.textContent = `File Transfer Progress (${completedFiles}/${totalFiles} files - ${percentage}%)`;
}

function renderFileList() {
    fileList.innerHTML = '';
    
    state.files.forEach(file => {
        const fileItem = document.createElement('div');
        fileItem.className = 'file-item';
        fileItem.setAttribute('data-file-path', escapePath(file.path));
        
        // Calculate percentage - if done or error, show 100%, otherwise calculate normally
        let percentage;
        if (file.status === 'done' || file.status === 'error') {
            percentage = 100;
        } else if (file.totalBytes > 0) {
            percentage = (file.bytesTransferred / file.totalBytes) * 100;
        } else {
            percentage = 0;
        }
        
        // Format file size display - show detailed progress for in-progress files
        let fileSizeDisplay;
        if (file.status === 'in-progress' && file.totalBytes > 0) {
            const transferred = formatBytes(file.bytesTransferred);
            const total = formatBytes(file.totalBytes);
            const pct = Math.round(percentage);
            fileSizeDisplay = `${transferred} / ${total} (${pct}%)`;
        } else {
            fileSizeDisplay = formatBytes(file.totalBytes);
        }
        
        fileItem.innerHTML = `
            <div class="file-header">
                <div class="file-path">${escapeHtml(file.path)}</div>
                <div class="file-status">
                    <div class="status-badge ${file.status}">
                        <svg class="status-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            ${getStatusIcon(file.status)}
                        </svg>
                        <span class="status-text">${getStatusText(file.status)}</span>
                    </div>
                </div>
            </div>
            <div class="file-meta">
                <div class="file-size">${fileSizeDisplay}</div>
                ${file.status === 'error' && file.error ? `<div class="file-error-message">${escapeHtml(file.error)}</div>` : ''}
            </div>
            <div class="progress-bar-container">
                <div class="progress-bar" style="width: ${percentage}%"></div>
            </div>
        `;
        
        fileList.appendChild(fileItem);
    });
    
    updateProgressTitle();
}

function getStatusIcon(status) {
    switch (status) {
        case 'in-progress':
            return '<circle cx="12" cy="12" r="10"></circle>';
        case 'done':
            return '<polyline points="20 6 9 17 4 12"></polyline>';
        case 'error':
            return '<line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line>';
        default:
            return '';
    }
}

function getStatusText(status) {
    switch (status) {
        case 'not-started':
            return 'Not Started';
        case 'in-progress':
            return 'In Progress';
        case 'done':
            return 'Done';
        case 'error':
            return 'Error';
        default:
            return 'Unknown';
    }
}

// Copy complete handler
function handleCopyComplete(summary) {
    state.isCopying = false;
    state.isPaused = false;
    
    // Store the last summary
    state.lastSummary = summary;
    
    // Re-enable inputs
    sourceInput.disabled = false;
    targetInput.disabled = false;
    sourceBtn.disabled = false;
    targetBtn.disabled = false;
    
    // Keep progress section visible after completion
    // Progress section remains visible to show final status
    
    updateActionButton('Start Copy', 'play');
    updateActionButtonState(); // Update button state based on selections
    
    // Update view summary button state
    updateViewSummaryButton();
    
    // Show completion modal
    showCompletionModal(summary);
    addLogEntry('Copy operation completed', 'info');
}

function updateViewSummaryButton() {
    if (viewSummaryBtn) {
        viewSummaryBtn.disabled = !state.lastSummary;
        if (!state.lastSummary) {
            viewSummaryBtn.style.opacity = '0.5';
            viewSummaryBtn.style.cursor = 'not-allowed';
        } else {
            viewSummaryBtn.style.opacity = '1';
            viewSummaryBtn.style.cursor = 'pointer';
        }
    }
}

function showCompletionModal(summary) {
    document.getElementById('totalFiles').textContent = summary.totalFiles || 0;
    document.getElementById('totalSize').textContent = formatBytes(summary.totalSize || 0);
    document.getElementById('successFiles').textContent = `${summary.successFiles || 0} files`;
    document.getElementById('errorFiles').textContent = `${summary.errorFiles || 0} files`;
    
    // Log skipped symlinks if any
    if (summary.skippedSymlinks && summary.skippedSymlinks > 0) {
        addLogEntry(`Skipped ${summary.skippedSymlinks} symbolic link(s) for safety`, 'warning');
        if (summary.skippedSymlinkPaths && summary.skippedSymlinkPaths.length > 0) {
            summary.skippedSymlinkPaths.forEach(symlinkPath => {
                addLogEntry(`  - Skipped symlink: ${symlinkPath}`, 'warning');
            });
        }
    }
    
    const errorDetails = document.getElementById('errorDetails');
    const errorList = document.getElementById('errorList');
    
    if (summary.errors && summary.errors.length > 0) {
        errorDetails.style.display = 'block';
        errorList.innerHTML = '';
        
        summary.errors.forEach(error => {
            const errorItem = document.createElement('div');
            errorItem.className = 'error-item';
            errorItem.innerHTML = `
                <svg class="error-item-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <circle cx="12" cy="12" r="10"></circle>
                    <line x1="12" y1="8" x2="12" y2="12"></line>
                    <line x1="12" y1="16" x2="12.01" y2="16"></line>
                </svg>
                <div class="error-item-text">
                    <div>${escapeHtml(error.path)}</div>
                    <div class="error-item-message">${escapeHtml(error.message)}</div>
                </div>
            `;
            errorList.appendChild(errorItem);
        });
    } else {
        errorDetails.style.display = 'none';
    }
    
    openModal(completionModal);
}

// Modal functions
function openModal(modal) {
    modal.classList.add('active');
}

function closeModal(modal) {
    modal.classList.remove('active');
}

// Dark mode toggle
function toggleDarkMode() {
    const isDark = darkModeToggle.checked;
    document.body.classList.toggle('dark-theme', isDark);
    localStorage.setItem('darkMode', isDark);
    addLogEntry(`Theme changed to ${isDark ? 'dark' : 'light'}`, 'info');
}

// Log viewer
function openLogViewer() {
    logContent.innerHTML = '';
    state.logEntries.forEach(entry => {
        const logEntry = document.createElement('div');
        logEntry.className = `log-entry ${entry.type}`;
        const timestamp = new Date(entry.timestamp).toLocaleTimeString();
        logEntry.textContent = `[${timestamp}] ${entry.message}`;
        logContent.appendChild(logEntry);
    });
    openModal(logModal);
}

function addLogEntry(message, type = 'info') {
    const entry = {
        timestamp: new Date(),
        message,
        type
    };
    state.logEntries.push(entry);
    
    // Keep only last 1000 entries
    if (state.logEntries.length > 1000) {
        state.logEntries.shift();
    }
}

// Utility functions
function formatBytes(bytes) {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function escapePath(path) {
    return path.replace(/[^a-zA-Z0-9]/g, '_');
}

// Initialize on load
document.addEventListener('DOMContentLoaded', init);

