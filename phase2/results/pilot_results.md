# Phase II pilot results

Data: Low et al. 2020 (Zenodo), Jan to Apr of 2018, 2019, 2020. Posts by deleted users and posts under 5 words removed.
Intervals: 95% bootstrap over authors, 1000 resamples. "real" = the interval does not include 0.

## Posts used
|                                    |   2018 |   2019 |   2020 |
|:-----------------------------------|-------:|-------:|-------:|
| ('control', 'fitness')             |   3488 |  14161 |  10028 |
| ('control', 'jokes')               |      0 |   8176 |  26973 |
| ('control', 'meditation')          |   2204 |   2707 |   3706 |
| ('control', 'parenting')           |   3079 |   6372 |   7045 |
| ('control', 'relationships')       |  16744 |  24674 |  20766 |
| ('mental health', 'anxiety')       |   8585 |  13211 |  15895 |
| ('mental health', 'bipolarreddit') |    781 |    910 |   1368 |
| ('mental health', 'bpd')           |   2324 |   4988 |   5971 |
| ('mental health', 'depression')    |  24533 |  33551 |  38030 |
| ('mental health', 'lonely')        |   1314 |   2819 |   7951 |
| ('mental health', 'mentalhealth')  |   3358 |   9532 |  13510 |
| ('mental health', 'schizophrenia') |   1017 |   1550 |   1863 |

## H3 COVID: change after Mar 13, 2020, compared with the same dates in 2019 (difference-in-differences inside each subreddit, averaged; only subreddits with both years)
| outcome                    | group            |     did |   ci_low |   ci_high | real   | subreddits                                                                   |
|:---------------------------|:-----------------|--------:|---------:|----------:|:-------|:-----------------------------------------------------------------------------|
| negative sentiment         | mental health    | -0.0006 |  -0.0035 |    0.0024 | False  | anxiety, bipolarreddit, bpd, depression, lonely, mentalhealth, schizophrenia |
| negative sentiment         | control          | -0.0039 |  -0.0059 |   -0.0018 | True   | fitness, jokes, meditation, parenting, relationships                         |
| negative sentiment         | MH minus control |  0.0033 |  -0.0003 |    0.0072 | False  |                                                                              |
| isolation words /100       | mental health    |  0.0966 |   0.0486 |    0.146  | True   | anxiety, bipolarreddit, bpd, depression, lonely, mentalhealth, schizophrenia |
| isolation words /100       | control          |  0.1084 |   0.0946 |    0.1222 | True   | fitness, jokes, meditation, parenting, relationships                         |
| isolation words /100       | MH minus control | -0.0119 |  -0.0592 |    0.0395 | False  |                                                                              |
| economic stress words /100 | mental health    | -0.0438 |  -0.0732 |   -0.0151 | True   | anxiety, bipolarreddit, bpd, depression, lonely, mentalhealth, schizophrenia |
| economic stress words /100 | control          |  0.0268 |  -0.0033 |    0.057  | False  | fitness, jokes, meditation, parenting, relationships                         |
| economic stress words /100 | MH minus control | -0.0707 |  -0.1118 |   -0.0302 | True   |                                                                              |
| suicidality words /100     | mental health    | -0.0025 |  -0.0177 |    0.0116 | False  | anxiety, bipolarreddit, bpd, depression, lonely, mentalhealth, schizophrenia |
| suicidality words /100     | control          | -0.0039 |  -0.0115 |    0.0032 | False  | fitness, jokes, meditation, parenting, relationships                         |
| suicidality words /100     | MH minus control |  0.0014 |  -0.0148 |    0.0171 | False  |                                                                              |
| LIWC home                  | mental health    |  0.0151 |  -0.0239 |    0.0577 | False  | anxiety, bipolarreddit, bpd, depression, lonely, mentalhealth, schizophrenia |
| LIWC home                  | control          |  0.1113 |   0.0685 |    0.156  | True   | fitness, jokes, meditation, parenting, relationships                         |
| LIWC home                  | MH minus control | -0.0962 |  -0.1529 |   -0.0352 | True   |                                                                              |
| LIWC money                 | mental health    | -0.0247 |  -0.0872 |    0.0426 | False  | anxiety, bipolarreddit, bpd, depression, lonely, mentalhealth, schizophrenia |
| LIWC money                 | control          |  0.0427 |  -0.004  |    0.0875 | False  | fitness, jokes, meditation, parenting, relationships                         |
| LIWC money                 | MH minus control | -0.0674 |  -0.1398 |    0.0193 | False  |                                                                              |
| LIWC sadness               | mental health    | -0.0678 |  -0.1408 |    0.0077 | False  | anxiety, bipolarreddit, bpd, depression, lonely, mentalhealth, schizophrenia |
| LIWC sadness               | control          | -0.0323 |  -0.0682 |    0.0013 | False  | fitness, jokes, meditation, parenting, relationships                         |
| LIWC sadness               | MH minus control | -0.0355 |  -0.1097 |    0.0459 | False  |                                                                              |

## H2 payday: end of month (days 25 to 31) minus mid-month (days 8 to 20), before lockdown, inside each subreddit, averaged
| outcome                    | group            |   end_minus_mid |   ci_low |   ci_high | real   | subreddits                                                                   |
|:---------------------------|:-----------------|----------------:|---------:|----------:|:-------|:-----------------------------------------------------------------------------|
| negative sentiment         | mental health    |          0.0005 |  -0.0014 |    0.0023 | False  | anxiety, bipolarreddit, bpd, depression, lonely, mentalhealth, schizophrenia |
| negative sentiment         | control          |          0.0001 |  -0.0013 |    0.0014 | False  | fitness, jokes, meditation, parenting, relationships                         |
| negative sentiment         | MH minus control |          0.0004 |  -0.0017 |    0.0028 | False  |                                                                              |
| isolation words /100       | mental health    |         -0.0119 |  -0.0401 |    0.0181 | False  | anxiety, bipolarreddit, bpd, depression, lonely, mentalhealth, schizophrenia |
| isolation words /100       | control          |         -0.0012 |  -0.0081 |    0.0067 | False  | fitness, jokes, meditation, parenting, relationships                         |
| isolation words /100       | MH minus control |         -0.0107 |  -0.0402 |    0.0207 | False  |                                                                              |
| economic stress words /100 | mental health    |         -0.0064 |  -0.0261 |    0.0134 | False  | anxiety, bipolarreddit, bpd, depression, lonely, mentalhealth, schizophrenia |
| economic stress words /100 | control          |         -0.0016 |  -0.0198 |    0.0162 | False  | fitness, jokes, meditation, parenting, relationships                         |
| economic stress words /100 | MH minus control |         -0.0048 |  -0.0337 |    0.0238 | False  |                                                                              |
| suicidality words /100     | mental health    |          0.0048 |  -0.004  |    0.0143 | False  | anxiety, bipolarreddit, bpd, depression, lonely, mentalhealth, schizophrenia |
| suicidality words /100     | control          |         -0.0014 |  -0.0052 |    0.0026 | False  | fitness, jokes, meditation, parenting, relationships                         |
| suicidality words /100     | MH minus control |          0.0062 |  -0.0037 |    0.0173 | False  |                                                                              |
| LIWC home                  | mental health    |          0.0036 |  -0.0212 |    0.0288 | False  | anxiety, bipolarreddit, bpd, depression, lonely, mentalhealth, schizophrenia |
| LIWC home                  | control          |         -0.0063 |  -0.0326 |    0.0185 | False  | fitness, jokes, meditation, parenting, relationships                         |
| LIWC home                  | MH minus control |          0.0099 |  -0.0279 |    0.0495 | False  |                                                                              |
| LIWC money                 | mental health    |         -0.0129 |  -0.0408 |    0.0139 | False  | anxiety, bipolarreddit, bpd, depression, lonely, mentalhealth, schizophrenia |
| LIWC money                 | control          |         -0.0024 |  -0.0293 |    0.0253 | False  | fitness, jokes, meditation, parenting, relationships                         |
| LIWC money                 | MH minus control |         -0.0106 |  -0.0505 |    0.0293 | False  |                                                                              |
| LIWC sadness               | mental health    |          0.0305 |  -0.0132 |    0.0775 | False  | anxiety, bipolarreddit, bpd, depression, lonely, mentalhealth, schizophrenia |
| LIWC sadness               | control          |          0.005  |  -0.0168 |    0.0263 | False  | fitness, jokes, meditation, parenting, relationships                         |
| LIWC sadness               | MH minus control |          0.0254 |  -0.0237 |    0.0738 | False  |                                                                              |

## What this means (plain words)

**H3, COVID: partly supported, but not specific to mental-health communities.**
- After the lockdown, isolation words rose by about 0.1 per 100 words in mental-health subreddits, roughly half again their 2019 level. The interval is clearly above 0, so this is real.
- They rose just as much in the control subreddits (fitness, jokes, meditation, parenting, relationships). The difference between the two groups is about 0.
- So the lockdown changed how *everyone* on Reddit wrote. Time did matter here, but as a shared event, not as a mental-health signal.
- Home words rose in the controls only; economic-stress words went slightly down in mental-health subreddits compared with the controls. Negative sentiment and suicidality words did not change in a way specific to mental-health communities.

**H2, payday: not supported.** No measure changed between the end of the month and mid-month, in either group.

**H1, night: not tested yet.** These data give only the day, not the hour. It needs Pushshift data (hour and author), planned for the next step.

**Caution.** 7 measures were tested for 2 hypotheses, so 1 or 2 "real" results could appear by chance. Word counts are a rough measure of distress; the next step scores distress with a trained model on Colab.
