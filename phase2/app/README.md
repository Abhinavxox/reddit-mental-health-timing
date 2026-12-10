# Gentle Flag web app

A website for moderators and peer supporters. Paste a post, or a Reddit thread / subreddit / tweet link: every post and comment is checked by our three models, and the page shows how many may need attention, how stressed they read, which community they resemble, and the words behind each score.

## Run it (laptop)
```
cd reddit-mental-health-timing
source .venv/bin/activate
pip install fastapi uvicorn httpx          # once
python phase2/app/backend/server.py
```
Open http://localhost:8000

## Reddit links
Reddit blocks anonymous scripts, so the app uses Reddit's official API:
1. Log in to Reddit, go to https://www.reddit.com/prefs/apps, click "create another app", choose **script**, any name, redirect uri `http://localhost:8000`.
2. Copy the id (under the app name) and the secret.
3. Start the server with them:
```
REDDIT_CLIENT_ID=xxxx REDDIT_CLIENT_SECRET=yyyy python phase2/app/backend/server.py
```
A thread link checks the post and all its comments (up to 300); a subreddit link checks the newest 50 posts.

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
- Not a diagnosis. Labels come from subreddits. The crisis model catches about 80% of SuicideWatch-style posts (93% precision on held-out authors) and can flag quotes or dark jokes. A human always decides.
