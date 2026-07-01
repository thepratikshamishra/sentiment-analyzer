"""
Sentiment Analysis Web App
---------------------------
A Flask application that classifies user-entered text as Positive, Negative,
or Neutral using TextBlob, displaying polarity and subjectivity scores along
with a short history of recent analyses.

Built as part of the QSkill Python Development Internship (June 2026).
"""
from flask import Flask, render_template, request, jsonify
from textblob import TextBlob
from datetime import datetime

app = Flask(__name__)

# In-memory history (resets on server restart). Fine for a demo / portfolio app.
analysis_history = []
MAX_HISTORY = 8


def classify_sentiment(polarity: float) -> str:
    """Classify polarity score into Positive / Negative / Neutral."""
    if polarity > 0.1:
        return "Positive"
    elif polarity < -0.1:
        return "Negative"
    return "Neutral"


def analyze_text(text: str) -> dict:
    blob = TextBlob(text)
    polarity = round(blob.sentiment.polarity, 3)
    subjectivity = round(blob.sentiment.subjectivity, 3)
    sentiment = classify_sentiment(polarity)

    return {
        "text": text,
        "sentiment": sentiment,
        "polarity": polarity,
        "subjectivity": subjectivity,
        "word_count": len(text.split()),
        "timestamp": datetime.now().strftime("%H:%M:%S"),
    }


@app.route("/")
def index():
    return render_template("index.html", history=analysis_history)


@app.route("/analyze", methods=["POST"])
def analyze():
    data = request.get_json(silent=True) or {}
    text = (data.get("text") or "").strip()

    if not text:
        return jsonify({"error": "Please enter some text to analyze."}), 400

    if len(text) > 2000:
        return jsonify({"error": "Text is too long (max 2000 characters)."}), 400

    result = analyze_text(text)

    analysis_history.insert(0, result)
    if len(analysis_history) > MAX_HISTORY:
        analysis_history.pop()

    return jsonify(result)


@app.route("/clear-history", methods=["POST"])
def clear_history():
    analysis_history.clear()
    return jsonify({"status": "cleared"})


@app.route("/health")
def health():
    """Simple health check endpoint, useful for deployment platforms."""
    return jsonify({"status": "ok"})


if __name__ == "__main__":
    app.run(debug=True)
