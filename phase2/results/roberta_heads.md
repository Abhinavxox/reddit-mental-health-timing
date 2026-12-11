# MentalRoBERTa mode: frozen encoder + logistic-regression heads

- Community (6 classes): macro F1 0.505 on 600 test posts, trained on 1800.
- Stress (Dreaddit): F1 0.802, AUC 0.880 on 715 test posts.
- Crisis (held-out authors, 2000 posts): AUC 0.929, recall 0.785, precision 0.893, F1 0.836 (model only, no keyword list).

Total time on this laptop: 320 s (device: mps).
