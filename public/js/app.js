/**
 * Frontend logic: loads offers from the API, renders them, and re-loads
 * them when the filters change.
 */

const offersList = document.getElementById("offers");
const message = document.getElementById("status-message");
const filtersForm = document.getElementById("filters");

/**
 * @param {number} cents
 * @returns {string} e.g. "R$ 19.999,00"
 */
function formatPrice(cents) {
  return (cents / 100).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

/**
 * SQLite stores UTC as "YYYY-MM-DD HH:MM:SS"
 * the Z makes JS read it as UTC.
 */

function formatDate(value) {
  return new Date(value.replace(" ", "T") + "Z").toLocaleString("pt-BR");
}

/**
 * Builds one <li> for an offer.
 * textContent (not innerHTML) so data can't inject HTML.
 */
function renderOffer(offer) {
  const li = document.createElement("li");
  li.className = `offer offer--${offer.type}`;

  const title = document.createElement("h3");
  title.textContent = `${offer.category_name}: ${offer.manufacturer_name} ${offer.model_name} (${offer.product_name})`;

  const meta = document.createElement("p");
  meta.textContent =
    `${offer.type === "sell" ? "Selling" : "Wanted"} · ${offer.condition} · ` +
    `${offer.release_year} · ${offer.seller}, ${offer.city}`;

  const price = document.createElement("p");
  price.className = "price";
  price.textContent = formatPrice(offer.price_cents);

  const desc = document.createElement("p");
  desc.textContent = offer.description || "";

  const date = document.createElement("small");
  date.textContent = formatDate(offer.created_at);

  const del = document.createElement("button");
  del.type = "button";
  del.textContent = "Delete";
  del.addEventListener("click", async () => {
    if (!confirm("Delete this offer?")) return;
    const response = await fetch(`/api/offers/${offer.id}`, {
      method: "DELETE",
    });
    if (response.ok) loadOffers();
    else message.textContent = "Could not delete the offer.";
  });

  const edit = document.createElement("a");
  edit.href = `submit.html?edit=${offer.id}`;
  edit.className = "button";
  edit.textContent = "Edit";

  const actions = document.createElement("div");
  actions.className = "actions";
  actions.append(edit, del);

  li.append(title, meta, price, desc, date, actions);
  return li;
}

/**
 * Fetches offers using the current filter values and shows them.
 */
async function loadOffers() {
  const params = new URLSearchParams(new FormData(filtersForm));

  // Drop empty filters, or the server gets "?type=" and answers 400
  for (const [key, value] of [...params.entries()]) {
    if (value === "") params.delete(key);
  }

  const query = params.toString() ? `?${params}` : "";

  message.textContent = "Loading...";
  try {
    const response = await fetch(`/api/offers${query}`);
    const data = await response.json();
    if (!response.ok) {
      message.textContent = data.error || "Could not load offers.";
      return;
    }
    offersList.replaceChildren(...data.map(renderOffer));
    message.textContent = data.length ? "" : "No offers match these filters.";
  } catch (err) {
    console.error(err);
    message.textContent = "Could not reach the server.";
  }
}

/** Fills the category dropdown from the API. */
async function loadCategories() {
  const response = await fetch("/api/categories");
  const categories = await response.json();
  const select = document.getElementById("category-filter");
  for (const c of categories) {
    select.append(new Option(c.name, c.id));
  }
}

/** Fills the manufacturer dropdown from the API. */
async function loadManufacturers() {
  const response = await fetch("/api/manufacturers");
  const manufacturers = await response.json();
  const select = document.getElementById("manufacturer-filter");
  for (const m of manufacturers) {
    select.append(new Option(m.name, m.id));
  }
}

filtersForm.addEventListener("submit", (event) => {
  event.preventDefault(); // stay on the page; re-fetch instead
  loadOffers();
});
filtersForm.addEventListener("reset", () => setTimeout(loadOffers, 0)); // after the form clears

loadCategories();
loadManufacturers();
loadOffers();
