const API_URL = "https://dummyjson.com/quotes/random";
const STORAGE_KEY = "favorites";

const quoteEl = document.getElementById("quote");
const authorEl = document.getElementById("author");
const newQuoteBtn = document.getElementById("newQuoteBtn");
const copyBtn = document.getElementById("copyBtn");
const favBtn = document.getElementById("favBtn");
const openFavsBtn = document.getElementById("openFavsBtn");
const closeFavsBtn = document.getElementById("closeFavsBtn");
const favModal = document.getElementById("favModal");
const favList = document.getElementById("favList");
const favCount = document.getElementById("favCount");

let currentQuote = null;
let favorites = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];

function saveFavorites() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites));
}

function isSaved(quoteObj) {
  if (!quoteObj) return false;
  return favorites.some((item) => item.quote === quoteObj.quote && item.author === quoteObj.author);
}

function updateFavState() {
  favCount.textContent = favorites.length;

  if (!currentQuote) {
    favBtn.disabled = true;
    favBtn.textContent = "♡ Save";
    favBtn.classList.remove("active");
    return;
  }

  favBtn.disabled = false;
  const saved = isSaved(currentQuote);
  favBtn.textContent = saved ? "♥ Saved" : "♡ Save";
  favBtn.classList.toggle("active", saved);
}

function renderFavorites() {
  updateFavState();

  if (favorites.length === 0) {
    favList.innerHTML = `<li class="empty">No saved quotes yet.</li>`;
    return;
  }

  favList.innerHTML = favorites
    .map(
      (item, index) => `
        <li class="fav-item">
          <div>
            <p class="fav-quote">"${item.quote}"</p>
            <span class="fav-author">${item.author}</span>
          </div>
          <button class="remove-btn" data-index="${index}" type="button">✕</button>
        </li>
      `
    )
    .join("");
}

async function getQuote() {
  currentQuote = null;
  quoteEl.textContent = "Loading quote...";
  authorEl.textContent = "";
  newQuoteBtn.disabled = true;
  copyBtn.disabled = true;
  updateFavState();

  try {
    const response = await fetch(API_URL);
    if (!response.ok) throw new Error("Failed to fetch");

    const data = await response.json();
    currentQuote = { quote: data.quote, author: data.author };

    quoteEl.textContent = currentQuote.quote;
    authorEl.textContent = currentQuote.author;
    copyBtn.disabled = false;
  } catch {
    quoteEl.textContent = "Failed to load quote. Please try again.";
    authorEl.textContent = "";
  } finally {
    newQuoteBtn.disabled = false;
    updateFavState();
  }
}

newQuoteBtn.addEventListener("click", getQuote);

copyBtn.addEventListener("click", async () => {
  if (!currentQuote) return;

  try {
    await navigator.clipboard.writeText(`"${currentQuote.quote}" — ${currentQuote.author}`);
    copyBtn.textContent = "✓ Copied!";
  } catch {
    copyBtn.textContent = "Error";
  }

  setTimeout(() => {
    copyBtn.textContent = "Copy Quote";
  }, 1500);
});

favBtn.addEventListener("click", () => {
  if (!currentQuote) return;

  if (isSaved(currentQuote)) {
    favorites = favorites.filter(
      (item) => !(item.quote === currentQuote.quote && item.author === currentQuote.author)
    );
  } else {
    favorites.unshift(currentQuote);
  }

  saveFavorites();
  renderFavorites();
});

openFavsBtn.addEventListener("click", () => favModal.classList.remove("hidden"));
closeFavsBtn.addEventListener("click", () => favModal.classList.add("hidden"));
favModal.addEventListener("click", (e) => {
  if (e.target === favModal) favModal.classList.add("hidden");
});

favList.addEventListener("click", (e) => {
  if (!e.target.classList.contains("remove-btn")) return;
  const index = Number(e.target.dataset.index);
  favorites.splice(index, 1);
  saveFavorites();
  renderFavorites();
});

renderFavorites();
getQuote();
