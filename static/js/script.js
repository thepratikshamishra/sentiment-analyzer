const textInput = document.getElementById("textInput");
const charCount = document.getElementById("charCount");
const analyzeBtn = document.getElementById("analyzeBtn");
const errorMsg = document.getElementById("errorMsg");
const resultPanel = document.getElementById("resultPanel");
const sentimentBadge = document.getElementById("sentimentBadge");
const polarityValue = document.getElementById("polarityValue");
const subjectivityValue = document.getElementById("subjectivityValue");
const polarityFill = document.getElementById("polarityFill");
const subjectivityFill = document.getElementById("subjectivityFill");
const wordCount = document.getElementById("wordCount");
const historyList = document.getElementById("historyList");
const clearHistoryBtn = document.getElementById("clearHistoryBtn");

textInput.addEventListener("input", () => {
  charCount.textContent = `${textInput.value.length} / 2000`;
});

function escapeHTML(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

function renderResult(data) {
  resultPanel.style.display = "block";
  sentimentBadge.textContent = data.sentiment;
  sentimentBadge.className = `result-badge ${data.sentiment}`;

  polarityValue.textContent = data.polarity.toFixed(3);
  subjectivityValue.textContent = data.subjectivity.toFixed(3);

  // polarity ranges -1..1 -> map to 0..100% width, centered visually
  const polarityPct = ((data.polarity + 1) / 2) * 100;
  polarityFill.style.width = `${polarityPct}%`;

  const subjectivityPct = data.subjectivity * 100;
  subjectivityFill.style.width = `${subjectivityPct}%`;

  wordCount.textContent = `Word count: ${data.word_count}`;
}

function prependHistory(data) {
  const empty = historyList.querySelector(".history-empty");
  if (empty) empty.remove();

  const li = document.createElement("li");
  li.className = `history-item sentiment-${data.sentiment.toLowerCase()}`;
  li.innerHTML = `
    <div class="history-text">${escapeHTML(data.text)}</div>
    <div class="history-meta">
      <span class="tag tag-${data.sentiment.toLowerCase()}">${data.sentiment}</span>
      <span>polarity ${data.polarity}</span>
      <span>${data.timestamp}</span>
    </div>
  `;
  historyList.prepend(li);

  while (historyList.children.length > 8) {
    historyList.removeChild(historyList.lastChild);
  }
}

async function analyze() {
  const text = textInput.value.trim();
  errorMsg.textContent = "";

  if (!text) {
    errorMsg.textContent = "Please enter some text to analyze.";
    return;
  }

  analyzeBtn.disabled = true;
  analyzeBtn.textContent = "Analyzing...";

  try {
    const res = await fetch("/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
    });
    const data = await res.json();

    if (!res.ok) {
      errorMsg.textContent = data.error || "Something went wrong.";
      return;
    }

    renderResult(data);
    prependHistory(data);
  } catch (err) {
    errorMsg.textContent = "Network error — could not reach the server.";
  } finally {
    analyzeBtn.disabled = false;
    analyzeBtn.textContent = "Analyze Sentiment";
  }
}

analyzeBtn.addEventListener("click", analyze);

textInput.addEventListener("keydown", (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
    analyze();
  }
});

clearHistoryBtn.addEventListener("click", async () => {
  await fetch("/clear-history", { method: "POST" });
  historyList.innerHTML = '<li class="history-empty">No analyses yet — try the box above.</li>';
});
