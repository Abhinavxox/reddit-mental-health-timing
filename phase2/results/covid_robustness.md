# COVID result: robustness checks, and weekdays

## Mental-health minus control change after lockdown (difference-in-differences)
| check                 | measure          |   MH_minus_control |   ci_low |   ci_high | real   |
|:----------------------|:-----------------|-------------------:|---------:|----------:|:-------|
| baseline 2019         | negative emotion |             0.2368 |   0.0037 |    0.4705 | True   |
| baseline 2018         | negative emotion |             0.2279 |  -0.0713 |    0.4809 | False  |
| without fitness       | negative emotion |             0.1709 |  -0.0785 |    0.4221 | False  |
| without jokes         | negative emotion |             0.2893 |   0.0352 |    0.5431 | True   |
| without meditation    | negative emotion |             0.2185 |  -0.006  |    0.4443 | False  |
| without parenting     | negative emotion |             0.1752 |  -0.0531 |    0.4052 | False  |
| without relationships | negative emotion |             0.3299 |   0.1026 |    0.5607 | True   |
| baseline 2019         | stress (model)   |            -0.0006 |  -0.0046 |    0.0035 | False  |
| baseline 2018         | stress (model)   |             0.0031 |  -0.002  |    0.008  | False  |
| without fitness       | stress (model)   |            -0.0021 |  -0.0065 |    0.0026 | False  |
| without jokes         | stress (model)   |             0.0002 |  -0.0049 |    0.0048 | False  |
| without meditation    | stress (model)   |            -0.0016 |  -0.0054 |    0.0026 | False  |
| without parenting     | stress (model)   |            -0.0012 |  -0.0059 |    0.0032 | False  |
| without relationships | stress (model)   |             0.0017 |  -0.0026 |    0.0061 | False  |
| baseline 2019         | isolation words  |            -0.0119 |  -0.0652 |    0.0375 | False  |
| baseline 2018         | isolation words  |            -0.0166 |  -0.0795 |    0.0448 | False  |
| without fitness       | isolation words  |             0.0028 |  -0.0482 |    0.0527 | False  |
| without jokes         | isolation words  |             0.0018 |  -0.0525 |    0.0526 | False  |
| without meditation    | isolation words  |            -0.0311 |  -0.0806 |    0.0201 | False  |
| without parenting     | isolation words  |            -0.0138 |  -0.0697 |    0.0343 | False  |
| without relationships | isolation words  |            -0.019  |  -0.0736 |    0.0306 | False  |

## Weekday patterns (before lockdown)
| comparison              | measure          | group         |   difference |   ci_low |   ci_high | real   |
|:------------------------|:-----------------|:--------------|-------------:|---------:|----------:|:-------|
| weekend minus weekday   | stress (model)   | mental health |       0.0004 |  -0.0016 |    0.0023 | False  |
| weekend minus weekday   | stress (model)   | control       |      -0.0008 |  -0.0019 |    0.0003 | False  |
| weekend minus weekday   | negative emotion | mental health |       0.053  |  -0.0553 |    0.1656 | False  |
| weekend minus weekday   | negative emotion | control       |      -0.0867 |  -0.1376 |   -0.0311 | True   |
| weekend minus weekday   | sadness          | mental health |       0.0138 |  -0.0261 |    0.0585 | False  |
| weekend minus weekday   | sadness          | control       |      -0.0159 |  -0.034  |    0.0014 | False  |
| Monday minus other days | stress (model)   | mental health |       0.0016 |  -0.0005 |    0.0036 | False  |
| Monday minus other days | stress (model)   | control       |      -0.0006 |  -0.0021 |    0.0009 | False  |
| Monday minus other days | negative emotion | mental health |       0.0508 |  -0.0683 |    0.1698 | False  |
| Monday minus other days | negative emotion | control       |       0.0306 |  -0.038  |    0.0975 | False  |
| Monday minus other days | sadness          | mental health |       0.0399 |  -0.008  |    0.0845 | False  |
| Monday minus other days | sadness          | control       |       0.0073 |  -0.0165 |    0.0325 | False  |

Figure: `phase2/figures/covid_weekly.png`
