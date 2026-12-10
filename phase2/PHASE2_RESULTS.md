# Phase II: why timing did not matter, and what we found

## 1. What went wrong in Phase I

In Phase I we added posting time (hour, weekday, month) to three models and saw no real gain. We reported that, but we did not explain *why*. Looking back, the experiment could not have shown a timing effect, for four reasons:

| Problem | What it means | Evidence |
|---|---|---|
| **Wrong question** | We asked the model *which subreddit* a post came from. People in r/depression and r/anxiety post at the same times of day, so time cannot separate them. Time might change *how someone feels*, but we never measured that. | Time alone scored 0.15 macro F1, the same as guessing (0.145). |
| **UTC clock** | Reddit stores every time in UTC. 2 a.m. UTC is 9 p.m. in New York and 1 p.m. in Sydney, so "hour" mixes day and night from around the world. | Jacky's diagnostic: class shares are flat across UTC hours. |
| **A data-collection artefact** | In the Kaggle file, depression, bipolar and schizophrenia posts only start in Nov 2021, so "month" secretly tells the model which classes exist. The model used month as a shortcut, not as a real signal. | Jacky's SHAP case study: a depression post was labelled BPD mainly because it was posted in November. Month features crashed Method A to 0.25 on the 2021 to 2022 split. |
| **No people, only posts** | The Kaggle file has no author column, so we could not compare a person with themselves (for example, "posts later at night than usual"). | |

**Do the models even use time?** Jacky's explainability notebook checked all three models. Time features account for under 3% of the neural models' decisions, and shuffling the timestamps changes fewer than 1% of their predictions. TF-IDF leans on month only where the collection artefact lets it. So the models correctly learned that time carries almost nothing useful for this task.

## 2. What Phase II tested instead

We fixed each problem and asked a better question: **does time change how distressed people's posts are?**

- **Measure distress, not the community:** a stress model trained on Dreaddit (posts labelled stressed / not stressed by people; 0.75 F1), negative sentiment, and LIWC word categories linked to depression (sadness, anxiety, negative emotion, "I/me" words).
- **Fix the clock:** for late nights, each person is compared with **their own** usual posting hour, so time zones cancel out.
- **Use data with people and the right years:** Low et al. Reddit data (Jan to Apr 2018, 2019, 2020, with authors) and a Hugging Face Reddit set with exact times and authors.
- **Use control communities:** fitness, jokes, meditation, parenting, relationships. If something changes everywhere on Reddit, it is not a mental-health effect.
- **Compare each community only with itself**, and resample people 1,000 times for 95% intervals.

## 3. Results

| Idea | How we tested it | Answer |
|---|---|---|
| **Late nights, local time** | Estimated each person's time zone from their quietest 5 hours (assumed 2 to 7 a.m. local), then compared their midnight-to-5 a.m. posts with their 9 a.m.-to-9 p.m. posts. 608 people, 12,643 posts. | **Yes, small.** Night posts are about 6% more negative (VADER +0.007, interval 0.002 to 0.013). Stress is also slightly higher (+0.005, interval just touches 0). Negativity peaks around 3 a.m. local (figure `night_local_hour.png`). |
| Late nights, UTC clock | Same posts, UTC hours, or everyone assumed on US Eastern time | No effect. **The time-zone mix was hiding the effect**, which is exactly Jacky's point. |
| COVID lockdown | Mental-health vs control communities, after Mar 13 2020 vs same weeks of 2019 | Isolation words rose about 50%, but equally everywhere. Negative emotion: mental-health communities stayed negative while controls improved (+0.24), but **this does not hold up**: it disappears with 2018 as the baseline and when fitness, meditation or parenting is left out, and the weekly chart is noisy (`covid_weekly.png`). Not robust. |
| End of month | Days 25 to 31 vs days 8 to 20 | No effect on any measure. |
| Weekends, Mondays | Before lockdown | No effect in mental-health communities (control communities are slightly less negative at weekends). |

## 4. Does it hold on Twitter?
Data: `jingjietan/twitter-depression` (Hugging Face), 20,000 tweets labelled depressed / not depressed (labels come from the user, not the tweet). No timestamps, so the timing tests cannot be repeated there.

| Model | Test AUC (0.5 = guessing) |
|---|---|
| Our Reddit community model, P(depression) | 0.51 |
| Our Reddit stress model | 0.55 |
| Our Reddit crisis model | 0.46 |
| Same model type trained on tweets | 0.87 |

**Our Reddit models do not transfer to Twitter.** Tweets are about ten times shorter and use different words. The tweet-trained model looks strong, but its top words are band names, "vegan", "migraine", "trump" and "riverdale": it learned *who* tweets about *what*, because the labels belong to users, not tweets. So this dataset cannot measure real transfer either. A fair cross-platform test needs tweets labelled one by one.

## 5. What we can say
- Phase I failed to find a timing effect because of the setup: subreddit labels, UTC times, a collection artefact and no users.
- **When time zones are corrected and each person is compared with themselves, a small late-night effect appears: about 6% more negative language between midnight and 5 a.m.** It was invisible in UTC.
- Payday, weekends and Mondays show nothing. The COVID gap does not survive robustness checks.
- The effect is too small to help a classifier, which is why the tool reads only the words.
- Models trained on Reddit do not carry over to Twitter; a cross-platform tool needs platform-specific training data.

## 6. The tool
**Gentle Flag**, a website (React + Python) and a browser extension for moderators and peer supporters. Paste a post, or a Reddit thread or tweet link; it checks every post and comment and shows how many may need attention, how stressed they read, which community they resemble, and the words behind each score, with crisis resources. It uses no time features, because our research showed they do not help. See `phase2/app/README.md`.

Files: `phase2/results/` (all tables), `phase2/pilot_timing.py`, `phase2/h1_night.py`, `phase2/distress.py`, Jacky's notebook in `phase2/notebooks/`, decisions D36 to D43 in `logs/decision_log.md`.
