# Sentiment Analyzer

A Flask web application that analyzes user-entered text and classifies it as
**Positive**, **Negative**, or **Neutral** using [TextBlob](https://textblob.readthedocs.io/),
displaying polarity and subjectivity scores along with a live history of recent analyses.

Built as part of the QSkill Python Development Internship (June 2026).

## Live Demo

> Add your deployed link here once hosted, e.g. `https://sentiment-analyzer.onrender.com`

## Features

- Real-time sentiment classification (Positive / Negative / Neutral) via TextBlob.
- Displays **polarity** (-1 to +1) and **subjectivity** (0 to 1) scores with visual bars.
- Word count for the analyzed text.
- Rolling history of the last 8 analyses (server-side, in-memory).
- Clear history with one click.
- Input validation (empty text, 2000-character limit) with inline error messages.
- Keyboard shortcut: `Ctrl/Cmd + Enter` to analyze.
- Fully responsive, dark-themed UI — no external CSS frameworks, hand-built design.
- `/health` endpoint for deployment health checks.

## Tech Stack

**Backend:** Python, Flask, TextBlob
**Frontend:** HTML5, CSS3 (custom), Vanilla JavaScript (Fetch API)
**Deployment:** Gunicorn-ready, works on Render / Railway / PythonAnywhere

## Project Structure

```
sentiment-analyzer/
├── app.py                  # Flask app — routes, sentiment logic, history
├── templates/
│   └── index.html          # Main page
├── static/
│   ├── css/style.css       # Dark theme styling
│   └── js/script.js        # Frontend logic (Fetch API calls, DOM updates)
├── requirements.txt
├── Procfile                 # For Render/Heroku-style deployment
├── .gitignore
└── README.md
```

## How It Works

1. The user types or pastes text into the textarea and clicks **Analyze Sentiment**
   (or presses `Ctrl/Cmd + Enter`).
2. The frontend sends a `POST` request to `/analyze` with the text as JSON.
3. The backend runs `TextBlob(text).sentiment`, which returns:
   - **polarity**: a float from `-1.0` (very negative) to `+1.0` (very positive)
   - **subjectivity**: a float from `0.0` (very objective/factual) to `1.0` (very subjective/opinionated)
4. Polarity is thresholded into a label:
   - `polarity > 0.1` → **Positive**
   - `polarity < -0.1` → **Negative**
   - otherwise → **Neutral**
5. The result is returned as JSON, rendered on the page, and added to the history list.

## Setup & Run Locally

```bash
# 1. Clone the repo
git clone https://github.com/<your-username>/sentiment-analyzer.git
cd sentiment-analyzer

# 2. Create a virtual environment (recommended)
python -m venv venv
source venv/bin/activate      # On Windows: venv\Scripts\activate

# 3. Install dependencies
pip install -r requirements.txt

# 4. Run the app
python app.py
```

Visit `http://127.0.0.1:5000` in your browser.

## Deployment

This app is deployment-ready out of the box.

**Render / Railway / Heroku-style platforms:**
- Build command: `pip install -r requirements.txt`
- Start command: `gunicorn app:app` (already set in `Procfile`)

**Note:** History is stored in memory and resets whenever the server restarts —
this is intentional for a lightweight demo app. For persistent history, swap in
a database (e.g. SQLite) in `app.py`.

## API Endpoints

| Method | Route            | Description                                  |
|--------|------------------|-----------------------------------------------|
| GET    | `/`              | Renders the main page                         |
| POST   | `/analyze`       | Accepts `{ "text": "..." }`, returns sentiment results |
| POST   | `/clear-history` | Clears the in-memory analysis history         |
| GET    | `/health`        | Health check, returns `{ "status": "ok" }`    |

## Possible Future Improvements

- Persist history with SQLite/PostgreSQL.
- Add a confidence/score breakdown chart (e.g. with Chart.js).
- Support batch analysis via CSV upload.
- Add user accounts to save personal analysis history.

## Author

Pratiksha Mishra — [github.com/thepratikshamishra](https://github.com/thepratikshamishra)
