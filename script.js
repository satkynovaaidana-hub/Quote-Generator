const API_URL = "https://dummyjson.com/quotes/random";
const STORAGE_KEY = "favorites";

const quoteEl = document.getElementById("quote");
const authorEl = document.getElementById("author");
const newQuoteBtn = document.getElementById("newQuoteBtn");
const copyBtn = document.getElementById("copyBtn");
const favBtn = document.getElementById("favBtn");
const favList = document.getElementById("favList");

let currentQuote = null;
let favorites = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];

function saveFavorites() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites));
}

function renderFavorites() {
  if (favorites.length === 0) {
    favList.innerHTML = `<li class="empty">Пока нет сохранённых цитат.</li>`;
    return;
  }

  favList.innerHTML = favorites
    .map(
      (item, index) => `
        <li class="fav-item">
          <span>«${item.quote}» — <strong>${item.author}</strong></span>
          <button class="remove-btn" data-index="${index}" type="button">✕</button>
        </li>
      `
    )
    .join("");
}

async function getQuote() {
  currentQuote = null;
  quoteEl.textContent = "Загрузка цитаты...";
  authorEl.textContent = "";
  newQuoteBtn.disabled = true;
  copyBtn.disabled = true;
  favBtn.disabled = true;

  try {
    const response = await fetch(API_URL);
    if (!response.ok) {
      throw new Error("Ошибка загрузки");
    }

    const data = await response.json();
    currentQuote = {
      quote: data.quote,
      author: data.author
    };

    quoteEl.textContent = `«${currentQuote.quote}»`;
    authorEl.textContent = currentQuote.author;
    copyBtn.disabled = false;
    favBtn.disabled = false;
  } catch {
    quoteEl.textContent = "Не удалось загрузить цитату.";
    authorEl.textContent = "";
  } finally {
    newQuoteBtn.disabled = false;
  }
}

newQuoteBtn.addEventListener("click", getQuote);

copyBtn.addEventListener("click", async () => {
  if (!currentQuote) return;

  try {
    await navigator.clipboard.writeText(`«${currentQuote.quote}» — ${currentQuote.author}`);
    copyBtn.textContent = "✓ Copied!";
  } catch {
    copyBtn.textContent = "Ошибка";
  }

  setTimeout(() => {
    copyBtn.textContent = "Копировать";
  }, 1500);
});

favBtn.addEventListener("click", () => {
  if (!currentQuote) return;

  const alreadySaved = favorites.some(
    (item) => item.quote === currentQuote.quote && item.author === currentQuote.author
  );

  if (!alreadySaved) {
    favorites.push(currentQuote);
    saveFavorites();
    renderFavorites();
  }
});

favList.addEventListener("click", (event) => {
  if (!event.target.classList.contains("remove-btn")) return;

  const index = Number(event.target.dataset.index);
  favorites.splice(index, 1);
  saveFavorites();
  renderFavorites();
});

renderFavorites();
getQuote();
