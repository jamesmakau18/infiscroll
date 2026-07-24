// InfiScroll Content Script
let state = {
    enabled: true,
    loopTarget: 1,
    currentLoops: 0,
    scrollDelay: 0,
    smartPause: true,
    cleanMode: false,
    sessionLimit: 0,
    sessionCount: 0,
    adSkip: true,
    humanized: false,
    totalScrolled: 0,
    isSkippingAd: false
};

let currentVideo = null;
let wasNearEnd = false;
let scrollTimeout = null;

const Platforms = {
    YOUTUBE: 'youtube',
    TIKTOK: 'tiktok',
    INSTAGRAM: 'instagram',
    FACEBOOK: 'facebook'
};

const getPlatform = () => {
    const host = window.location.hostname;
    if (host.includes('youtube.com')) return Platforms.YOUTUBE;
    if (host.includes('tiktok.com')) return Platforms.TIKTOK;
    if (host.includes('instagram.com')) return Platforms.INSTAGRAM;
    if (host.includes('facebook.com')) return Platforms.FACEBOOK;
    return null;
};

const currentPlatform = getPlatform();

// Clean Mode Styles
const cleanModeStyle = document.createElement('style');
cleanModeStyle.textContent = `
    ytd-reel-video-renderer[is-active] .ytd-shorts-player-controls, 
    ytd-reel-video-renderer[is-active] .ytd-reel-player-header-renderer,
    ytd-reel-video-renderer[is-active] #overlay { 
        transition: opacity 0.3s;
        opacity: 0 !important; 
        pointer-events: none !important;
    }
`;
cleanModeStyle.id = 'infiscroll-clean-mode';

const applyCleanMode = () => {
    if (state.cleanMode) {
        if (!document.getElementById('infiscroll-clean-mode')) {
            document.head.appendChild(cleanModeStyle);
        }
    } else {
        const el = document.getElementById('infiscroll-clean-mode');
        if (el) el.remove();
    }
}

// Load settings
const loadSettings = () => {
    chrome.storage.local.get(['extensionEnabled', 'loopsBeforeScroll', 'scrollDelay', 'smartPause', 'cleanMode', 'sessionLimit', 'totalScrolled', 'adSkip', 'humanized'], (result) => {
        state.enabled = result.extensionEnabled !== false;
        state.loopTarget = result.loopsBeforeScroll || 1;
        state.scrollDelay = result.scrollDelay || 0;
        state.smartPause = result.smartPause !== false;
        state.cleanMode = result.cleanMode || false;
        state.sessionLimit = result.sessionLimit || 0;
        state.totalScrolled = result.totalScrolled || 0;
        state.adSkip = result.adSkip !== false;
        state.humanized = result.humanized || false;
        
        applyCleanMode();
    });
};

loadSettings();

chrome.storage.onChanged.addListener((changes) => {
    if (changes.extensionEnabled) state.enabled = changes.extensionEnabled.newValue;
    if (changes.loopsBeforeScroll) state.loopTarget = changes.loopsBeforeScroll.newValue;
    if (changes.scrollDelay) state.scrollDelay = changes.scrollDelay.newValue;
    if (changes.smartPause) state.smartPause = changes.smartPause.newValue;
    if (changes.sessionLimit) {
        state.sessionLimit = changes.sessionLimit.newValue;
        state.sessionCount = 0; // reset on change
    }
    if (changes.totalScrolled) state.totalScrolled = changes.totalScrolled.newValue;
    if (changes.adSkip) state.adSkip = changes.adSkip.newValue;
    if (changes.humanized) state.humanized = changes.humanized.newValue;
    if (changes.cleanMode) {
        state.cleanMode = changes.cleanMode.newValue;
        applyCleanMode();
    }
});

const getActiveVideo = () => {
    if (currentPlatform === Platforms.YOUTUBE) {
        let renderer = document.querySelector('ytd-reel-video-renderer[is-active]') || document.querySelector('ytd-reel-video-renderer[aria-hidden="false"]');
        if (renderer) return renderer.querySelector('video');
    }
    
    // Generic fallback for all platforms: Find the video that is actually playing
    const videos = document.querySelectorAll('video');
    for (let i = 0; i < videos.length; i++) {
        if (!videos[i].paused && videos[i].duration > 0 && videos[i].readyState > 2) {
            return videos[i];
        }
    }
    return null;
};

const showWellbeingBreak = () => {
    let overlay = document.getElementById('infiscroll-break');
    if (!overlay) {
        overlay = document.createElement('div');
        overlay.id = 'infiscroll-break';
        overlay.style.cssText = `
            position: fixed;
            top: 0; left: 0; width: 100vw; height: 100vh;
            background: rgba(0, 0, 0, 0.95);
            color: white;
            display: flex; flex-direction: column;
            align-items: center; justify-content: center;
            font-family: 'Segoe UI', sans-serif;
            z-index: 999999;
        `;
        
        const title = document.createElement('h1');
        title.textContent = "Session Limit Reached";
        title.style.fontSize = "32px";
        
        const subtitle = document.createElement('p');
        subtitle.textContent = "Take a mindful breath. You've watched your limit for this session.";
        subtitle.style.fontSize = "18px";
        
        const btn = document.createElement('button');
        btn.textContent = "Resume Scrolling (Not Recommended)";
        btn.style.cssText = "margin-top: 24px; padding: 12px 24px; background: #cc0000; color: white; border: none; border-radius: 8px; cursor: pointer; font-weight: bold; font-size: 14px;";
        btn.onclick = () => {
            overlay.style.display = 'none';
            state.sessionCount = 0;
        };
        
        overlay.appendChild(title);
        overlay.appendChild(subtitle);
        overlay.appendChild(btn);
        document.body.appendChild(overlay);
    }
    overlay.style.display = 'flex';
    
    // Pause any playing videos
    const videos = document.querySelectorAll('video');
    videos.forEach(v => {
        if (!v.paused) v.pause();
    });
};

let lastScrollTime = 0;

const performScroll = () => {
    const now = Date.now();
    if (now - lastScrollTime < 1000) {
        // Prevent double scrolling within 1 second (e.g. if 'ended' and 'timeupdate' both fire)
        return; 
    }
    lastScrollTime = now;

    let nextButton = null;

    if (currentPlatform === Platforms.YOUTUBE) {
        nextButton = document.querySelector('#navigation-button-down button') || 
                     document.querySelector('button[aria-label="Next video"]');
    } else if (currentPlatform === Platforms.TIKTOK) {
        nextButton = document.querySelector('[data-e2e="arrow-right"]');
    }

    if (nextButton) {
        nextButton.click();
    } else {
        // Fallback for Instagram, Facebook, and broken selectors
        const event = new KeyboardEvent('keydown', {
            key: 'ArrowDown',
            code: 'ArrowDown',
            keyCode: 40,
            bubbles: true,
            cancelable: true,
            view: window
        });
        const container = document.getElementById('shorts-container') || document.activeElement || document.body;
        container.dispatchEvent(event);
    }

    state.sessionCount++;
    state.totalScrolled++;
    chrome.storage.local.set({ totalScrolled: state.totalScrolled });
};

const scrollNext = () => {
    if (!state.enabled) return;

    // Smart Pause Check (YouTube specific for now)
    if (state.smartPause && currentPlatform === Platforms.YOUTUBE) {
        const activePanels = document.querySelectorAll('ytd-engagement-panel-section-list-renderer[visibility="ENGAGEMENT_PANEL_VISIBILITY_EXPANDED"]');
        if (activePanels.length > 0) return;
    }

    // Session Limit Check
    if (state.sessionLimit > 0 && state.sessionCount >= state.sessionLimit) {
        showWellbeingBreak();
        return;
    }

    if (scrollTimeout) clearTimeout(scrollTimeout);

    let delay = state.scrollDelay * 1000;
    if (state.humanized && delay > 0) {
        const variation = delay * 0.2;
        delay += (Math.random() * variation * 2) - variation;
        if (delay < 0) delay = 0;
    }

    if (delay > 0) {
        scrollTimeout = setTimeout(performScroll, delay);
    } else {
        performScroll();
    }
};

const onLoopDetected = () => {
    state.currentLoops++;
    if (state.currentLoops >= state.loopTarget) {
        scrollNext();
        state.currentLoops = 0;
    }
};

const checkForAd = () => {
    if (!state.adSkip) return false;

    if (currentPlatform === Platforms.YOUTUBE) {
        let activeRenderer = document.querySelector('ytd-reel-video-renderer[is-active]') || document.querySelector('ytd-reel-video-renderer[aria-hidden="false"]');
        if (!activeRenderer) return false;

        const isAd = activeRenderer.querySelector('.ytd-ad-slot-renderer') ||
            activeRenderer.querySelector('.ad-showing') ||
            activeRenderer.querySelector('ytd-ad-badge-renderer') ||
            (activeRenderer.querySelector('ytd-badge-supported-renderer') && activeRenderer.querySelector('ytd-badge-supported-renderer').textContent.includes('Sponsored')) ||
            activeRenderer.querySelector('[aria-label="Sponsored"]');

        return !!isAd;
    } else if (currentPlatform === Platforms.TIKTOK) {
        const adBadge = document.querySelector('[data-e2e="ad-badge"]');
        return !!adBadge;
    } else if (currentPlatform === Platforms.FACEBOOK || currentPlatform === Platforms.INSTAGRAM) {
        // FB and IG obfuscate classes, so we look for "Sponsored" text or aria-labels near the active video
        const activeVideo = getActiveVideo();
        if (activeVideo) {
            // Find a reasonable container (article for IG, or a few levels up for FB)
            const container = activeVideo.closest('article') || activeVideo.closest('[data-pagelet="Reels"]') || activeVideo.parentElement.parentElement.parentElement;
            if (container) {
                // Check for "Sponsored" anywhere in the text or as an aria-label
                const hasSponsoredText = container.textContent && container.textContent.includes('Sponsored');
                const hasSponsoredAria = !!container.querySelector('[aria-label="Sponsored"]');
                return hasSponsoredText || hasSponsoredAria;
            }
        }
    }
    
    return false;
};

const checkLoop = (e) => {
    const v = e.target;
    if (v.paused) return;

    // Continuous Ad Check
    if (checkForAd()) {
        if (!state.isSkippingAd) {
            console.log("InfiScroll: Ad detected mid-playback, skipping...");
            state.isSkippingAd = true;
            performScroll();
        }
        return;
    }

    const timeLeft = v.duration - v.currentTime;
    const NEAR_END_THRESHOLD = 0.5;
    const NEAR_START_THRESHOLD = 0.5;

    // For some platforms, duration might be Infinity (live) or NaN initially
    if (!isFinite(timeLeft)) return;

    if (timeLeft < NEAR_END_THRESHOLD) {
        wasNearEnd = true;
    } else if (v.currentTime < NEAR_START_THRESHOLD && wasNearEnd) {
        wasNearEnd = false;
        onLoopDetected();
    }
};

const setupVideoListener = (video) => {
    if (currentVideo === video) return;

    if (currentVideo) {
        currentVideo.removeEventListener('timeupdate', checkLoop);
        currentVideo.removeEventListener('ended', onLoopDetected);
    }

    currentVideo = video;
    state.currentLoops = 0;
    wasNearEnd = false;
    state.isSkippingAd = false; // Reset lock for new video

    video.addEventListener('timeupdate', checkLoop);
    video.addEventListener('ended', onLoopDetected);

    // Immediate Ad Check on video load
    if (checkForAd()) {
        console.log("InfiScroll: Ad detected on load, skipping...");
        state.isSkippingAd = true;
        setTimeout(performScroll, 500); // Skip faster if it's an ad
    }
};

// Initial check & polling fallback
const checkForVideo = () => {
    if (!state.enabled) return;
    const video = getActiveVideo();
    if (video && video !== currentVideo) {
        setupVideoListener(video);
    }
}
checkForVideo();
setInterval(checkForVideo, 1000);

// Global Shortcut Listener (Shift + D)
document.addEventListener('keydown', (e) => {
    if (e.shiftKey && (e.key === 'D' || e.key === 'd')) {
        state.enabled = !state.enabled;
        chrome.storage.local.set({ extensionEnabled: state.enabled });
        showToast(state.enabled ? 'InfiScroll On' : 'InfiScroll Off');
    }
});

const showToast = (message) => {
    let toast = document.getElementById('infiscroll-toast');
    if (!toast) {
        toast = document.createElement('div');
        toast.id = 'infiscroll-toast';
        toast.style.cssText = `
            position: fixed; top: 20px; right: 20px;
            background: rgba(204, 0, 0, 0.9);
            color: white; padding: 12px 20px;
            border-radius: 8px; font-family: sans-serif;
            font-weight: bold; z-index: 999999;
            pointer-events: none; transition: opacity 0.5s;
        `;
        document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.style.opacity = '1';
    setTimeout(() => { toast.style.opacity = '0'; }, 2000);
};
