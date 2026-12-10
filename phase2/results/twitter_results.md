# Do our Reddit models work on Twitter?

Data: jingjietan/twitter-depression (Hugging Face), 20,000 tweets, labelled depressed / not depressed, balanced. Test set: 4,000 tweets.
Tweets are short (median 11 words; Reddit posts in our data are about ten times longer), and only 84% of test tweets contain 3 or more words our Reddit models know.
The labels are noisy (for example "Rt for a follow" is labelled depressed), so no model can be near perfect.

| setting                        | model                                   |   test_auc |   auc_ci_low |   auc_ci_high |   accuracy |    f1 |
|:-------------------------------|:----------------------------------------|-----------:|-------------:|--------------:|-----------:|------:|
| zero-shot (trained on Reddit)  | Reddit model A: P(depression community) |      0.514 |        0.497 |         0.531 |      0.498 | 0.657 |
| zero-shot (trained on Reddit)  | Reddit stress model (Dreaddit)          |      0.551 |        0.534 |         0.568 |      0.509 | 0.663 |
| zero-shot (trained on Reddit)  | Reddit crisis-language model            |      0.463 |        0.444 |         0.481 |      0.486 | 0.646 |
| in-domain (trained on Twitter) | TF-IDF + LR trained on tweets           |      0.872 |        0.861 |         0.882 |      0.764 | 0.796 |

AUC: 0.5 = guessing, 1.0 = perfect. Accuracy and F1 use a threshold chosen on the validation tweets.
