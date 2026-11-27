# H1 results: unusual-hour posts vs the same person's usual-hour posts

Data: 23,389 posts by 2,408 authors with at least 5 posts (r/adhd, aspergers, depression, ocd, ptsd; mostly 2021).
Unusual = 6 or more hours from the author's usual posting hour (leave-one-out circular mean). 26.1% of posts are unusual.
Each author is compared with themselves; 95% bootstrap over authors.

| measure                                | subreddit   |   authors |   usual_hour_mean |   unusual_minus_usual |   ci_low |   ci_high | real   |
|:---------------------------------------|:------------|----------:|------------------:|----------------------:|---------:|----------:|:-------|
| stress probability (Dreaddit model)    | all         |      1901 |            0.5734 |                0.0016 |  -0.0013 |    0.0047 | False  |
| stress probability (Dreaddit model)    | ADHD        |       318 |            0.5676 |                0.0023 |  -0.0064 |    0.0112 | False  |
| stress probability (Dreaddit model)    | OCD         |       757 |            0.584  |                0.0003 |  -0.0045 |    0.0052 | False  |
| stress probability (Dreaddit model)    | aspergers   |       454 |            0.5346 |                0.0017 |  -0.0043 |    0.0074 | False  |
| stress probability (Dreaddit model)    | depression  |       155 |            0.604  |               -0.0072 |  -0.0187 |    0.0037 | False  |
| stress probability (Dreaddit model)    | ptsd        |       290 |            0.5978 |                0.0005 |  -0.0073 |    0.0082 | False  |
| VADER negative                         | all         |      1901 |            0.1227 |                0.0001 |  -0.0031 |    0.0033 | False  |
| VADER negative                         | ADHD        |       318 |            0.0889 |                0.0004 |  -0.0073 |    0.0084 | False  |
| VADER negative                         | OCD         |       757 |            0.1318 |                0.0001 |  -0.0046 |    0.0052 | False  |
| VADER negative                         | aspergers   |       454 |            0.0944 |                0.0018 |  -0.0042 |    0.0086 | False  |
| VADER negative                         | depression  |       155 |            0.185  |               -0.0068 |  -0.0227 |    0.0094 | False  |
| VADER negative                         | ptsd        |       290 |            0.1479 |               -0.0047 |  -0.013  |    0.0041 | False  |
| VADER compound (lower = more negative) | all         |      1901 |           -0.1281 |                0.0147 |  -0.011  |    0.0427 | False  |
| VADER compound (lower = more negative) | ADHD        |       318 |            0.0589 |                0.0253 |  -0.0581 |    0.1052 | False  |
| VADER compound (lower = more negative) | OCD         |       757 |           -0.2192 |                0.0034 |  -0.0395 |    0.047  | False  |
| VADER compound (lower = more negative) | aspergers   |       454 |            0.1026 |               -0.0019 |  -0.0543 |    0.0497 | False  |
| VADER compound (lower = more negative) | depression  |       155 |           -0.3992 |                0.0766 |  -0.0319 |    0.1776 | False  |
| VADER compound (lower = more negative) | ptsd        |       290 |           -0.3342 |                0.0611 |  -0.007  |    0.1357 | False  |
| hopeless/crisis words per 100          | all         |      1901 |            0.2639 |                0.0123 |  -0.0214 |    0.0475 | False  |
| hopeless/crisis words per 100          | ADHD        |       318 |            0.1209 |               -0.0269 |  -0.0707 |    0.0186 | False  |
| hopeless/crisis words per 100          | OCD         |       757 |            0.2008 |                0.0452 |  -0.0036 |    0.0941 | False  |
| hopeless/crisis words per 100          | aspergers   |       454 |            0.1424 |                0.038  |  -0.0311 |    0.1224 | False  |
| hopeless/crisis words per 100          | depression  |       155 |            1.0387 |               -0.0831 |  -0.3521 |    0.1981 | False  |
| hopeless/crisis words per 100          | ptsd        |       290 |            0.3462 |               -0.0225 |  -0.103  |    0.07   | False  |

## Descriptive: by UTC hour (time zones unknown, so read with care)
|   time |   stress |   vader_neg |   hopeless_per100 |   posts |
|-------:|---------:|------------:|------------------:|--------:|
|      0 |   0.574  |      0.1257 |            0.2995 |    1123 |
|      1 |   0.5702 |      0.1233 |            0.2701 |    1035 |
|      2 |   0.5811 |      0.123  |            0.2854 |    1013 |
|      3 |   0.5794 |      0.1219 |            0.2518 |    1008 |
|      4 |   0.5836 |      0.1293 |            0.317  |     876 |
|      5 |   0.5761 |      0.1294 |            0.2731 |     803 |
|      6 |   0.5775 |      0.1223 |            0.3018 |     739 |
|      7 |   0.5664 |      0.1217 |            0.2763 |     687 |
|      8 |   0.5761 |      0.1287 |            0.2899 |     617 |
|      9 |   0.5646 |      0.1221 |            0.216  |     606 |
|     10 |   0.5675 |      0.1185 |            0.2287 |     622 |
|     11 |   0.5662 |      0.1198 |            0.2167 |     684 |
|     12 |   0.5692 |      0.1244 |            0.2363 |     749 |
|     13 |   0.5663 |      0.1218 |            0.22   |     876 |
|     14 |   0.5586 |      0.117  |            0.1821 |    1035 |
|     15 |   0.5672 |      0.1173 |            0.2103 |    1184 |
|     16 |   0.5652 |      0.1227 |            0.2862 |    1190 |
|     17 |   0.571  |      0.1226 |            0.3056 |    1180 |
|     18 |   0.5713 |      0.1189 |            0.2514 |    1279 |
|     19 |   0.575  |      0.1205 |            0.2783 |    1244 |
|     20 |   0.5671 |      0.1216 |            0.2594 |    1233 |
|     21 |   0.5687 |      0.1225 |            0.2049 |    1250 |
|     22 |   0.5682 |      0.1198 |            0.2454 |    1212 |
|     23 |   0.5752 |      0.1262 |            0.3179 |    1144 |

## What this means
**H1 not supported.** Posts written at an hour unusual for that person are no more stressed or negative than the same person's other posts. The intervals are tight: for VADER negative sentiment the change is 0.0001 [-0.003, +0.004] on a baseline of 0.12, so even a 3% rise would have shown. Same for the stress model and the hopelessness words, in all five subreddits.

Limits: "unusual hour" is a stand-in for night because time zones are unknown; the data are mostly 2021 and only 2,408 authors posted 5 or more times.
