# Gentle Flag web app

A website for moderators and peer supporters, with three views: **Check posts**, **Moderator view** (a mockup mod queue with one-click support messages) and **How it works**. The models run in the browser, so checking text works even without the server; the server is only needed for tweet links. Paste a post, or a Reddit thread / subreddit / tweet link: every post and comment is checked by our three models, and the page shows how many may need attention, how stressed they read, which community they resemble, and the words behind each score.

**Live version:** https://gentle-flag.vercel.app (no install needed). Pasting posts and Reddit threads works there because the models run in the browser. Tweet and Reddit links need the local server below.

## Run it on any laptop
You need Python 3.9 or newer. You do not need Node, a GPU, an API key or an internet connection. The built website is already in the repo.

Mac or Linux:
```
git clone https://github.com/Abhinavxox/reddit-mental-health-timing.git
cd reddit-mental-health-timing/phase2/app
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
python backend/server.py
```

Windows (Command Prompt):
```
git clone https://github.com/Abhinavxox/reddit-mental-health-timing.git
cd reddit-mental-health-timing\phase2\app
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
python backend\server.py
```

Then open http://localhost:8000 in a browser. Stop the server with Ctrl+C.

If port 8000 is busy, run it on another one, for example `PORT=8011 python backend/server.py` (Windows: `set PORT=8011` first) and open that port instead.

Quick test: click **Crisis post** and then **Check**. Or click **A small thread**. You can also paste the whole file `samples/sample_thread.json` into the box, which is what a real Reddit thread looks like (see below).

## MentalRoBERTa mode (local only, optional)
The website has a **Model** switch: **Light** (the default, runs in the browser) or **MentalRoBERTa** (stronger text model, runs on the local server).

One-time setup (about 500 MB, kept on the laptop after that):
```
pip install -r requirements-roberta.txt
huggingface-cli login                        # a free Hugging Face token; accept the terms at huggingface.co/mental/mental-roberta-base
python ../tool/train_roberta_heads.py         # downloads the model once and trains the small classifier heads (a few minutes)
```
Then start the server as usual, click **Load MentalRoBERTa** (about 10 seconds, it stays in memory until you click Unload or stop the server), and switch the Model to MentalRoBERTa. Every check now uses it. The weights stay in `~/.cache/huggingface`, so after a restart you only click Load again; nothing is downloaded.

How it works: MentalRoBERTa is used as a frozen encoder (each post becomes 768 numbers) with small logistic-regression heads trained on the same data and splits as the light models. The "why" words come from removing one word at a time and seeing how much the crisis score drops. Results: `phase2/results/roberta_heads.md`.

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
- Not a diagnosis. Labels come from subreddits. On held-out authors the flag catches about 90% of SuicideWatch-style posts with 87% precision (see `phase2/results/system_eval.md`), and it can flag quotes, dark jokes or worried friends. A human always decides.
