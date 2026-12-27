# Atelier & Apex

A responsive fashion, luxury and car news site built with React, TypeScript and Vite.

## Features
- Newest stories first, from The Guardian's Content API
- Latest, Fashion, Luxury and Cars tabs
- Debounced search and "Load more" pagination
- Auto refresh every 5 minutes while the tab is visible
- Request cancellation, loading, empty and error states
- Light and dark theme switch
- Magazine-style front page with a three-story hero
- Quick-view dialog
- Saved stories, kept in localStorage
- Skeleton loading cards

## Tools
- **Brand tracker:** monthly mentions for up to three brands, with chart and table
- **On this day:** fashion or motoring stories from any date
- **Trends:** most used topics in recent fashion stories
- **Guess the year:** headline quiz with scoring

## Structure
`src/pages` screens, `src/components` UI, `src/hooks` state, `src/lib` API client and tested helpers.

## Tests
`npm test`

## Run locally (Node 20 or newer)
1. Get a free developer key: https://open-platform.theguardian.com/access/
2. `cp .env.example .env` and paste in your key
3. `npm install`
4. `npm run dev`

## Deploy to GitHub Pages
1. In the repo, go to Settings > Secrets and variables > Actions and add `VITE_GUARDIAN_API_KEY`.
2. Go to Settings > Pages and set Source to **GitHub Actions**.
3. Push to `main`.

## Notes
- This is a front-end-only app, so the API key is visible in the deployed site's requests. A GitHub secret keeps it out of the repo, not out of the browser. A serverless proxy would hide it.
- The free key is for non-commercial use. Check The Guardian's terms before reusing this.
