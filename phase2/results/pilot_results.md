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
| outcome                             | group            |     did |   ci_low |   ci_high | real   | subreddits                                                                   |
|:------------------------------------|:-----------------|--------:|---------:|----------:|:-------|:-----------------------------------------------------------------------------|
| stress probability (Dreaddit model) | mental health    | -0.0043 |  -0.0081 |   -0.0009 | True   | anxiety, bipolarreddit, bpd, depression, lonely, mentalhealth, schizophrenia |
| stress probability (Dreaddit model) | control          | -0.0037 |  -0.006  |   -0.0014 | True   | fitness, jokes, meditation, parenting, relationships                         |
| stress probability (Dreaddit model) | MH minus control | -0.0006 |  -0.0052 |    0.0035 | False  |                                                                              |
| negative sentiment                  | mental health    | -0.0006 |  -0.0035 |    0.0026 | False  | anxiety, bipolarreddit, bpd, depression, lonely, mentalhealth, schizophrenia |
| negative sentiment                  | control          | -0.0039 |  -0.0059 |   -0.0018 | True   | fitness, jokes, meditation, parenting, relationships                         |
| negative sentiment                  | MH minus control |  0.0033 |  -0.0002 |    0.0069 | False  |                                                                              |
| isolation words /100                | mental health    |  0.0966 |   0.0469 |    0.1459 | True   | anxiety, bipolarreddit, bpd, depression, lonely, mentalhealth, schizophrenia |
| isolation words /100                | control          |  0.1084 |   0.0943 |    0.1238 | True   | fitness, jokes, meditation, parenting, relationships                         |
| isolation words /100                | MH minus control | -0.0119 |  -0.0618 |    0.0381 | False  |                                                                              |
| economic stress words /100          | mental health    | -0.0438 |  -0.0716 |   -0.0151 | True   | anxiety, bipolarreddit, bpd, depression, lonely, mentalhealth, schizophrenia |
| economic stress words /100          | control          |  0.0268 |  -0.0008 |    0.0546 | False  | fitness, jokes, meditation, parenting, relationships                         |
| economic stress words /100          | MH minus control | -0.0707 |  -0.112  |   -0.0333 | True   |                                                                              |
| suicidality words /100              | mental health    | -0.0025 |  -0.0159 |    0.0115 | False  | anxiety, bipolarreddit, bpd, depression, lonely, mentalhealth, schizophrenia |
| suicidality words /100              | control          | -0.0039 |  -0.0117 |    0.0032 | False  | fitness, jokes, meditation, parenting, relationships                         |
| suicidality words /100              | MH minus control |  0.0014 |  -0.0135 |    0.0175 | False  |                                                                              |
| LIWC home                           | mental health    |  0.0151 |  -0.0263 |    0.0551 | False  | anxiety, bipolarreddit, bpd, depression, lonely, mentalhealth, schizophrenia |
| LIWC home                           | control          |  0.1113 |   0.0682 |    0.1549 | True   | fitness, jokes, meditation, parenting, relationships                         |
| LIWC home                           | MH minus control | -0.0962 |  -0.1523 |   -0.0384 | True   |                                                                              |
| LIWC money                          | mental health    | -0.0247 |  -0.0846 |    0.043  | False  | anxiety, bipolarreddit, bpd, depression, lonely, mentalhealth, schizophrenia |
| LIWC money                          | control          |  0.0427 |  -0.0008 |    0.0931 | False  | fitness, jokes, meditation, parenting, relationships                         |
| LIWC money                          | MH minus control | -0.0674 |  -0.1428 |    0.0094 | False  |                                                                              |
| LIWC sadness                        | mental health    | -0.0678 |  -0.1407 |    0.0136 | False  | anxiety, bipolarreddit, bpd, depression, lonely, mentalhealth, schizophrenia |
| LIWC sadness                        | control          | -0.0323 |  -0.0691 |    0.0038 | False  | fitness, jokes, meditation, parenting, relationships                         |
| LIWC sadness                        | MH minus control | -0.0355 |  -0.1141 |    0.0509 | False  |                                                                              |

## H2 payday: end of month (days 25 to 31) minus mid-month (days 8 to 20), before lockdown, inside each subreddit, averaged
| outcome                             | group            |   end_minus_mid |   ci_low |   ci_high | real   | subreddits                                                                   |
|:------------------------------------|:-----------------|----------------:|---------:|----------:|:-------|:-----------------------------------------------------------------------------|
| stress probability (Dreaddit model) | mental health    |          0.0006 |  -0.0018 |    0.0028 | False  | anxiety, bipolarreddit, bpd, depression, lonely, mentalhealth, schizophrenia |
| stress probability (Dreaddit model) | control          |         -0.0006 |  -0.0021 |    0.001  | False  | fitness, jokes, meditation, parenting, relationships                         |
| stress probability (Dreaddit model) | MH minus control |          0.0012 |  -0.0017 |    0.0038 | False  |                                                                              |
| negative sentiment                  | mental health    |          0.0005 |  -0.0012 |    0.0022 | False  | anxiety, bipolarreddit, bpd, depression, lonely, mentalhealth, schizophrenia |
| negative sentiment                  | control          |          0.0001 |  -0.0013 |    0.0014 | False  | fitness, jokes, meditation, parenting, relationships                         |
| negative sentiment                  | MH minus control |          0.0004 |  -0.0017 |    0.0028 | False  |                                                                              |
| isolation words /100                | mental health    |         -0.0119 |  -0.0404 |    0.0186 | False  | anxiety, bipolarreddit, bpd, depression, lonely, mentalhealth, schizophrenia |
| isolation words /100                | control          |         -0.0012 |  -0.0078 |    0.0061 | False  | fitness, jokes, meditation, parenting, relationships                         |
| isolation words /100                | MH minus control |         -0.0107 |  -0.0399 |    0.0209 | False  |                                                                              |
| economic stress words /100          | mental health    |         -0.0064 |  -0.0251 |    0.0129 | False  | anxiety, bipolarreddit, bpd, depression, lonely, mentalhealth, schizophrenia |
| economic stress words /100          | control          |         -0.0016 |  -0.0204 |    0.0157 | False  | fitness, jokes, meditation, parenting, relationships                         |
| economic stress words /100          | MH minus control |         -0.0048 |  -0.0308 |    0.0202 | False  |                                                                              |
| suicidality words /100              | mental health    |          0.0048 |  -0.0042 |    0.0137 | False  | anxiety, bipolarreddit, bpd, depression, lonely, mentalhealth, schizophrenia |
| suicidality words /100              | control          |         -0.0014 |  -0.0052 |    0.0028 | False  | fitness, jokes, meditation, parenting, relationships                         |
| suicidality words /100              | MH minus control |          0.0062 |  -0.0043 |    0.0163 | False  |                                                                              |
| LIWC home                           | mental health    |          0.0036 |  -0.0227 |    0.0288 | False  | anxiety, bipolarreddit, bpd, depression, lonely, mentalhealth, schizophrenia |
| LIWC home                           | control          |         -0.0063 |  -0.0307 |    0.0214 | False  | fitness, jokes, meditation, parenting, relationships                         |
| LIWC home                           | MH minus control |          0.0099 |  -0.0279 |    0.0446 | False  |                                                                              |
| LIWC money                          | mental health    |         -0.0129 |  -0.0427 |    0.0173 | False  | anxiety, bipolarreddit, bpd, depression, lonely, mentalhealth, schizophrenia |
| LIWC money                          | control          |         -0.0024 |  -0.0281 |    0.0238 | False  | fitness, jokes, meditation, parenting, relationships                         |
| LIWC money                          | MH minus control |         -0.0106 |  -0.0506 |    0.0291 | False  |                                                                              |
| LIWC sadness                        | mental health    |          0.0305 |  -0.0144 |    0.0779 | False  | anxiety, bipolarreddit, bpd, depression, lonely, mentalhealth, schizophrenia |
| LIWC sadness                        | control          |          0.005  |  -0.019  |    0.0275 | False  | fitness, jokes, meditation, parenting, relationships                         |
| LIWC sadness                        | MH minus control |          0.0254 |  -0.0267 |    0.0779 | False  |                                                                              |

## Update: trained stress measure (Dreaddit model, test F1 0.75)
Replacing word counts with a stress model trained on human labels gives the same answer:
- H3 COVID: stress fell slightly after lockdown (-0.4 points) in both mental-health and control subreddits; no difference between them.
- H2 payday: no effect.
See `h1_results.md` for H1.
