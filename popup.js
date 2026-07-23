
document.addEventListener('DOMContentLoaded', () => {
    // Elements
    const inputs = {
        extensionEnabled: document.getElementById('extensionEnabled'),
        loopCount: document.getElementById('loopCount'),
        scrollDelay: document.getElementById('scrollDelay'),
        smartPause: document.getElementById('smartPause'),
        cleanMode: document.getElementById('cleanMode'),
        sessionLimit: document.getElementById('sessionLimit'),
        adSkip: document.getElementById('adSkip'),
        humanized: document.getElementById('humanized')
    };
    const totalScrolledDisplay = document.getElementById('totalScrolledValue');
    const saveBtn = document.getElementById('saveBtn');
    const status = document.getElementById('status');

    // Default Settings
    const defaultSettings = {
        extensionEnabled: true,
        loopsBeforeScroll: 1,
        scrollDelay: 0,
        smartPause: true,
        cleanMode: false,
        sessionLimit: 0,
        adSkip: true,
        humanized: false,
        totalScrolled: 0
    };

    // Load saved settings
    chrome.storage.local.get(Object.keys(defaultSettings), (result) => {
        // Merge with defaults in case of new installations/missing keys
        const settings = { ...defaultSettings, ...result };

        inputs.extensionEnabled.checked = settings.extensionEnabled;
        inputs.loopCount.value = settings.loopsBeforeScroll;
        inputs.scrollDelay.value = settings.scrollDelay;
        inputs.smartPause.checked = settings.smartPause;
        inputs.cleanMode.checked = settings.cleanMode;
        inputs.sessionLimit.value = settings.sessionLimit || ''; // Display empty for 0/unlimited if desired, or 0
        if (settings.sessionLimit === 0) inputs.sessionLimit.value = '';

        inputs.adSkip.checked = settings.adSkip;
        inputs.humanized.checked = settings.humanized;
        totalScrolledDisplay.textContent = settings.totalScrolled.toLocaleString();
    });

    // Save settings
    saveBtn.addEventListener('click', () => {
        const loops = parseInt(inputs.loopCount.value, 10);
        const delay = parseFloat(inputs.scrollDelay.value);
        const limit = parseInt(inputs.sessionLimit.value, 10) || 0; // Default to 0 if empty

        if (loops > 0 && delay >= 0 && limit >= 0) {
            const newSettings = {
                extensionEnabled: inputs.extensionEnabled.checked,
                loopsBeforeScroll: loops,
                scrollDelay: delay,
                smartPause: inputs.smartPause.checked,
                cleanMode: inputs.cleanMode.checked,
                sessionLimit: limit,
                adSkip: inputs.adSkip.checked,
                humanized: inputs.humanized.checked
            };

            chrome.storage.local.set(newSettings, () => {
                status.classList.add('show');
                setTimeout(() => {
                    status.classList.remove('show');
                    // Optional: Close window after save
                    setTimeout(() => window.close(), 300);
                }, 1000);
            });
        } else {
            // Simple validation feedback
            status.textContent = 'Invalid values!';
            status.style.color = 'red';
            status.classList.add('show');
            setTimeout(() => {
                status.classList.remove('show');
                status.textContent = 'Saved!';
                status.style.color = '#28a745';
            }, 2000);
        }
    });
});
