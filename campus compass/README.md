# Campus Compass

A student-focused campus discovery web app for browsing upcoming tech events, saving favorites, finding teammates, and showcasing student-built projects.

> **Sample Data Notice:** All events, student profiles, and sample projects currently displayed in this repository are fictional placeholders created for learning.

---

## Project Structure (Stage 1)

```text
campus-compass/
├── README.md        # Setup instructions and stage progress
├── index.html       # Home page (hero weekly calendar preview, upcoming events, featured projects)
├── events.html      # All 12 sample events with search, interest filter UI, and bookmark buttons
├── saved.html       # Saved events page with helpful empty state
├── teammates.html   # 8 fictional student profiles with interest and skill filter UI
├── projects.html    # Featured Build to Ship Hackathon placeholder + 4 sample projects
└── css/
    └── styles.css   # Mobile-first responsive stylesheet with distinct category colors
```

---

## How to Run Locally (Stage 1)

Because Stage 1 uses pure HTML and CSS with no frameworks or build step, you have two easy ways to view it:

### Option 1: Open directly in your browser
1. Open the project folder (`campus-compass`).
2. Double-click `index.html` to open it in Chrome, Edge, or Firefox.

### Option 2: Run a local static server (recommended)
If you have **Node.js** installed:
```bash
cd campus-compass
npx serve .
```

Or if you have **Python** installed:
```bash
cd campus-compass
python -m http.server 8000
```
Then open the printed `localhost` URL in your browser.

Or if you have **VS Code**:
1. Install the **Live Server** extension.
2. Right-click `index.html` and choose **Open with Live Server**.

---

## Build Stages

- **Stage 1 (Current):** Responsive HTML & CSS pages (`index`, `events`, `saved`, `teammates`, `projects`).
- **Stage 2 (Next):** Separate `js/data.js`, combined search + interest filtering, `localStorage` bookmarks, and teammate filtering.
- **Stage 3 (Planned):** Event submission form with validation, Node.js/Express REST API, MongoDB persistence, `.env` config, and moderation status.
- **Stage 4 (Planned):** Visual polish, loading/empty/error states, and final mobile refinements.
