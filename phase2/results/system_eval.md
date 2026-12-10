# System evaluation of the Gentle Flag attention flag

Test set: 5988 posts from authors the crisis model never saw (positives: r/SuicideWatch, negatives: 12 other communities). Crisis-style = positive. The flag is shipped as: keyword list OR crisis model above its threshold (0.6219).

## Baseline and ablation
| method                            |   recall |   precision |    f1 |   false alarm rate |   precision at 5% prevalence |
|:----------------------------------|---------:|------------:|------:|-------------------:|-----------------------------:|
| keyword list only (baseline)      |    0.521 |       0.875 | 0.653 |              0.075 |                        0.267 |
| stress model only (stress >= 0.7) |    0.359 |       0.669 | 0.468 |              0.18  |                        0.095 |
| crisis model only                 |    0.861 |       0.904 | 0.882 |              0.092 |                        0.33  |
| keywords + crisis model (shipped) |    0.896 |       0.872 | 0.884 |              0.133 |                        0.261 |

AUC (no threshold): crisis model 0.953, stress model 0.670.
The test set is about 50% positives. In a real community crisis-style posts are rare, so the last column shows precision if only 5% of posts were positive.

## Where it fails
False alarms by community: {'depression': 116, 'mentalhealth': 60, 'lonely': 54, 'bpd': 49, 'bipolarreddit': 36}

Missed crisis-style posts (examples):
- (suicidewatch, crisis score 0.36) Everyone seems to think I am overreacting. A few weeks ago I got this contraceptive implant and no one prepared me for what it would be like. The doctor made the side eff
- (suicidewatch, crisis score 0.24) Military Does anybody know what the process is like if I admit to the va that I'm struggling with depression and the thought. I'm curious if going through the process cou
- (suicidewatch, crisis score 0.40) Tonight is rough. Tonight is rough and I’m really struggling. I have so many outside emotional stresses that are weighing down on my own mental health that I even struggl
- (suicidewatch, crisis score 0.47) New year, same crap What the fuck is wrong with me: 1. Spend a shit-ton of money on education; 2. Never feel motivated enough to work on school stuff; 3. Know that I **ne
- (suicidewatch, crisis score 0.58) I am so broken. I’ve been in an abusive relationship for quite sometime now. Let’s call him kale. Kale is a cheater. And he is aggressive. Kale and I had a baby boy toget
- (suicidewatch, crisis score 0.62) I thought getting hit by a car would've made me grateful to be alive So I was literally just got hit maybe 10 minutes ago. I'm a bike deliverer and a lady didn't put her 

False alarms (examples):
- (jokes, crisis score 0.64) My parents always told me not to marry a gold digger. Now I know why... She's always got her fingner up her nose!
- (depression, crisis score 0.75) I feel like I don’t belong anywhere My story is similar to many, I’m a 15yr old boy from America 180 lbs 5ft 10. I used to weigh 220 but in a desperate attempt to get peo
- (mentalhealth, crisis score 0.64) Best friend is trying to kill himself, I have no idea what to do One of my best friends has been really going through it ever since he went to college. Here is some infor
- (depression, crisis score 0.71) I hate my life I'm feeling really crap at the moment and am struggling to find the energy to even type this. I'm sorry if this post is all over the place. I don't even kn
- (depression, crisis score 0.94) As some one who suffers from depression and suicidal ideation. I see a lot of posts of people lost in the darkness that is life and I just want to give you hope because i
- (bipolarreddit, crisis score 0.65) How do you make a loved one understand? My SO does not deal with any mental illness himself. But more than that he was misdiagnosed as a teen as having severe mental illn

## Cost
- Scoring 5988 posts with all three models in plain Python: 5.1 s (0.84 ms per post), one CPU core, no GPU.
- Model files: community 1.27 MB, stress 0.39 MB, crisis 0.39 MB (JSON, linear models), so they also run in the browser.
- Training: seconds to minutes on a laptop (TF-IDF + logistic regression). Phase I's MentalRoBERTa needed a Colab T4 GPU.
