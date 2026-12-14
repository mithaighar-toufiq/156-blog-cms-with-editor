# #156 Blog CMS with Editor — Advanced

Built by MITHAIGHAR TOUFIQ

A complete offline blog content management system. Open `index.html` directly in a browser (file:// works). No server, no CDN, no external fonts or images.

## Features
- Post CRUD: create, edit, publish, unpublish, delete (deleting a post also removes its comments)
- Rich-text editor (contenteditable): bold, italic, underline, H2/H3 headings, blockquote, bullet and numbered lists, links (https/mailto only), clear formatting
- Drafts and published states with one-click toggle
- Categories and tags (deduplicated, max 8), author field
- Live search across title/body/tags, filter by status and category, sort by date, title, reading length or reads
- Reading view with reading-time estimate (200 words/minute), word count and read counter
- Comments: readers submit, comments stay pending until approved; moderation queue to approve, reject or delete across all posts
- Stats: total/published/draft posts, pending comments, total reads, total words
- Validation: title and body minimum lengths, comment name/text checks, inline error messages
- Safety: post HTML is sanitized to an allow-list of tags, event handlers and unsafe links are stripped, all user text is HTML-escaped when rendered
- Persistence: everything in localStorage; seed posts and comments are demo content, labelled as such in the UI

## Honest limits
- Single-browser demo CMS: no accounts, no server, no real publishing to the web, no image uploads.
- Read counts are local counters, not real analytics.
- Data lives in this browser only; clearing site data removes it.

## Files
- `index.html` — structure
- `style.css` — editorial paper-and-rust design, responsive
- `script.js` — all logic, zero dependencies

Built by MITHAIGHAR TOUFIQ
