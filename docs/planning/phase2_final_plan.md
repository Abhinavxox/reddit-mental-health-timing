# Phase II: what it is, what we show, what comes next

## In one sentence
Phase I showed that posting time did not help; Phase II explains **why**, tests timing the right way, and turns what we learned into **Gentle Flag**, a tool that helps moderators notice posts that may need help.

## Part 1. The research: why timing did not matter
| What went wrong in Phase I | How Phase II fixed it | What we found |
|---|---|---|
| We predicted which subreddit a post came from, not how the person feels | Measured distress: a stress model (Dreaddit), negative emotion, sadness, anxiety, "I/me" words | |
| Times were UTC, mixing time zones (Jacky) | Estimated each person's local time from their sleep gap | **Late nights (local): about 6% more negative.** Invisible in UTC |
| Month was a data-collection shortcut (Jacky's SHAP) | Compared each community only with itself; control communities | Models use time for under 3% of decisions |
| No users, short period | Low et al. data with authors, 2018 to 2020 | End of month, weekends: no effect. COVID gap: not robust |

**What we say:** "Timing failed because of how the question and data were set up. When we corrected for time zones and compared each person with themselves, a small real effect appeared: posts between midnight and 5 a.m. are about 6% more negative. Payday, weekends and COVID showed nothing reliable. The effect is too small to help a classifier, so the tool reads only the words."

**Twitter:** our Reddit models do not transfer (AUC about 0.5); the only labelled tweet set has user-level labels, so a model trained on it learns topics, not depression.

## Part 2. The tool: Gentle Flag
- **Website (React + Python):** paste a post, several posts, a whole Reddit thread (.json), or a tweet link. Shows how many may need attention, stress, which community they resemble, and the words behind each score.
- **Moderator view (mockup):** the mod queue sorted by who may need help first; one click opens a kind message with 988 resources that the moderator edits and sends; nothing happens automatically.
- **Browser extension:** the same notes directly on Reddit pages, with a summary box.
- **Demo video:** `Gentle_Flag_demo.mp4` (about 1 minute).

## How Reddit moderators would use it
1. Support communities get hundreds of posts a day and a few volunteer moderators. A post from someone in crisis can sit unseen for hours.
2. Gentle Flag moves posts that may need help to the top of the queue, so a moderator sees them first.
3. The moderator reads the post and the words that triggered the flag, and decides.
4. One click opens a kind, editable message with crisis resources.
5. It never removes, bans or replies on its own, and never shows usernames to anyone else.

## How it is good for the community
- Faster replies to people who may be in crisis.
- Less load on volunteer moderators: they read the most urgent posts first.
- Transparent: every flag shows its reasons, so moderators can trust or override it.
- Private: runs on the moderator's own device.

## Honest limits
- Not a diagnosis; labels come from subreddits.
- Misses about 1 in 5 crisis-style posts and can flag quotes, jokes or kind replies.
- Tested on Reddit only so far.

## Next steps
1. **Cross-platform:** find tweets labelled one by one and retrain on them (Reddit models do not transfer).
2. **Late-night effect at scale:** confirm the local-time result on more users (Pushshift) and follow users over time.
3. **Pilot with volunteer moderators** and ask what helps.
4. **Package as a Reddit mod tool** through Reddit's developer platform, so it runs inside the mod queue.
5. **Better crisis model** trained on expert-rated posts.

## Who shows what tomorrow
| Part | Who |
|---|---|
| Why timing failed and what we fixed | Abhinav, with Jacky (UTC and SHAP) |
| Results (COVID, payday, late nights) | Sudesh |
| Tool demo: website, moderator view | Zohaib (Abhinav as backup) |
| Twitter generalisation (if ready) | Sudesh and Jacky |
| Limits and ethics | Xing |
