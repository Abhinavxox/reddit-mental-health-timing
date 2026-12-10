# Gentle Flag web app

A website for moderators and peer supporters, with three views: **Check posts**, **Moderator view** (a mockup mod queue with one-click support messages) and **How it works**. The models run in the browser, so checking text works even without the server; the server is only needed for tweet links. Paste a post, or a Reddit thread / subreddit / tweet link: every post and comment is checked by our three models, and the page shows how many may need attention, how stressed they read, which community they resemble, and the words behind each score.

## Run it (laptop)
```
cd reddit-mental-health-timing
source .venv/bin/activate
pip install fastapi uvicorn httpx          # once
python phase2/app/backend/server.py
```
Open http://localhost:8000

## Reddit without an API key
Reddit blocks scripts that are not logged in, so the website cannot read a Reddit link by itself. Two ways that need no key:
1. **Paste the thread:** open the thread in your own browser, add `.json` to the end of the address (for example `https://www.reddit.com/r/Anxiety/comments/abc123/title/.json`), select all, copy, and paste it into the "Paste text" box. The app finds the post and every comment and checks them all (up to 300). A subreddit page with `.json` works too (its newest posts).
2. **Use the browser extension** (`phase2/extension`) on the Reddit page itself: it notes every post and comment and shows a summary box in the corner.

If you do get a key later: create a "script" app at https://www.reddit.com/prefs/apps and start the server with `REDDIT_CLIENT_ID` and `REDDIT_CLIENT_SECRET` set; then Reddit links work directly.

You can also paste several posts separated by a blank line; each is checked on its own.

## Twitter/X links
Uses Twitter's public embed service: one tweet per link, no login. Replies are only shown to logged-in users, so they are not included.

## Change the frontend
```
cd phase2/app/frontend
npm install
npm run build        # or: npm run dev (with the backend running)
```

## Models
`backend/model.json`, `stress.json`, `crisis.json`, the same files as the browser extension (made by `phase2/tool/export_model.py` and `export_crisis.py`). `backend/scorer.py` gives the same scores as Python scikit-learn (checked against `phase2/tool/reference*.json`).

## Privacy and limits
- Usernames are never returned or shown; nothing is stored.
- Supportive replies ("please reach out, call 988") can be flagged, because they use the same words as crisis posts.
- Not a diagnosis. Labels come from subreddits. The crisis model catches about 80% of SuicideWatch-style posts (93% precision on held-out authors) and can flag quotes or dark jokes. A human always decides.
