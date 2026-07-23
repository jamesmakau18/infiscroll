# Chrome Web Store Listing — InfiScroll

> Last Updated: 2026-07-24

## Store Listing

**Extension Name**
InfiScroll

**Short Description**
Automatically scrolls YouTube Shorts, TikTok, and Instagram after a set number of loops.

**Detailed Description**
InfiScroll brings seamless, hands-free viewing to short-form video platforms including YouTube Shorts, TikTok, Facebook Reels, and Instagram Reels.

Whether you're eating, working, or just want to lean back, InfiScroll takes over the scroll for you.

Features:
- **Cross-Platform Support:** Works seamlessly on YouTube Shorts, TikTok, Instagram Reels, and Facebook Reels.
- **Auto-Scroll Mode:** Auto-scrolls to the next short after it finishes or loops a set number of times.
- **Smart Pause:** Detects when you are reading comments or looking at the description.
- **Ad Skip:** Automatically skips ads to keep the content flowing.
- **Session Limits:** Set a limit (e.g., 15 videos). Once reached, an overlay will pause the video to help you manage your viewing time.
- **Privacy First:** Your habits are your own. Everything is stored locally.

How to use:
1. Open the popup to set your Session Limit and Scroll Delay.
2. Go to any supported short-form video platform.
3. The extension tracks your session and auto-scrolls for you.
4. Toggle it quickly by pressing `Shift + D`.

*If you enjoy InfiScroll and want to support its development, you can buy me a coffee here: https://ko-fi.com/jamesmax118*

**Category**
Fun

**Single Purpose**
Automatically scrolls to the next video when watching short-form video platforms.

**Primary Language**
English


## Graphics & Assets

| Asset | Dimensions | Status | Filename |
|-------|-----------|--------|----------|
| Store Icon [REQUIRED] | 128×128 PNG | ✅ Ready | `icons/icon128.png` |
| Screenshot 1 [REQUIRED] | 1280×800 or 640×400 | ⬜ Not created | |
| Screenshot 2 [RECOMMENDED] | 1280×800 or 640×400 | ⬜ Not created | |
| Small Promo Tile [RECOMMENDED] | 440×280 | ⬜ Not created | |
| Marquee Promo Tile | 1400×560 | ⬜ Not created | |

### Screenshot Notes
- **Screenshot 1**: Show the extension popup open, highlighting the available settings (loop count, smart pause, ad skip) in its classic red theme.
- **Screenshot 2**: Show a clean view of a short-form video platform in action with a small toast notification ("InfiScroll On").


## Permissions Justification

| Permission | Type | Justification |
|------------|------|---------------|
| `storage` | permissions | Required to save user preferences such as session limits and delay settings locally on the user's device. |
| `scripting` | permissions | Required to inject the scrolling logic and the "Take a Break" overlay directly into the video feeds. |
| `activeTab` | permissions | Required to allow the extension to interface with the currently active tab without needing broader background permissions. |
| `*://*.youtube.com/*` | host_permissions | Required to access the YouTube DOM to trigger scroll events and pause videos for wellbeing limits. |
| `*://*.tiktok.com/*` | host_permissions | Required to access the TikTok DOM to trigger scroll events and pause videos for wellbeing limits. |
| `*://*.instagram.com/*` | host_permissions | Required to access the Instagram Reels DOM to trigger scroll events and pause videos for wellbeing limits. |
| `*://*.facebook.com/*` | host_permissions | Required to access the Facebook Reels DOM to trigger scroll events and pause videos for wellbeing limits. |


## Privacy & Data Use

### Data Collection

**Does the extension collect user data?** No

### Data Use Certification
- [x] Data is NOT sold to third parties
- [x] Data is NOT used for purposes unrelated to the extension's core functionality
- [x] Data is NOT used for creditworthiness or lending purposes


## Distribution

**Visibility**: Public
**Regions**: All regions
**Pricing**: Free


## Developer Info

**Publisher Name** 
[Your Publisher Name]

**Contact Email** 
[Your Email]


## Version History

| Version | Date | Changes | Status |
|---------|------|---------|--------|
| 2.0 | 2026-07-24 | Added multi-platform support (TikTok, Instagram, Facebook) and introduced session limit break overlays. | Draft |
