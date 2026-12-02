const API_URL = "https://dummyjson.com/quotes/random";
const STORAGE_KEY = "favorites";

const quoteEl = document.getElementById("quote");
const authorEl = document.getElementById("author");
const newQuoteBtn = document.getElementById("newQuoteBtn");
const copyBtn = document.getElementById("copyBtn");
const favBtn = document.getElementById("favBtn");
const favList = document.getElementById("favList");
const favCount = document.getElementById("favCount");

let currentQuote = null;
let favorites = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];

function saveFavorites() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites));
}

function isFavorite(item) {
  if (!item) return false;
  return favorites.some((fav) => fav.quote === item.quote && fav.author === item.author);
}

function updateFavButton() {
  if (!currentQuote) {
    favBtn.disabled = true;
    favBtn.textContent = "♡ Favorite";
    favBtn.classList.remove("saved");
    return;
  }

  favBtn.disabled = false;
  const saved = isFavorite(currentQuote);
  favBtn.textContent = saved ? "♥ Favorited" : "♡ Favorite";
  favBtn.classList.toggle("saved", saved);
}

function renderFavorites() {
  favCount.textContent = favorites.length;

  if (favorites.length === 0) {
    favList.innerHTML = `<li class="empty-state">No saved quotes yet.</li>`;
    updateFavButton();
    return;
  }

  favList.innerHTML = favorites
    .map(
      (item, index) => `
        <li class="fav-item">
          <div class="fav-text">
            <span class="fav-quote">"${item.quote}"</span>
            <span class="fav-author">${item.author}</span>
          </div>
          <div class="fav-actions">
            <button class="btn-mini copy-fav" data-index="${index}" type="button">Copy</button>
            <button class="btn-mini remove-fav" data-index="${index}" type="button">✕</button>
          </div>
        </li>
      `
    )
    .join("");

  updateFavButton();
}

async function copyToClipboard(text, button) {
  try {
    await navigator.clipboard.writeText(text);
    button.textContent = "✓ Copied!";
  } catch {
    button.textContent = "Error";
  }

  setTimeout(() => {
    button.textContent = "Copy";
  }, 1500);
}

async function getQuote() {
  currentQuote = null;
  quoteEl.textContent = "Loading quote...";
  authorEl.textContent = "";
  newQuoteBtn.disabled = true;
  copyBtn.disabled = true;
  updateFavButton();

  try {
    const response = await fetch(API_URL);
    if (!response.ok) throw new Error("Server error");

    const data = await response.json();
    currentQuote = {
      quote: data.quote,
      author: data.author
    };

    quoteEl.textContent = currentQuote.quote;
    authorEl.textContent = currentQuote.author;
    copyBtn.disabled = false;
  } catch {
    quoteEl.textContent = "Failed to load quote. Please check your connection.";
    authorEl.textContent = "";
  } finally {
    newQuoteBtn.disabled = false;
    updateFavButton();
  }
}

newQuoteBtn.addEventListener("click", getQuote);

copyBtn.addEventListener("click", () => {
  if (!currentQuote) return;
  copyToClipboard(`"${currentQuote.quote}" — ${currentQuote.author}`, copyBtn);
});

favBtn.addEventListener("click", () => {
  if (!currentQuote) return;

  if (isFavorite(currentQuote)) {
    favorites = favorites.filter(
      (fav) => !(fav.quote === currentQuote.quote && fav.author === currentQuote.author)
    );
  } else {
    favorites.unshift(currentQuote);
  }

  saveFavorites();
  renderFavorites();
});

favList.addEventListener("click", (event) => {
  const index = Number(event.target.dataset.index);
  if (Number.isNaN(index)) return;

  if (event.target.classList.contains("copy-fav")) {
    const item = favorites[index];
    copyToClipboard(`"${item.quote}" — ${item.author}`, event.target);
  }

  if (event.target.classList.contains("remove-fav")) {
    favorites.splice(index, 1);
    saveFavorites();
    renderFavorites();
  }
});

renderFavorites();
getQuote();
