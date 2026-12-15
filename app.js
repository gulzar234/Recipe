"use strict";

/* =========================================================
   FindToEat — recipe finder
   API: TheMealDB (https://www.themealdb.com/api.php)
   Free test key "1" is part of the URL, no registration needed.
   ========================================================= */

const API = "https://www.themealdb.com/api/json/v1/1/";
const IMG = "https://www.themealdb.com/images/";

const HOME_CARDS = 9; // 3 x 3 grid like in the design
const SEARCH_DELAY = 400; // ms

/* Categories shown in the design (same order) */
const CATEGORIES = [
  "Vegetarian",
  "Beef",
  "Chicken",
  "Dessert",
  "Lamb",
  "Miscellaneous",
  "Pasta",
  "Pork",
].map((name) => ({ name, img: `${IMG}category/${name.toLowerCase()}.png` }));

/* ---------- DOM ---------- */
const $ = (id) => document.getElementById(id);

const els = {
  home: $("page-home"),
  recipe: $("page-recipe"),
  surpriseBtn: $("surpriseBtn"),
  searchForm: $("searchForm"),
  searchInput: $("searchInput"),
  categories: $("categories"),
  grid: $("mealGrid"),
  status: $("status"),
  pageStatus: $("pageStatus"),
  recipeTitle: $("recipeTitle"),
  recipeImage: $("recipeImage"),
  recipeTag: $("recipeTag"),
  ingredients: $("ingredients"),
  instructions: $("instructions"),
  modal: $("modal"),
  modalImage: $("modalImage"),
  modalTitle: $("modalTitle"),
  modalTag: $("modalTag"),
  modalView: $("modalView"),
  modalChange: $("modalChange"),
};

/* ---------- State ---------- */
let activeCategory = null;
let homeCache = null;
let requestId = 0; // protects from out-of-order responses
let lastFocus = null;

/* =========================================================
   API
   ========================================================= */

async function api(path) {
  const response = await fetch(API + path);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
}

/** Meals of one category (list has no category field, so we add it) */
async function fetchByCategory(category) {
  const data = await api(`filter.php?c=${encodeURIComponent(category)}`);
  return (data.meals || []).map((m) => ({
    id: m.idMeal,
    name: m.strMeal,
    img: m.strMealThumb,
    category,
  }));
}

async function searchMeals(query) {
  const data = await api(`search.php?s=${encodeURIComponent(query)}`);
  return (data.meals || []).map(normalizeMeal);
}

async function fetchRandom() {
  const data = await api("random.php");
  return normalizeMeal(data.meals[0]);
}

async function fetchMeal(id) {
  const data = await api(`lookup.php?i=${encodeURIComponent(id)}`);
  return data.meals ? data.meals[0] : null;
}

/** Search / random responses are full objects — keep only what a card needs */
function normalizeMeal(m) {
  return { id: m.idMeal, name: m.strMeal, img: m.strMealThumb, category: m.strCategory };
}

/* =========================================================
   Helpers
   ========================================================= */

function shuffle(list) {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function showStatus(el, text, retry) {
  el.textContent = text;
  if (retry) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = "Try again";
    btn.addEventListener("click", retry);
    el.append(btn);
  }
  el.hidden = !text;
}

function hideStatus(el) {
  el.hidden = true;
  el.textContent = "";
}

/* =========================================================
   Home: categories + grid
   ========================================================= */

function renderCategories() {
  els.categories.replaceChildren();
  CATEGORIES.forEach((cat) => {
    const li = document.createElement("li");
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "cat";
    btn.dataset.name = cat.name;
    btn.setAttribute("aria-pressed", "false");

    const img = document.createElement("img");
    img.src = cat.img;
    img.alt = "";
    img.loading = "lazy";

    const label = document.createElement("span");
    label.textContent = cat.name;

    btn.append(img, label);
    li.append(btn);
    els.categories.append(li);
  });
}

function markActiveCategory() {
  els.categories.querySelectorAll(".cat").forEach((btn) => {
    const on = btn.dataset.name === activeCategory;
    btn.classList.toggle("is-active", on);
    btn.setAttribute("aria-pressed", String(on));
  });
}

function renderMeals(meals) {
  els.grid.replaceChildren();
  meals.forEach((meal) => {
    const li = document.createElement("li");
    const a = document.createElement("a");
    a.className = "card";
    a.href = `#/meal/${meal.id}`;

    const img = document.createElement("img");
    img.className = "card__img";
    img.src = meal.img + "/preview";
    img.alt = meal.name;
    img.loading = "lazy";
    img.addEventListener("error", () => {
      if (img.src.endsWith("/preview")) img.src = meal.img; // fallback to full image
    });

    const body = document.createElement("div");
    body.className = "card__body";

    const title = document.createElement("h3");
    title.className = "card__title";
    title.textContent = meal.name;

    body.append(title);
    if (meal.category) {
      const tag = document.createElement("span");
      tag.className = "tag";
      tag.textContent = meal.category;
      body.append(tag);
    }

    a.append(img, body);
    li.append(a);
    els.grid.append(li);
  });
}

async function loadHome() {
  const id = ++requestId;
  activeCategory = null;
  markActiveCategory();

  if (homeCache) {
    renderMeals(homeCache);
    hideStatus(els.status);
    return;
  }

  els.grid.replaceChildren();
  showStatus(els.status, "Loading recipes…");

  try {
    // one request per category, then take a couple of random dishes from each
    const results = await Promise.allSettled(CATEGORIES.map((c) => fetchByCategory(c.name)));
    if (id !== requestId) return;

    const picked = results
      .filter((r) => r.status === "fulfilled")
      .flatMap((r) => shuffle(r.value).slice(0, 2));

    if (!picked.length) throw new Error("No data");

    homeCache = shuffle(picked).slice(0, HOME_CARDS);
    renderMeals(homeCache);
    hideStatus(els.status);
  } catch (err) {
    if (id !== requestId) return;
    console.error("[FindToEat]", err);
    showStatus(els.status, "Could not load recipes. Check your connection.", loadHome);
  }
}

async function loadCategory(name) {
  const id = ++requestId;
  activeCategory = name;
  markActiveCategory();
  els.searchInput.value = "";
  els.grid.replaceChildren();
  showStatus(els.status, "Loading recipes…");

  try {
    const meals = await fetchByCategory(name);
    if (id !== requestId) return;
    renderMeals(meals);
    showStatus(els.status, meals.length ? "" : "No recipes in this category.");
  } catch (err) {
    if (id !== requestId) return;
    console.error("[FindToEat]", err);
    showStatus(els.status, "Could not load recipes.", () => loadCategory(name));
  }
}

async function runSearch(query) {
  const q = query.trim();
  if (!q) return loadHome();

  const id = ++requestId;
  activeCategory = null;
  markActiveCategory();
  els.grid.replaceChildren();
  showStatus(els.status, "Searching…");

  try {
    const meals = await searchMeals(q);
    if (id !== requestId) return;
    renderMeals(meals);
    showStatus(els.status, meals.length ? "" : `Nothing found for “${q}”.`);
  } catch (err) {
    if (id !== requestId) return;
    console.error("[FindToEat]", err);
    showStatus(els.status, "Search failed. Check your connection.", () => runSearch(q));
  }
}

/* =========================================================
   Recipe page
   ========================================================= */

/** Collects strIngredient1..20 + strMeasure1..20 */
function getIngredients(meal) {
  const list = [];
  for (let i = 1; i <= 20; i++) {
    const name = (meal[`strIngredient${i}`] || "").trim();
    if (!name) continue;
    list.push({ name, measure: (meal[`strMeasure${i}`] || "").trim() });
  }
  return list;
}

function renderRecipe(meal) {
  document.title = `${meal.strMeal} — FindToEat`;
  els.recipeTitle.textContent = meal.strMeal;
  els.recipeImage.src = meal.strMealThumb;
  els.recipeImage.alt = meal.strMeal;
  els.recipeTag.textContent = meal.strCategory || "";
  els.recipeTag.hidden = !meal.strCategory;

  els.ingredients.replaceChildren();
  getIngredients(meal).forEach(({ name, measure }) => {
    const li = document.createElement("li");
    li.className = "ingredient";

    const img = document.createElement("img");
    img.src = `${IMG}ingredients/${encodeURIComponent(name)}-Small.png`;
    img.alt = "";
    img.loading = "lazy";
    img.addEventListener("error", () => img.remove());

    const n = document.createElement("span");
    n.className = "ingredient__name";
    n.textContent = name;

    const m = document.createElement("span");
    m.className = "ingredient__measure";
    m.textContent = measure;

    li.append(img, n, m);
    els.ingredients.append(li);
  });

  els.instructions.replaceChildren();
  (meal.strInstructions || "")
    .split(/\r?\n+/)
    .map((line) => line.trim())
    .filter(Boolean)
    .forEach((line) => {
      const p = document.createElement("p");
      p.textContent = line;
      els.instructions.append(p);
    });
}

async function loadRecipe(idMeal) {
  const id = ++requestId;
  els.home.hidden = true;
  els.recipe.hidden = true;
  showStatus(els.pageStatus, "Loading recipe…");

  try {
    const meal = await fetchMeal(idMeal);
    if (id !== requestId) return;
    if (!meal) {
      showStatus(els.pageStatus, "Recipe not found.");
      return;
    }
    renderRecipe(meal);
    hideStatus(els.pageStatus);
    els.recipe.hidden = false;
  } catch (err) {
    if (id !== requestId) return;
    console.error("[FindToEat]", err);
    showStatus(els.pageStatus, "Could not load the recipe.", () => loadRecipe(idMeal));
  }
}

/* =========================================================
   Surprise modal
   ========================================================= */

async function loadSurprise() {
  els.modalChange.disabled = true;
  els.modalTitle.textContent = "Loading…";
  els.modalTag.hidden = true;

  try {
    const meal = await fetchRandom();
    els.modalImage.src = meal.img;
    els.modalImage.alt = meal.name;
    els.modalTitle.textContent = meal.name;
    els.modalTag.textContent = meal.category || "";
    els.modalTag.hidden = !meal.category;
    els.modalView.href = `#/meal/${meal.id}`;
  } catch (err) {
    console.error("[FindToEat]", err);
    els.modalTitle.textContent = "Could not load a recipe. Try again.";
  } finally {
    els.modalChange.disabled = false;
  }
}

function openModal() {
  lastFocus = document.activeElement;
  els.modalImage.removeAttribute("src");
  els.modal.hidden = false;
  document.body.style.overflow = "hidden";
  loadSurprise();
  els.modalChange.focus();
}

function closeModal() {
  els.modal.hidden = true;
  document.body.style.overflow = "";
  lastFocus?.focus?.();
}

/* =========================================================
   Router: #/  and  #/meal/<id>
   ========================================================= */

function route() {
  if (!els.modal.hidden) closeModal();
  const match = location.hash.match(/^#\/meal\/(\d+)$/);
  window.scrollTo({ top: 0 });

  if (match) {
    loadRecipe(match[1]);
  } else {
    document.title = "FindToEat";
    hideStatus(els.pageStatus);
    els.recipe.hidden = true;
    els.home.hidden = false;
    if (!els.grid.children.length) loadHome();
  }
}

/* =========================================================
   Init
   ========================================================= */

function init() {
  renderCategories();

  els.categories.addEventListener("click", (e) => {
    const btn = e.target.closest(".cat");
    if (!btn) return;
    if (btn.dataset.name === activeCategory) {
      els.searchInput.value = "";
      loadHome();
    } else {
      loadCategory(btn.dataset.name);
    }
  });

  let timer;
  els.searchInput.addEventListener("input", () => {
    clearTimeout(timer);
    timer = setTimeout(() => runSearch(els.searchInput.value), SEARCH_DELAY);
  });
  els.searchForm.addEventListener("submit", (e) => {
    e.preventDefault();
    clearTimeout(timer);
    runSearch(els.searchInput.value);
  });

  els.surpriseBtn.addEventListener("click", openModal);
  els.modalChange.addEventListener("click", loadSurprise);
  els.modal.addEventListener("click", (e) => {
    if (e.target.closest("[data-close]")) closeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !els.modal.hidden) closeModal();
  });

  window.addEventListener("hashchange", route);
  route();
}

init();
