/**
 * Product page: shows one catalogue entry, the best sell and buy prices for
 * the chosen condition, and the list of active offers.
 * The product id comes from the URL: product.html?id=2
 */

const productId = new URLSearchParams(window.location.search).get("id");
const message = document.getElementById("product-message");
const conditionSelect = document.getElementById("condition-select");

/** Builds a readable description from the catalogue fields. */
function describeProduct(p) {
  const line = p.line_name ? ` in the ${p.line_name} line` : "";
  return (
    `${p.model_name}, a ${p.category_name} designed by ${p.designer_name}. ` +
    `This version is the "${p.name}" built by ${p.manufacturer_name}${line}.`
  );
}

/** Builds one expandable row. <details> opens and closes with no JS. */
function renderOfferCard(offer) {
  const card = document.createElement("li");
  const details = document.createElement("details");
  details.className = `offer-card offer-card--${offer.type}`;

  const summary = document.createElement("summary");

  const thumb = document.createElement("span");
  thumb.className = "thumb";
  thumb.setAttribute("aria-hidden", "true");
  thumb.textContent = "▣";

  const name = document.createElement("span");
  name.className = "card-name";
  name.textContent = `${offer.type === "sell" ? "SELL" : "BUY"} · ${offer.condition} · ${offer.seller}`;

  const price = document.createElement("span");
  price.className = "price";
  price.textContent = formatPrice(offer.price_cents);

  summary.append(thumb, name, price);

  const body = document.createElement("div");
  body.className = "card-body";
  const desc = document.createElement("p");
  desc.textContent = offer.description || "No description.";
  const who = document.createElement("p");
  who.textContent = `${offer.seller}, ${offer.city}`;
  const date = document.createElement("small");
  date.textContent = formatDate(offer.created_at);
  body.append(desc, who, date);

  details.append(summary, body);
  card.append(details);
  return card;
}

/** Fetches JSON; throws an Error with the server's message on a non-2xx. */
async function getJson(url) {
  const response = await fetch(url);
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "Request failed");
  return data;
}

/** Loads the best prices for the selected condition. */
async function loadPrices() {
  const condition = conditionSelect.value;
  const query = condition ? `?condition=${encodeURIComponent(condition)}` : "";
  const prices = await getJson(`/api/products/${productId}/prices${query}`);
  document.getElementById("lowest-sell").textContent =
    prices.lowest_sell === null ? "-" : formatPrice(prices.lowest_sell);
  document.getElementById("highest-buy").textContent =
    prices.highest_buy === null ? "-" : formatPrice(prices.highest_buy);
}

/** Loads the active offers of both types and fills the counts and the list. */
async function loadOffers() {
  const params = new URLSearchParams({ product: productId, status: "active" });
  if (conditionSelect.value) params.set("condition", conditionSelect.value);
  const offers = await getJson(`/api/offers?${params}`);

  // sellers: cheapest first; buyers: highest bid first
  const sells = offers
    .filter((o) => o.type === "sell")
    .sort((a, b) => a.price_cents - b.price_cents);
  const buys = offers
    .filter((o) => o.type === "buy")
    .sort((a, b) => b.price_cents - a.price_cents);

  document.getElementById("sell-count").textContent = sells.length;
  document.getElementById("buy-count").textContent = buys.length;

  const list = document.getElementById("offer-list");
  const rows = [...sells, ...buys];
  if (rows.length === 0) {
    const empty = document.createElement("li");
    empty.textContent = "No offers.";
    list.replaceChildren(empty);
  } else {
    list.replaceChildren(...rows.map(renderOfferCard));
  }
}

/** Reloads prices, counts and the list for the current condition. */
async function refresh() {
  try {
    await Promise.all([loadPrices(), loadOffers()]);
    message.textContent = "";
  } catch (err) {
    message.textContent = err.message;
  }
}

async function init() {
  if (!productId || !/^\d+$/.test(productId)) {
    message.textContent =
      "No product selected. Go back to the home page and search for one.";
    return;
  }
  try {
    const product = await getJson(`/api/products/${productId}`);
    document.title = `${product.manufacturer_name} ${product.model_name} - pmakt`;
    document.getElementById("product-title").textContent =
      `${product.manufacturer_name} ${product.model_name} (${product.name})`;
    document.getElementById("product-year").textContent =
      `Year: ${product.release_year}`;
    document.getElementById("product-description").textContent =
      describeProduct(product);
    document.getElementById("product-image").textContent =
      product.category_name;
    document.getElementById("product-info").hidden = false;
    document.getElementById("summaries").hidden = false;
    document.getElementById("offers-section").hidden = false;
  } catch (err) {
    message.textContent = err.message;
    return;
  }
  conditionSelect.addEventListener("change", refresh);
  refresh();
}

init();
