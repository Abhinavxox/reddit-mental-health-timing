# Phase II presentation: who says what

Fri Dec 11, 11:30, Ouellette 300. About 10 minutes. Slides: `phase2/slides/Phase2_Gentle_Flag.pptx`. Live app: https://gentle-flag.vercel.app

| Slides | Topic | Who | Time |
|---|---|---|---|
| 1 | Title, team | Zohaib | 0:20 |
| 2 to 3 | Phase I findings and why timing failed | Jacky | 1:30 |
| 4 | Timing tested properly | Sudesh | 1:00 |
| 5 to 7 | The problem, the AI inside, architecture | Abhinav | 2:00 |
| 8 | Live demo | Abhinav | 2:00 |
| 9 | Baseline and ablation | Sudesh | 1:00 |
| 10 | Where it fails, risks | Jaskamal | 1:00 |
| 11 to 12 | Cost, next steps, questions | Zohaib | 1:00 |

## What to say (short, in your own words)

**Slide 1 (Zohaib).** "We are Group 2. In Phase I we asked if posting time helps detect mental-health posts. Today we show what we built from that."

**Slide 2 (Jacky).** "Phase I: time added at most 0.005 F1, the paper's gain did not reproduce, and the text model does the real work. MentalRoBERTa was best at 0.68."

**Slide 3 (Jacky).** "Why timing failed: we predicted the subreddit, not how people feel; times were UTC so hours mixed time zones; month leaked the label; and there were no authors. My explainability check showed time drives under 3% of decisions."

**Slide 4 (Sudesh).** "So we tested timing properly: each person's local time, each person compared with themselves. Late-night posts are about 6% more negative, which you only see in local time. Payday and weekends show nothing, COVID is not robust, and the models do not transfer to Twitter. The effect is too small to help, so our tool reads only the words."

**Slides 5 to 7 (Abhinav).** "Moderators get hundreds of posts a day. Gentle Flag puts the ones that may need help first and shows the words behind each flag. A person always decides. Inside are three models we trained: the community model from Phase I, a stress model, and a crisis model tested on new authors. We also built in MentalRoBERTa, the same model as Phase I. It is 500 MB and needs a GPU, so it runs only on the laptop as a second opinion; the light models are the default because they run anywhere, even in the browser. The pipeline: input, clean, three models, ranked queue, moderator."

**Slide 8, demo (Abhinav).**

1. Click **Crisis post**, then **Check**: "Flagged, and here is why."
2. Paste `sample_thread.json`, then **Check**: "A whole Reddit thread, the post that needs help is first."
3. Click **A small thread**, then **Check**, and point at the kind reply: "This gets flagged too. That is our main false alarm, and why a person decides."
4. Open **Moderator view**: "How it looks in a mod queue, with a one-click support message."
5. Only on the laptop (localhost:8000): click **Load MentalRoBERTa**, switch **Model** to it, and **Check** again: "Same posts, the bigger model, running on this laptop."

**Slide 9 (Sudesh).** "On posts from new authors, our flag catches 90% of crisis posts. A keyword list catches 52%. The crisis model is the part that matters. Stress alone is a poor flag."

**Slide 10 (Jaskamal).** "It fails on kind replies, worried friends and quiet posts with no crisis words. It is not a diagnosis. It runs on the moderator's device, hides usernames, shows its reasons and never acts on its own."

**Slides 11 to 12 (Zohaib).** "It takes under 1 ms per post, the models are 2 MB, there is no GPU and no API cost. Next: label tweets one by one, and test it with real moderators. Thank you, questions?"

## Before class
- Abhinav: open https://gentle-flag.vercel.app on the class computer, with the slides. Backup: local server, and the video `phase2/demo/Gentle_Flag_demo.mp4`.
- Everyone: update your log in `logs/` and read the report once.

## Likely questions (anyone can answer)
- **Why not MentalRoBERTa as the main model?** It is 500 MB and needs a GPU, so it cannot run in a browser, a website or an extension. In the tool it is close to TF-IDF on crisis (0.84 vs 0.88) and better on stress (0.80 vs 0.75). TF-IDF runs anywhere, privately, in under 1 ms, and shows its words, so it is the default and MentalRoBERTa is the laptop option.
- **Is logistic regression really AI?** We trained three models on labelled data, tested on new authors and compared with a baseline. No outside AI API.
- **In a real queue?** Crisis posts are rarer, so most flags would be false alarms. A person checks each one in seconds.
- **Why no time features?** Phase I showed they add nothing; the late-night effect is too small.
