# ClockHover — Inline Time Zone Converter & Overlap Scrubber

> Highlight any time with a zone (e.g., `2:00 PM ET`, `14h30 CET`, `3:30 p.m. UTC+5:30`) to see your DST-accurate local time—plus a 24h Golden-Hour overlap scrubber across 24+ global cities.

**Manifest V3 (`v1.1.0`)** · Local-First · Zero Login · Zero Tracking

![ClockHover Preview](docs/preview.png)

## What It Can Do (Screenshots)

| 1. Inline Timezone Hover Pill | 2. Multi-Zone World Board |
| :---: | :---: |
| ![1. Inline Timezone Hover Pill](docs/01-overview.png)<br>_Highlight '2:00 PM EST' on any page to see instant local conversion._ | ![2. Multi-Zone World Board](docs/02-action.png)<br>_Compare pinned international hubs cleanly inside one compact board._ |

| 3. Meeting Time Scrubber (+4h) | 4. Pin/Remove Cities & Copy |
| :---: | :---: |
| ![3. Meeting Time Scrubber (+4h)](docs/03-controls.png)<br>_Drag the hour scrubber to align overlap windows across pinned cities._ | ![4. Pin/Remove Cities & Copy](docs/04-result.png)<br>_Copy overlapping meeting slots cleanly or reset cities._ |

## Overview
Highlight times on any webpage for DST-accurate local equivalents and scrub 24h meeting overlap across 20+ world cities. Built using `Toolbar Action Popup, Content Script Page Integration, Background Service Worker` with `chrome.storage.local` persistence and zero external dependencies.

## Features
- Instant Shadow DOM tooltip with click-to-copy and close (`×`) button, converting `PT/ET/CT/MT/UK/EU` dynamically via `Intl.DateTimeFormat` IANA zones (DST-accurate year-round!) plus `UTC±X`, `GMT±X`, `HKT`, `BRT`, `NZST`, `IST`, `JST`, `KST`, `SGT`, `AEST`, `14h30`, and `a.m./p.m.`
- Rejects invalid clock strings (`15:00 PM`) and computes source dates in the source timezone so `Tomorrow`/`Yesterday` tags are always accurate
- Interactive 24-hour Golden-Hour Overlap Scrubber with `:00/:30` Quick Snap, Reset Scrubber to Now (`0m`), `+1d`/`-1d` day-shift badges, and 1-click Copy Multi-Zone Meeting Times
- Searchable 24+ global IANA city picker + Reset Default Cities control
- Automatic open-tab injection on install/startup + 100% offline via native `Intl.DateTimeFormat`

## Reset & Data Controls
Dedicated recovery and reset actions are built into the UI so you can clear state cleanly at any point:

- `Defaults`
- `Now (0m)`

## Permissions & Privacy
**Permissions declared in `manifest.json`:** `storage, scripting`

- **`storage`**: Persists user preferences, rules, and local data inside `chrome.storage` without external servers.
- **`scripting`**: Injects local styles or reader/helper scripts into pages when requested.

- **Host access (`http://*/*, https://*/*`)**: Used solely for local DOM integration without sending page data off-device.

All data stays inside your browser profile. See [PRIVACY.md](PRIVACY.md).

## Install Locally (Developer Mode)
1. Clone or download this repository:
   ```bash
   git clone https://github.com/parthwagh9999/clockhover.git
   ```
2. Open Chrome and go to `chrome://extensions`.
3. Enable **Developer mode** in the top-right corner.
4. Click **Load unpacked** and select the cloned `clockhover` folder.

## Project Structure
```text
clockhover/
.gitignore
LICENSE.md
PRIVACY.md
README.md
background.js
manifest.json
content/
  clock_tooltip.js
docs/
  preview.png
  01-overview.png
  02-action.png
  03-controls.png
  04-result.png
icons/
  icon128.png
  icon16.png
  icon48.png
popup/
  popup.css
  popup.html
  popup.js
```

## License
Source-Available for **Personal, Non-Commercial Use Only**. See [LICENSE.md](LICENSE.md).
