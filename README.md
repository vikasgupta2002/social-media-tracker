# ContentTrack — Social Media Manager

A free, no-login platform to track social media work end to end:
**Plan, schedule, and track every post in one place.**

Built for Vikas Kumar Gupta (social media manager / video editor).

## Live
https://vikasgupta2002.github.io/social-media-tracker/

## Features
- **Log in / Sign up** — with profile image; each account has its own posts
- **Board view** — Idea → Planned → Editing → Ready → Scheduled → Published, with drag & drop
- **Calendar view** — month planning; click any date to add a post for that day
- **All Posts list** — searchable table of everything
- **Dashboard stats** — total, published, scheduled, planned, next 7 days, overdue
- **Next up** — upcoming posts at a glance
- **Per post:** title, client/brand, platforms (Instagram, Facebook, YouTube, LinkedIn, X, TikTok),
  content type, status, date & time, caption, hashtags, CTA keyword, published link, notes
- **Filters** — search, platform, client/brand, status
- **Import / Export** — JSON backup + import, CSV for Excel/Google Sheets
- **Duplicate & one-tap “Published”** marking

## Data & privacy
No server and no database. Your account (password stored hashed) and posts are stored in your own browser
(`localStorage`) on your device. Anyone with the link can open the tool,
but they cannot see your posts. Use **Export** regularly to keep a backup,
and **Import** to restore it or move to another device/browser.

## Tech
Plain HTML + CSS + JavaScript. No build step. Hosted free on GitHub Pages.
