# Phase II presentation: demo script (Fri Dec 11, 11:30, Ouellette 300)

## Before class (on the demo laptop)
Easiest: open https://gentle-flag.vercel.app. Everything in the demo below works there. Run it locally as a backup:

1. `git pull`
2. Start the app (steps in `phase2/app/README.md`):
   ```
   cd phase2/app
   source venv/bin/activate      # first time: python3 -m venv venv, then pip install -r requirements.txt
   python backend/server.py
   ```
3. Open http://localhost:8000 and click **Crisis post**, then **Check**. If you see "1 may need attention", it works.
4. Have `phase2/app/samples/sample_thread.json` open in a text editor, ready to copy.
5. Have `phase2/demo/Gentle_Flag_demo.mp4` open as a backup.
6. The app needs no internet. Only tweet links do.

## Slides and who presents (about 10 minutes)
| Slides | Topic | Who |
|---|---|---|
| 1 to 3 | Phase I findings and limits (why timing failed) | Abhinav, with Jacky on the explainability part |
| 4 | Timing tested properly: the late-night result | Sudesh |
| 5 to 6 | What Gentle Flag does, the AI inside | Abhinav |
| 7 | Architecture | Abhinav |
| 8 | Live demo | Zohaib (Abhinav as backup) |
| 9 | Baseline and ablation | Sudesh |
| 10 to 11 | Failures, risks, cost | Jacky (Xing), Jaskamal |

Change the names to whatever the group agrees.

## The live demo (2 minutes)
1. **One post.** Click **Crisis post**, then **Check**. Say: "It is flagged. Below the post are the words that caused it, so the moderator can see why."
2. **A whole thread.** Paste the contents of `sample_thread.json`, then **Check**. Say: "This is what a Reddit thread looks like when you add .json to its link. It checked six posts and comments and put the one that needs help first."
3. **A failure, shown on purpose.** Click **A small thread**, then **Check**. Point at "You matter. Please talk to someone tonight". Say: "This kind reply is flagged too, because it uses the same words. This is our main type of false alarm, and it is why a person always decides."
4. **Moderator view.** Click **Moderator view**. Say: "This is how it would look inside a mod queue: the posts that may need help come first, and one click opens an editable message with the 988 line."

If something breaks, play the video.

## Likely questions
- **Why not use MentalRoBERTa?** It was only 0.04 F1 better and needs a GPU. The linear models run in the browser in under 1 ms, keep the text on the moderator's machine, and show their words.
- **Where is the AI if it is "just logistic regression"?** We trained three models ourselves, on labelled data, tested them on new authors, and compared them with a keyword baseline. No outside AI API is used.
- **How good is it?** On new authors it catches 90% of crisis-style posts (keywords alone: 52%), with 87% precision on a half-and-half test set.
- **What happens in a real queue?** Crisis posts are rarer, so most flags would be false alarms (about 3 in 4 at 5% prevalence). It is acceptable because a person checks each one in seconds.
- **Why no time features?** Phase I showed they add nothing. In Phase II the only real effect was late-night posts being about 6% more negative, which is too small to help.
- **Does it work on Twitter?** No (AUC about 0.5). It would need tweets labelled one by one.
