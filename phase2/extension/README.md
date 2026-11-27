# Gentle Flag: browser extension (research prototype)

Marks Reddit posts that may need a moderator's attention, and shows *why*. Built on the Phase I Method A model.

What it does
- On reddit.com, adds a small badge to each post: which community the post resembles, how sure the model is, and the words that drove it.
- If the post contains explicit crisis words (for example "want to die"), the badge turns orange and links to 988 crisis resources (Canada and US).
- The popup (click the extension icon) lets you paste any text and see the scores for all six communities.

What it does not do
- It does not diagnose. It says which community a post resembles, based on the subreddit labels it was trained on.
- It never posts, votes, messages, or stores anything. The model runs inside the browser; no text leaves the computer.
- It uses no time features, because Phase I showed they do not help.

Install (Chrome or Edge)
1. Go to `chrome://extensions` and switch on Developer mode.
2. Click "Load unpacked" and choose this `phase2/extension` folder.
3. Open reddit.com, or click the extension icon and paste a post.

Files
- `model.json`: Method A exported by `phase2/tool/export_model.py` (20,000 strongest words, 1.3 MB).
- `model.js`: the same scoring as scikit-learn, in JavaScript. `node test_parity.js` checks it matches Python (max difference 0.0000 on the test posts).
- `content.js`: adds badges on Reddit pages. `popup.html`, `popup.js`: paste-and-check window.

Known limits (shown to users)
- Labels are communities, not diagnoses.
- mentalillness posts are often taken for depression (Phase I error analysis).
- The crisis check is a simple word list; it will miss indirect language and can flag quotes or jokes. A human always decides.
- Reddit changes its page layout often; the badge finder may need updating.
