# Gentle Flag: browser extension (research prototype)

Marks Reddit posts that may need a moderator's attention, and shows *why*. Built on the Phase I Method A model.

What it does
- On reddit.com, adds a small badge to each post: which community the post resembles, how sure the model is, and the words that drove it.
- It also shows a **stress level** (model trained on Dreaddit, human stress labels) and checks for **crisis-like language** with a second model (trained to recognise r/SuicideWatch-style posts, tested on held-out authors: with the keyword list, catches about 90% at 87% precision, AUC 0.95). If that model or an explicit crisis phrase fires, the badge turns orange, shows the words that triggered it, and links to 988 crisis resources (Canada and US).
- The popup (click the extension icon) lets you paste any text and see the scores for all six communities.

Two models (choose in the popup)
- **Light (default):** runs inside the browser. Nothing leaves the computer.
- **MentalRoBERTa (this laptop):** the stronger model, run by the local Gentle Flag server. Start `python phase2/app/backend/server.py`, then in the popup choose MentalRoBERTa and click **Load it now** (or click Load on the website). Reload the Reddit page. Posts are sent only to `127.0.0.1:8000` on your own laptop. If the server is off, the extension falls back to the light model and says so in the corner box.

What it does not do
- It does not diagnose. It says which community a post resembles, based on the subreddit labels it was trained on.
- It never posts, votes, messages, or stores anything. The model runs inside the browser; no text leaves the computer.
- It uses no time features, because Phase I showed they do not help.

Install (Chrome or Edge)
1. Go to `chrome://extensions` and switch on Developer mode.
2. Click "Load unpacked" and choose this `phase2/extension` folder.
3. Open reddit.com, or click the extension icon and paste a post.
4. After updating the files, click the reload arrow on the extension card in `chrome://extensions`.

Files
- `model.json`: Method A exported by `phase2/tool/export_model.py` (20,000 strongest words, 1.3 MB).
- `stress.json`, `crisis.json`: exported by `phase2/tool/export_crisis.py` (0.4 MB each).
- `model.js`: the same scoring as scikit-learn, in JavaScript. `node test_parity.js` checks it matches Python for all three models (max difference 0.0000 on the test posts).
- `content.js`: adds badges on Reddit pages. `popup.html`, `popup.js`: paste-and-check window.

Known limits (shown to users)
- Labels are communities, not diagnoses.
- mentalillness posts are often taken for depression (Phase I error analysis).
- The crisis model learned from which community a post was in, not from expert risk ratings. It misses about 1 in 10 SuicideWatch-style posts and can flag quotes or dark jokes. A human always decides.
- The stress model is weak (Dreaddit test F1 0.75).
- Reddit changes its page layout often; the badge finder may need updating.
