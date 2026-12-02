const quoteEl = document.getElementById("quote");
const authorEl = document.getElementById("author");
const newBtn = document.getElementById("newBtn");
const copyBtn = document.getElementById("copyBtn");
const favBtn = document.getElementById("favBtn");
const toggleFavs = document.getElementById("toggleFavs");
const favList = document.getElementById("favList");

let current = null;
let favorites = JSON.parse(localStorage.getItem("favorites")) || [];

function renderFavs() {
  toggleFavs.textContent = `Favorites (${favorites.length})`;

  if (favorites.length === 0) {
    favList.innerHTML = `<li>No saved quotes yet.</li>`;
    return;
  }

  favList.innerHTML = favorites
    .map(
      (item, i) => `
        <li>
          <span>"${item.quote}" — <b>${item.author}</b></span>
          <button class="del-btn" data-index="${i}" type="button">✕</button>
        </li>
      `
    )
    .join("");
}

async function getQuote() {
  current = null;
  quoteEl.textContent = '"Loading quote..."';
  authorEl.textContent = "";
  newBtn.disabled = true;
  copyBtn.disabled = true;
  favBtn.disabled = true;

  try {
    const res = await fetch("https://dummyjson.com/quotes/random");
    const data = await res.json();

    current = { quote: data.quote, author: data.author };
    quoteEl.textContent = `"${current.quote}"`;
    authorEl.textContent = `— ${current.author}`;
    copyBtn.disabled = false;
    favBtn.disabled = false;
  } catch {
    quoteEl.textContent = '"Failed to load quote."';
  } finally {
    newBtn.disabled = false;
  }
}

newBtn.addEventListener("click", getQuote);

copyBtn.addEventListener("click", async () => {
  if (!current) return;
  await navigator.clipboard.writeText(`"${current.quote}" — ${current.author}`);
  copyBtn.textContent = "✓ Copied!";
  setTimeout(() => {
    copyBtn.textContent = "Copy";
  }, 1500);
});

favBtn.addEventListener("click", () => {
  if (!current) return;

  const exists = favorites.some((item) => item.quote === current.quote);
  if (!exists) {
    favorites.push(current);
    localStorage.setItem("favorites", JSON.stringify(favorites));
    renderFavs();
  }
});

toggleFavs.addEventListener("click", () => {
  favList.classList.toggle("hidden");
});

favList.addEventListener("click", (e) => {
  if (!e.target.classList.contains("del-btn")) return;
  favorites.splice(e.target.dataset.index, 1);
  localStorage.setItem("favorites", JSON.stringify(favorites));
  renderFavs();
});

renderFavs();
getQuote();
