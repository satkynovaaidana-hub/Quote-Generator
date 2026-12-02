// Находим элементы HTML
const quoteElement = document.getElementById("quote");
const authorElement = document.getElementById("author");
const newQuoteButton = document.getElementById("new-quote");
const copyButton = document.getElementById("copy-quote");
const favoriteButton = document.getElementById("favorite-quote");
const favoritesList = document.getElementById("favorites-list");

const STORAGE_KEY = "quoteGeneratorFavorites";
let favorites = loadFavorites();

function loadFavorites() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch (error) {
    console.log(error);
    return [];
  }
}

function saveFavorites() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites));
  } catch (error) {
    console.log(error);
  }
}

function isInvalidQuote() {
  const text = quoteElement.textContent.trim();
  return (
    !text ||
    text === "Loading..." ||
    text === "Oops! Something went wrong."
  );
}

function renderFavorites() {
  favoritesList.innerHTML = "";

  if (favorites.length === 0) {
    const emptyItem = document.createElement("li");
    emptyItem.className = "favorites-empty";
    emptyItem.textContent = "No saved quotes yet.";
    favoritesList.appendChild(emptyItem);
    return;
  }

  favorites.forEach((item, index) => {
    const li = document.createElement("li");
    li.className = "favorite-item";

    const textWrap = document.createElement("div");
    textWrap.className = "favorite-text";
    textWrap.textContent = item.quote;

    if (item.author) {
      const authorSpan = document.createElement("span");
      authorSpan.className = "favorite-author";
      authorSpan.textContent = item.author;
      textWrap.appendChild(authorSpan);
    }

    const removeBtn = document.createElement("button");
    removeBtn.type = "button";
    removeBtn.className = "remove-fav-btn";
    removeBtn.textContent = "Delete";
    removeBtn.addEventListener("click", () => {
      favorites.splice(index, 1);
      saveFavorites();
      renderFavorites();
    });

    li.appendChild(textWrap);
    li.appendChild(removeBtn);
    favoritesList.appendChild(li);
  });
}

// Функция получения цитаты
async function getQuote() {
  try {
    // Показываем загрузку
    quoteElement.textContent = "Loading...";
    authorElement.textContent = "";

    // Отправляем запрос к API
    const response = await fetch(
      "https://dummyjson.com/quotes/random"
    );

    // Проверяем ответ
    if (!response.ok) {
      throw new Error("API Error");
    }

    // Получаем данные
    const data = await response.json();

    // Показываем цитату и автора
    quoteElement.textContent = `"${data.quote}"`;
    authorElement.textContent = "— " + data.author;
  } catch (error) {
    quoteElement.textContent = "Oops! Something went wrong.";
    authorElement.textContent = "Please try again.";
    console.log(error);
  }
}

// Кнопка получения новой цитаты
newQuoteButton.addEventListener("click", getQuote);

// Кнопка копирования
copyButton.addEventListener("click", async () => {
  const text = quoteElement.textContent + " " + authorElement.textContent;

  try {
    await navigator.clipboard.writeText(text);

    copyButton.textContent = "✓ Copied!";

    setTimeout(() => {
      copyButton.textContent = "📋 Copy";
    }, 1500);
  } catch (error) {
    alert("Unable to copy quote!");
  }
});

// Кнопка добавления в избранное
favoriteButton.addEventListener("click", () => {
  if (isInvalidQuote()) {
    return;
  }

  const currentQuote = quoteElement.textContent.trim();
  const currentAuthor = authorElement.textContent.trim();

  const alreadyExists = favorites.some(
    (item) => item.quote === currentQuote && item.author === currentAuthor
  );

  if (!alreadyExists) {
    favorites.unshift({
      quote: currentQuote,
      author: currentAuthor
    });
    saveFavorites();
    renderFavorites();
  }

  favoriteButton.textContent = "★ Saved";
  setTimeout(() => {
    favoriteButton.textContent = "⭐ Favorite";
  }, 1500);
});

// Загружаем избранное и цитату при открытии сайта
renderFavorites();
getQuote();
