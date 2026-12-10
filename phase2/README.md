# Phase II: Gentle Flag

Phase I showed that posting time does not help classify mental-health posts, and that the text model does the work. Phase II explains why timing failed, tests it the right way, and turns the text models into Gentle Flag: a tool that helps moderators see posts that may need help first. A person makes every decision.

## Run the demo
Live: https://gentle-flag.vercel.app (works on any device, nothing to install).

To run it yourself, see `app/README.md`. Short version (Python 3.9+, nothing else):

```
cd phase2/app
python3 -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
python backend/server.py
```
Open http://localhost:8000

## What is here
| Path | What it is |
|---|---|
| `app/` | The website (React front end, Python FastAPI back end, three models) |
| `extension/` | The same checks as a browser extension on Reddit pages |
| `demo/Gentle_Flag_demo.mp4` | One-minute recording, backup for the live demo |
| `eval_system.py` | System evaluation: keyword baseline, ablation, failure cases, speed. Output in `results/system_eval.md` |
| `tool/export_model.py`, `tool/export_crisis.py` | Train and export the models the app uses |
| `pilot_timing.py`, `h1_night.py`, `h1_localtime.py`, `covid_robustness.py`, `distress.py` | Timing research (why Phase I found nothing, and what we found instead) |
| `twitter_generalize.py` | Do the Reddit models work on Twitter? (no) |
| `notebooks/` | Explainability notebook (Jacky), MentalRoBERTa distress notebook (Colab) |
| `results/` | All result tables |
| `report/` | Technical report (LaTeX and PDF) and results summary |
| `slides/` | Phase II presentation |
| `PHASE2_RESULTS.md` | Plain summary of the research results |

## Reproduce the main results
Data is not in the repo. Run `phase1/data/download_data.sh` first (Low et al. 2020 Reddit data, Zenodo).

```
pip install -r ../requirements.txt joblib tabulate
python phase2/tool/export_crisis.py     # trains the crisis and stress models
python phase2/eval_system.py            # baseline and ablation table, failure cases, speed
python phase2/h1_localtime.py           # late-night effect in local time
python phase2/covid_robustness.py       # COVID checks
python phase2/twitter_generalize.py     # Twitter transfer test
```
Run these from the repo root.

## Sample input and output
`app/samples/sample_thread.json` is a small Reddit thread. Paste it into the app: it checks 6 posts and comments, flags the first post, and shows the words behind each score.
