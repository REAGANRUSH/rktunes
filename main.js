// Register Service Worker for PWA Installation support
if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js')
        .then(() => console.log("Service Worker Registered!"))
        .catch((err) => console.log("Service worker failed", err));
}

// Bulk Media Processing Selectors
const mediaBulkUpload = document.getElementById('media-bulk-upload');
const mainView = document.getElementById('main-view');
const searchToggle = document.getElementById('search-toggle');
const searchContainer = document.getElementById('search-container');
const searchInput = document.getElementById('search-input');
const tabButtons = document.querySelectorAll('.pill');

// Core Media Engine Element Instances
const corePlayer = document.getElementById('core-player');
const playPauseBtn = document.getElementById('play-pause-btn');
const nextTrackBtn = document.getElementById('next-track-btn');
const nowPlayingTitle = document.getElementById('now-playing-title');
const nowPlayingArtist = document.getElementById('now-playing-artist');

// Cinema Video Screen Element Toggles
const videoOverlay = document.getElementById('video-overlay');
const mainVideoPlayer = document.getElementById('main-video-player');
const closeVideoBtn = document.getElementById('close-video-btn');
const videoOverlayTitle = document.getElementById('video-overlay-title');

// Expanded Music Window Sheet UI Interfaces
const fullscreenPlayer = document.getElementById('fullscreen-player');
const openFullPlayerTrigger = document.getElementById('open-full-player-trigger');
const closeFullPlayerBtn = document.getElementById('close-full-player-btn');
const bigPlayPauseBtn = document.getElementById('big-play-pause-btn');
const prevBtn = document.getElementById('prev-btn');
const nextBtn = document.getElementById('next-btn');
const vinylDisc = document.getElementById('vinyl-disc');

const fullTrackTitle = document.getElementById('full-track-title');
const currentTimeLabel = document.getElementById('current-time-label');
const totalDurationLabel = document.getElementById('total-duration-label');
const progressFillLine = document.getElementById('progress-fill-line');
const progressBarClickArea = document.getElementById('progress-bar-click-area');

// Central App States
let masterQueueList = [];
let filteredMediaSet = [];
let currentTrackIndex = -1;
let currentActiveTab = 'songs';
let internalSearchFilter = '';

// Toggle Search Box UI Visibility
searchToggle.addEventListener('click', () => {
    searchContainer.classList.toggle('hidden');
    if (!searchContainer.classList.contains('hidden')) searchInput.focus();
});

// Process Multiple Chosen Native Files
mediaBulkUpload.addEventListener('change', (event) => {
    const fileListArray = Array.from(event.target.files);
    
    if (fileListArray.length > 0) {
        masterQueueList = fileListArray.filter(file => file.type.startsWith('audio/') || file.type.startsWith('video/')).map(file => {
            return {
                nativeBlob: file,
                title: file.name.replace(/\.[^/.]+$/, ""),
                type: file.type.startsWith('video/') ? 'video' : 'audio',
                artist: "Local Stream File",
                album: "Internal Media Collection",
                folder: "RK Hub Storage"
            };
        });
        filterAndRenderMasterWorkspace();
    }
});

// Sync Search Input Typing Metrics
searchInput.addEventListener('input', (e) => {
    internalSearchFilter = e.target.value.toLowerCase();
    filterAndRenderMasterWorkspace();
});

// Handle Navigation Bar Click Triggers
tabButtons.forEach(button => {
    button.addEventListener('click', () => {
        tabButtons.forEach(p => p.classList.remove('active'));
        button.classList.add('active');
        currentActiveTab = button.dataset.tab;
        filterAndRenderMasterWorkspace();
    });
});

// Render dynamic workspace views based on active selected tabs
function filterAndRenderMasterWorkspace() {
    mainView.innerHTML = '';

    // Search query resolution filter match checks
    let baseFiltered = masterQueueList.filter(item => item.title.toLowerCase().includes(internalSearchFilter));

    if (baseFiltered.length === 0 && masterQueueList.length > 0) {
        mainView.innerHTML = '<div class="empty-state"><p>No search results match your criteria.</p></div>';
        return;
    } else if (masterQueueList.length === 0) {
        mainView.innerHTML = '<div class="empty-state"><p>Tap the 📁 icon to load multiple music & video files from your device!</p></div>';
        return;
    }

    // Tab content executionRouter mapping
    if (currentActiveTab === 'songs') {
        filteredMediaSet = baseFiltered.filter(i => i.type === 'audio');
        renderSongRows(filteredMediaSet);
    } else if (currentActiveTab === 'videos') {
        filteredMediaSet = baseFiltered.filter(i => i.type === 'video');
        renderVideoGridTiles(filteredMediaSet);
    } else if (['folders', 'artists', 'albums'].includes(currentActiveTab)) {
        // Fallback layout generation mechanics mapped to standard list format frameworks
        const keyMap = { folders: 'folder', artists: 'artist', albums: 'album' };
        const icons = { folders: '📁', artists: '👤', albums: '💿' };
        renderGroupedMediaSets(baseFiltered, keyMap[currentActiveTab], icons[currentActiveTab]);
    } else if (currentActiveTab === 'playlists') {
        mainView.innerHTML = `
            <div class="list-layout">
                <div class="card-item"><div class="card-art">➕</div><div class="card-details"><h4 class="card-title">Add new</h4></div></div>
                <div class="card-item"><div class="card-art">❤️</div><div class="card-details"><h4 class="card-title">Liked songs</h4><p class="card-subtitle">Local choices</p></div></div>
            </div>`;
    }
}

function renderSongRows(songs) {
    if(songs.length === 0) { mainView.innerHTML = '<div class="empty-state"><p>No songs found.</p></div>'; return; }
    const container = document.createElement('div');
    container.className = 'list-layout';

    songs.forEach((song, idx) => {
        const itemRow = document.createElement('div');
        itemRow.className = 'card-item';
        itemRow.style.animationDelay = `${idx * 0.03}s`;
        itemRow.innerHTML = `
            <div class="card-art">🎵</div>
            <div class="card-details">
                <h4 class="card-title">${song.title}</h4>
                <p class="card-subtitle"><span class="badge">LYRICS</span> Local Track</p>
            </div>
        `;
        itemRow.addEventListener('click', () => initPlaybackSequence(song, songs));
        container.appendChild(itemRow);
    });
    mainView.appendChild(container);
}

function renderVideoGridTiles(videos) {
    if(videos.length === 0) { mainView.innerHTML = '<div class="empty-state"><p>No videos found.</p></div>'; return; }
    const tileGrid = document.createElement('div');
    tileGrid.className = 'grid-layout';

    videos.forEach((video) => {
        const gridCard = document.createElement('div');
        gridCard.className = 'video-card';
        gridCard.innerHTML = `
            <div class="video-thumbnail">🎬</div>
            <div class="video-meta">
                <h4 class="video-title">${video.title}</h4>
                <div class="video-info-tag">HD | Local Video</div>
            </div>
        `;
        gridCard.addEventListener('click', () => initPlaybackSequence(video, videos));
        tileGrid.appendChild(gridCard);
    });
    mainView.appendChild(tileGrid);
}

function renderGroupedMediaSets(set, separationKey, viewIcon) {
    const structuralGroups = set.reduce((groupAccumulator, obj) => {
        const groupIdentifier = obj[separationKey];
        if (!groupAccumulator[groupIdentifier]) groupAccumulator[groupIdentifier] = [];
        groupAccumulator[groupIdentifier].push(obj);
        return groupAccumulator;
    }, {});

    const dictionaryKeys = Object.keys(structuralGroups);
    if(dictionaryKeys.length === 0) { mainView.innerHTML = '<div class="empty-state"><p>No segmented groups located.</p></div>'; return; }

    const structuralContainer = document.createElement('div');
    structuralContainer.className = `list-layout ${separationKey === 'artist' ? 'artist-style' : ''}`;

    dictionaryKeys.forEach(name => {
        const structuralRow = document.createElement('div');
        structuralRow.className = 'card-item';
        structuralRow.innerHTML = `
            <div class="card-art">${viewIcon}</div>
            <div class="card-details">
                <h4 class="card-title">${name}</h4>
                <p class="card-subtitle">Media Package Collection</p>
            </div>
            <div class="track-count">${structuralGroups[name].length} files</div>
        `;
        structuralRow.addEventListener('click', () => initPlaybackSequence(structuralGroups[name][0], structuralGroups[name]));
        structuralContainer.appendChild(structuralRow);
    });
    mainView.appendChild(structuralContainer);
}

// Initial Core Routing Playback Mechanics
function initPlaybackSequence(selectedTarget, activeContextQueue) {
    // Synchronize indexing pointers with runtime execution context frames
    currentTrackIndex = activeContextQueue.findIndex(item => item.title === selectedTarget.title);
    filteredMediaSet = activeContextQueue;

    const runtimeVirtualURL = URL.createObjectURL(selectedTarget.nativeBlob);

    if (selectedTarget.type === 'video') {
        corePlayer.pause();
        syncPlaybackIconIndicators(false);
        
        videoOverlay.classList.remove('hidden');
        mainVideoPlayer.src = runtimeVirtualURL;
        videoOverlayTitle.textContent = selectedTarget.title;
        mainVideoPlayer.play();
    } else {
        corePlayer.src = runtimeVirtualURL;
        corePlayer.play();
        
        nowPlayingTitle.textContent = selectedTarget.title;
        nowPlayingArtist.textContent = selectedTarget.artist;
        fullTrackTitle.textContent = selectedTarget.title;
        
        syncPlaybackIconIndicators(true);
    }
}

// Global UI State Syncer for Playing/Paused toggles
function syncPlaybackIconIndicators(isPlaying) {
    if (isPlaying) {
        playPauseBtn.textContent = '⏸';
        bigPlayPauseBtn.textContent = '⏸';
        vinylDisc.classList.add('spinning');
    } else {
        playPauseBtn.textContent = '▶';
        bigPlayPauseBtn.textContent = '▶';
        vinylDisc.classList.remove('spinning');
    }
}

// Track Control Index Step Jumper Logic
function cycleTrackStepIndex(direction) {
    if (filteredMediaSet.length === 0 || currentTrackIndex === -1) return;

    currentTrackIndex += direction;
    // Loop boundary checks
    if (currentTrackIndex >= filteredMediaSet.length) currentTrackIndex = 0;
    if (currentTrackIndex < 0) currentTrackIndex = filteredMediaSet.length - 1;

    initPlaybackSequence(filteredMediaSet[currentTrackIndex], filteredMediaSet);
}

/* UI Panel Trigger Interrupter Controls */
openFullPlayerTrigger.addEventListener('click', () => { if(corePlayer.src) fullscreenPlayer.classList.remove('hidden'); });
closeFullPlayerBtn.addEventListener('click', () => fullscreenPlayer.classList.add('hidden'));

closeVideoBtn.addEventListener('click', () => {
    mainVideoPlayer.pause();
    mainVideoPlayer.src = '';
    videoOverlay.classList.add('hidden');
});

// Coordinate play state listeners
const fireTogglePlayAction = () => {
    if (!corePlayer.src) return;
    if (corePlayer.paused) {
        corePlayer.play();
        syncPlaybackIconIndicators(true);
    } else {
        corePlayer.pause();
        syncPlaybackIconIndicators(false);
    }
};

playPauseBtn.addEventListener('click', fireTogglePlayAction);
bigPlayPauseBtn.addEventListener('click', fireTogglePlayAction);

nextTrackBtn.addEventListener('click', () => cycleTrackStepIndex(1));
nextBtn.addEventListener('click', () => cycleTrackStepIndex(1));
prevBtn.addEventListener('click', () => cycleTrackStepIndex(-1));

corePlayer.addEventListener('ended', () => cycleTrackStepIndex(1));

/* Runtime Time-Update Scrubber Mechanics */
corePlayer.addEventListener('timeupdate', () => {
    const current = corePlayer.currentTime;
    const duration = corePlayer.duration || 0;

    // Build timeline percentage fills
    const progressPercentage = (current / duration) * 100 || 0;
    progressFillLine.style.width = `${progressPercentage}%`;

    currentTimeLabel.textContent = formatDurationTimestamp(current);
    totalDurationLabel.textContent = formatDurationTimestamp(duration);
});

// Process progress bar seek clicks
progressBarClickArea.addEventListener('click', (e) => {
    if (!corePlayer.src) return;
    const totalLineWidth = progressBarClickArea.clientWidth;
    const clickedHorizontalOffset = e.offsetX;
    const computedPercentageFactor = clickedHorizontalOffset / totalLineWidth;
    
    corePlayer.currentTime = computedPercentageFactor * corePlayer.duration;
});

function formatDurationTimestamp(totalSeconds) {
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = Math.floor(totalSeconds % 60);
    return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
}
