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

### COVID lockdown (after Mar 13, 2020, compared with the same weeks of 2019)
| Measure | Mental-health communities | Control communities | Difference |
|---|---|---|---|
| Negative-emotion words | no change (+0.06) | **fell** (-0.18) | **+0.24, real** (interval 0.01 to 0.45) |
| Isolation words | **rose** by about half (+0.10) | **rose** just as much (+0.11) | none |
| Stress (model) | fell slightly | fell slightly | none |
| Sadness, anxiety, "I/me" words | no change | no change | none |
| Posts per day | -12% | -16% | none |

**What it means:** during lockdown, ordinary communities became *less* negative while mental-health communities stayed just as negative, so the emotional gap between them widened. Isolation language rose everywhere, which reflects the lockdown itself, not a mental-health signal. This is the one place where time mattered, and it was a big real-world event, not the clock.

### End of the month (days 25 to 31 vs days 8 to 20, before lockdown)
No change in stress, money words, sadness or any other measure, in either group. Negative emotion in mental-health communities was slightly higher at month end (+0.12) but the interval includes 0. **Not supported.**

### Late nights (posts at an hour unusual for that person)
151,000 posts, 2,408 people with 5 or more posts. Unusual-hour posts are no more stressed or negative than the same person's usual posts, in all five communities. Even a 3% rise would have shown. **Not supported.**

## 4. What we can say
- Timing did not help in Phase I because of how the question and data were set up: subreddit labels, UTC times, a collection artefact, and no users.
- With those fixed, everyday timing (late nights, payday) still shows no effect on distress.
- A major event (COVID lockdown) did show an effect: mental-health communities stayed negative while everyone else became less negative.
- Caution: we tested about 10 measures per idea, so one "real" result could appear by chance. The COVID negative-emotion gap is suggestive and needs confirming on more years.

## 5. The tool
**Gentle Flag**, a website (React + Python) and a browser extension for moderators and peer supporters. Paste a post, or a Reddit thread or tweet link; it checks every post and comment and shows how many may need attention, how stressed they read, which community they resemble, and the words behind each score, with crisis resources. It uses no time features, because our research showed they do not help. See `phase2/app/README.md`.

Files: `phase2/results/` (all tables), `phase2/pilot_timing.py`, `phase2/h1_night.py`, `phase2/distress.py`, Jacky's notebook in `phase2/notebooks/`, decisions D36 to D43 in `logs/decision_log.md`.
