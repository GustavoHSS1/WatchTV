// ==========================================================
// CONFIGURAÇÃO — cole sua chave da API do TMDB aqui embaixo
// Como conseguir: crie uma conta em themoviedb.org, vá em
// Configurações > API e copie a "API Key (v3 auth)".
// ==========================================================
const TMDB_API_KEY = "40bc08993f3b130520418132a314815b";

const IMG_BASE = "https://image.tmdb.org/t/p/w342";
const API_BASE = "https://api.themoviedb.org/3";
const FAVORITES_KEY = "cinebusca:favoritos";

// ----------------------------------------------------------
// Estado
// ----------------------------------------------------------
let currentTab = "filmes"; // filmes | series | favoritos
let currentQuery = "";
let favorites = loadFavorites();

// ----------------------------------------------------------
// Elementos
// ----------------------------------------------------------
const form = document.getElementById("search-form");
const input = document.getElementById("search-input");
const resultsEl = document.getElementById("results");
const statusEl = document.getElementById("status");
const tabs = document.querySelectorAll(".tab");
const favCountEl = document.getElementById("fav-count");

// ----------------------------------------------------------
// Favoritos (localStorage)
// ----------------------------------------------------------
function loadFavorites() {
  try {
    const raw = localStorage.getItem(FAVORITES_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (err) {
    console.error("Erro ao ler favoritos:", err);
    return [];
  }
}

function saveFavorites() {
  try {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
  } catch (err) {
    console.error("Erro ao salvar favoritos:", err);
  }
  updateFavCount();
}

function isFavorited(id, mediaType) {
  return favorites.some((f) => f.id === id && f.mediaType === mediaType);
}

function toggleFavorite(item) {
  const idx = favorites.findIndex(
    (f) => f.id === item.id && f.mediaType === item.mediaType
  );
  if (idx >= 0) {
    favorites.splice(idx, 1);
  } else {
    favorites.push(item);
  }
  saveFavorites();
}

function updateFavCount() {
  favCountEl.textContent = favorites.length;
}

// ----------------------------------------------------------
// Abas
// ----------------------------------------------------------
tabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    tabs.forEach((t) => {
      t.classList.remove("is-active");
      t.setAttribute("aria-selected", "false");
    });
    tab.classList.add("is-active");
    tab.setAttribute("aria-selected", "true");
    currentTab = tab.dataset.tab;

    if (currentTab === "favoritos") {
      renderFavorites();
    } else if (currentQuery) {
      runSearch(currentQuery);
    } else {
      loadPopular();
    }
  });
});

// ----------------------------------------------------------
// Busca
// ----------------------------------------------------------
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const query = input.value.trim();
  if (!query) return;
  currentQuery = query;

  if (currentTab === "favoritos") {
    // troca automaticamente para "filmes" ao buscar a partir da aba de favoritos
    tabs.forEach((t) => {
      t.classList.toggle("is-active", t.dataset.tab === "filmes");
      t.setAttribute("aria-selected", t.dataset.tab === "filmes" ? "true" : "false");
    });
    currentTab = "filmes";
  }

  runSearch(currentQuery);
});

async function runSearch(query) {
  if (!TMDB_API_KEY || TMDB_API_KEY === "COLE_SUA_CHAVE_AQUI") {
    showStatus(
      "Falta configurar a chave da API do TMDB. Abra script.js e cole sua chave na constante TMDB_API_KEY."
    );
    return;
  }

  const mediaType = currentTab === "series" ? "tv" : "movie";
  showStatus("Buscando na bilheteria...");
  resultsEl.innerHTML = "";

  try {
    const url = `${API_BASE}/search/${mediaType}?api_key=${TMDB_API_KEY}&language=pt-BR&query=${encodeURIComponent(
      query
    )}`;
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`Erro na API: ${response.status}`);
    }

    const data = await response.json();
    const items = (data.results || []).map((r) => normalizeItem(r, mediaType));

    if (items.length === 0) {
      showStatus("Nenhum resultado encontrado. Tente outro título.");
      return;
    }

    hideStatus();
    renderResults(items);
  } catch (err) {
    console.error(err);
    showStatus("Não foi possível buscar agora. Verifique sua conexão ou a chave da API.");
  }
}

async function loadPopular() {
  if (!TMDB_API_KEY || TMDB_API_KEY === "COLE_SUA_CHAVE_AQUI") {
    showStatus(
      "Falta configurar a chave da API do TMDB. Abra script.js e cole sua chave na constante TMDB_API_KEY."
    );
    return;
  }

  const mediaType = currentTab === "series" ? "tv" : "movie";
  showStatus("Carregando os mais populares...");
  resultsEl.innerHTML = "";

  try {
    const url = `${API_BASE}/${mediaType}/popular?api_key=${TMDB_API_KEY}&language=pt-BR&page=1`;
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`Erro na API: ${response.status}`);
    }

    const data = await response.json();
    const items = (data.results || []).map((r) => normalizeItem(r, mediaType));

    hideStatus();
    renderResults(items);
  } catch (err) {
    console.error(err);
    showStatus("Não foi possível carregar os populares agora.");
  }
}

function normalizeItem(raw, mediaType) {
  return {
    id: raw.id,
    mediaType,
    title: mediaType === "tv" ? raw.name : raw.title,
    year: (mediaType === "tv" ? raw.first_air_date : raw.release_date || "").slice(0, 4) || "—",
    poster: raw.poster_path ? `${IMG_BASE}${raw.poster_path}` : null,
    rating: raw.vote_average ? raw.vote_average.toFixed(1) : "—",
  };
}

// ----------------------------------------------------------
// Renderização
// ----------------------------------------------------------
function renderResults(items) {
  resultsEl.innerHTML = items.map(renderTicket).join("");
  attachFavButtons();
}

function renderFavorites() {
  currentQuery = "";
  input.value = "";
  if (favorites.length === 0) {
    resultsEl.innerHTML = "";
    showStatus("Você ainda não reservou nenhum favorito.");
    return;
  }
  hideStatus();
  resultsEl.innerHTML = favorites.map(renderTicket).join("");
  attachFavButtons();
}

function renderTicket(item) {
  const favorited = isFavorited(item.id, item.mediaType);
  const posterHtml = item.poster
    ? `<img class="ticket__poster" src="${item.poster}" alt="Pôster de ${escapeHtml(item.title)}" loading="lazy">`
    : `<div class="ticket__poster" style="display:flex;align-items:center;justify-content:center;color:var(--muted);font-size:0.8rem;">sem pôster</div>`;

  return `
    <article class="ticket ${favorited ? "is-favorited" : ""}" data-id="${item.id}" data-media="${item.mediaType}">
      <div class="ticket__poster-wrap">
        ${posterHtml}
        <span class="ticket__score">★ ${item.rating}</span>
      </div>
      <div class="ticket__perforation"></div>
      <div class="ticket__body">
        <p class="ticket__title">${escapeHtml(item.title)}</p>
        <p class="ticket__year">${item.year}</p>
        <button class="fav-btn ${favorited ? "is-favorited" : ""}" type="button" data-id="${item.id}" data-media="${item.mediaType}">
          ${favorited ? "Reservado ✓" : "Favoritar"}
        </button>
      </div>
    </article>
  `;
}

function attachFavButtons() {
  document.querySelectorAll(".fav-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = Number(btn.dataset.id);
      const mediaType = btn.dataset.media;

      let item = favorites.find((f) => f.id === id && f.mediaType === mediaType);
      if (!item) {
        // reconstrói o item a partir do card exibido na tela
        const card = btn.closest(".ticket");
        item = {
          id,
          mediaType,
          title: card.querySelector(".ticket__title").textContent,
          year: card.querySelector(".ticket__year").textContent,
          poster: card.querySelector("img.ticket__poster")?.getAttribute("src") || null,
          rating: card.querySelector(".ticket__score").textContent.replace("★ ", ""),
        };
      }

      toggleFavorite(item);

      if (currentTab === "favoritos") {
        renderFavorites();
      } else {
        const card = btn.closest(".ticket");
        const nowFavorited = isFavorited(id, mediaType);
        card.classList.toggle("is-favorited", nowFavorited);
        btn.classList.toggle("is-favorited", nowFavorited);
        btn.textContent = nowFavorited ? "Reservado ✓" : "Favoritar";
      }
    });
  });
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str ?? "";
  return div.innerHTML;
}

function showStatus(message) {
  statusEl.textContent = message;
  statusEl.hidden = false;
}

function hideStatus() {
  statusEl.hidden = true;
  statusEl.textContent = "";
}

// ----------------------------------------------------------
// Inicialização
// ----------------------------------------------------------
updateFavCount();
loadPopular();