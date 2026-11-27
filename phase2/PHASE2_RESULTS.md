# Phase II results, in simple words

## The question
In Phase I, adding *when* a post was written did not help an AI tell which mental-health community a post came from. In Phase II we asked a better question: **does time change how people feel?** We tested three ideas:

1. **COVID lockdown:** did people in mental-health communities write with more distress after lockdown started (mid-March 2020)?
2. **Payday:** are posts more stressed at the end of the month, before many people get paid?
3. **Late nights:** are posts written at an unusual late hour more distressed than the same person's normal posts?

We wrote these down before looking at the data, and we report every answer, yes or no.

## How we measured "distress"
- **Word counts:** how many words about isolation, money stress, suicide, home or sadness a post has (ready-made in the Low et al. data).
- **Sentiment:** how negative the words are (VADER).
- **A stress model:** we trained a small AI on Dreaddit, a set of Reddit posts that people labelled "stressed" or "not stressed". It gets 0.75 F1 on posts it never saw.

## How we made the tests fair
- **Control communities.** All of Reddit can change at once (busier at night, different during COVID). So we compared mental-health subreddits (depression, anxiety, bipolar, bpd, schizophrenia, mentalhealth, lonely) with normal ones (fitness, jokes, meditation, parenting, relationships).
- **Same community, same person.** Each subreddit is compared only with itself, and for late nights each person is compared only with themselves. This avoids the data trap we found in Phase I (the mix of posts changing over time).
- **Confidence intervals.** We resampled the people 1,000 times. If the interval includes 0, there is no real effect.

## Results

| Idea | Data | Answer |
|---|---|---|
| COVID lockdown | Low et al. Reddit data, Jan to Apr of 2018, 2019, 2020 (about 400,000 posts) | **Partly.** Isolation words went up by about half after lockdown, but just as much in fitness, jokes and parenting as in mental-health communities. Stress went slightly down everywhere. So lockdown changed how *everyone* wrote, not mental-health communities in particular. |
| Payday | same data, before lockdown | **No.** Nothing changed at the end of the month, in any measure. |
| Late nights | Hugging Face Reddit posts with exact times and authors (151,000 posts, 2,408 people with 5+ posts) | **No.** Posts at a person's unusual hour are no more stressed or negative than their usual posts. Even a 3% rise would have shown. |

## What it means
- Timing does not change how distressed mental-health posts are, at least not in a way we can see in the words.
- The one real time effect (more isolation language after lockdown) was shared by all of Reddit.
- This explains Phase I: if time does not change what people write, a model reading their words gains nothing from knowing the time.

## Limits
- We do not know anyone's time zone, so "late night" means "an hour unusual for that person".
- Word counts and a stress model are rough stand-ins for how someone really feels; labels are not diagnoses.
- Our data cover a few months per year and mostly 2021 for the late-night test.
- A stronger stress model (MentalRoBERTa) is ready to run on Colab: `phase2/notebooks/distress_colab.ipynb`.

## The tool: Gentle Flag
A browser extension for moderators and peer supporters. On Reddit it adds a small note to each post:
- which community the post resembles, and the words that decided it (for example "lamictal, manic" for bipolar);
- a stress level (low, medium, high);
- if the post has crisis-like language, an orange "may need attention" note with the trigger words and a link to 988 crisis resources.

How good the crisis check is: on posts by people it never saw, it catches 80% of SuicideWatch-style posts, and 93% of its flags are right.

What it never does: diagnose, post, message, store anything, or send text anywhere. It runs entirely in the browser, uses no time features (because time did not help), and a human always decides.

Files: results in `phase2/results/`, code in `phase2/`, extension in `phase2/extension/`, decisions D36 to D43 in `logs/decision_log.md`.
