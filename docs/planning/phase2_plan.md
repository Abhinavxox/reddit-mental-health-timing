# Phase II plan: when does timing matter, and a tool that helps

Group 2 · COMP 8790 · Phase II

Phase II has two parts:

- **Part A, research:** find out *why* timing did not help in Phase I, and test properly whether time relates to *how people feel* (COVID lockdown, payday, late nights).
- **Part B, tool:** build something that helps real people, for example a browser extension for moderators and peer supporters.

---

## Part A. Why timing did not help in Phase I

| Reason | What it means | How Phase II fixes it |
|---|---|---|
| Wrong target | We predicted *which subreddit*. Depressed and anxious people both post at night, so time cannot separate them. | Predict *distress* (how bad a post is), not the community. |
| No time zones | Reddit times are UTC. 2 a.m. UTC is evening in Canada, morning in India. | Use each user's *own* rhythm ("unusual hour for this person"), or users with a known region. |
| No users | The Kaggle file has no author column, so we could not see a person change. | Use the Low et al. Zenodo data (has authors) and later Pushshift or eRisk. |
| Wrong period | 2021 to 2022 misses the start of COVID, and three classes only start in Nov 2021. | Use Jan to Apr of 2018, 2019 and 2020 (Zenodo), with the 2020 lockdown in the middle. |
| Paydays differ | Many people in Canada and the US are paid every two weeks, not at month end. | Treat payday as a weak test; compare with r/personalfinance as a control. |
| No control group | All of Reddit gets busier at night and on weekends. | Compare mental-health subreddits with control subreddits (fitness, jokes, personalfinance). |

## Part A. Hypotheses (written before looking at the data)

- **H1, night:** posts written at an unusual late hour for that user show more distress than the same user's daytime posts.
- **H2, end of month:** money stress and distress rise in the last days of the month, more in mental-health communities than in controls.
- **H3, COVID:** after the lockdown (mid-March 2020), isolation, home and distress language rose in mental-health communities more than in the same weeks of 2019, and more than in control communities.
- **H4, prediction:** these better time features improve a *distress* or *user-risk* model, tested with the same bootstrap method as Phase I.

We report every hypothesis whether the answer is yes or no.

## Part A. Data

| Data | Has | Used for | Access |
|---|---|---|---|
| Low et al. 2020, Zenodo | author, day (no hour), 2018/2019/2020 Jan to Apr, ready-made features: sentiment, isolation, economic stress, suicidality, LIWC categories, control subreddits | H2, H3 (pilot done) | public, already downloaded |
| Kaggle Mental Disorders (Phase I) | hour (UTC), no author | descriptive only | already downloaded |
| Pushshift Reddit dumps (academic torrents) | author, exact time, many years | H1, H4 | public, large, needs filtering |
| CLEF eRisk | full user histories, times, clinical-style labels | H1, H4 at user level | data agreement (apply early) |
| Twitter/X | other platform, sometimes location | generalisation | API is paid now; use existing public datasets only if they keep timestamps and user ids |

## Part A. Measures

- **Distress per post:** VADER negative sentiment, suicidality, isolation and economic-stress word counts, LIWC sadness/anxiety/negative emotion (ready-made in the Zenodo data). Later: MentalRoBERTa fine-tuned on a labelled distress set (runs on Colab).
- **Time:** day of month, weekday, period (before / after lockdown), and for H1 the user's own usual posting hours.

## Part A. Methods

- **H3:** difference-in-differences. (2020 after lockdown minus 2020 before) minus (2019 same dates after minus before), for mental-health vs control subreddits, with bootstrap intervals.
- **H2:** end of month (days 25 to 31) vs mid-month (days 8 to 20), mental-health vs control, bootstrap intervals; then per-user comparison so each person is compared with themselves.
- **H1:** mixed-effects regression with one random effect per user (needs hourly data with authors).
- **H4:** same as Phase I: with vs without time features, replicates, paired bootstrap, McNemar.
- Keep the Phase I lessons: check for collection artefacts first, fit on train only, report intervals.

## Part B. The tool

**Idea: "Gentle Flag", a browser extension for moderators and peer supporters.**

What it does:
1. On a Reddit page, it scores each post with our best text model and quietly marks posts that look high-risk.
2. It shows *why*: the key words that drove the score (as in our "what the model looks at" analysis).
3. It shows crisis resources (for Canada: 988 Suicide Crisis Helpline) and a reminder that a human decides.
4. It never posts, messages or acts on its own. No data leaves the browser.

Why an extension: moderators already work in the browser, it needs no new website, and it can run the model locally for privacy.

How:
- Model: start with Method A (TF-IDF + logistic regression) exported to JSON so it runs in plain JavaScript in the browser; later a small transformer through ONNX if fast enough.
- Phase I finding applied: **no time features** in the tool, because they did not help.
- Known weak spot shown to users: mentalillness posts are often taken for depression.
- Alternatives if an extension is too much: a small web app (paste a post, see the score and the words), or a dashboard of community-level trends from Part A.

Ethics and safety (required):
- Labels are communities, not diagnoses; the tool says "may need attention", never a diagnosis.
- False alarms and misses are both harmful, so it ranks for a human, it does not decide.
- Privacy: runs locally, stores nothing, no usernames.
- Tested with a small usability check and an error analysis by class.

## Work split (proposal)

| Member | Part A | Part B |
|---|---|---|
| Abhinav (lead) | H3 and H4, coordination | model export, extension core |
| Sudesh Nimesha | statistics for all hypotheses | evaluation of the tool (error analysis) |
| Jaskamal | H2 (payday) | web app fallback |
| Zohaib Jawaid | distress measures, explanations | "why this was flagged" panel |
| Xing Liao | data: Pushshift/eRisk access and cleaning | ethics and safety report |

## Timeline (adjust to the course deadline)

| Week | Part A | Part B |
|---|---|---|
| 1 | pilot H2 and H3 on Zenodo (done, see below); apply for eRisk | design the extension; export Method A |
| 2 | H1 data (Pushshift filter); H3 with more controls | working extension on a test page |
| 3 | H1 and H4 | explanations panel, crisis resources, privacy check |
| 4 | write-up, figures | usability test, demo, ethics report |

## Compute

- Pilot H2 and H3: laptop, minutes.
- Distress scoring with MentalRoBERTa over hundreds of thousands of posts: Google Colab (same notebook setup as Phase I Method B).
- Extension: laptop.

## Pilot results

See `phase2/results/pilot_results.md` (filled in by `phase2/pilot_timing.py`).

### Pilot summary (Nov 27, 2026)
- H3 COVID: isolation language rose after lockdown in mental-health subreddits, but equally in control subreddits, so the change was society-wide, not a mental-health signal.
- H2 payday: no effect on any measure.
- H1 night: tested on a Hugging Face Reddit set with authors and exact times (151k posts, 2,408 authors with 5+ posts), using each person's own unusual hours: no effect.
- Distress model (Dreaddit, human stress labels) gives the same answers for H1, H2, H3. MentalRoBERTa version ready for Colab: `phase2/notebooks/distress_colab.ipynb`.
- Extension now adds a stress level and a crisis-language model (AUC 0.95, catches 80% at 93% precision on held-out authors).
- Part B: first working version of the Gentle Flag extension in `phase2/extension/` (model runs in the browser, matches Python exactly).
