/**
 * Home page: three cascading dropdowns (category -> manufacturer -> product).
 * Each choice narrows the next list through the API, so impossible
 * combinations (like a CPU made by NVIDIA) cannot be picked.
 * Search goes to product.html?id=N.
 */

const categorySelect = document.getElementById("category-select");
const manufacturerSelect = document.getElementById("manufacturer-select");
const productSelect = document.getElementById("product-select");
const searchButton = document.getElementById("search-button");
const searchForm = document.getElementById("search-form");
const searchMessage = document.getElementById("search-message");

/** Fetches JSON; throws an Error with the server's message on a non-2xx. */
async function getJson(url) {
  const response = await fetch(url);
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "Request failed");
  return data;
}

/** Replaces a dropdown's options with a placeholder plus the given [label, value] pairs. */
function fillSelect(select, placeholder, items) {
  select.replaceChildren(new Option(placeholder, ""));
  for (const [label, value] of items) select.append(new Option(label, value));
}

/** Search is only possible once a product is chosen. */
function updateSearchButton() {
  searchButton.disabled = !productSelect.value;
}

/** Loads the products matching the chosen category (and manufacturer, if any). */
async function loadProducts() {
  const params = new URLSearchParams({ category: categorySelect.value });
  if (manufacturerSelect.value)
    params.set("manufacturer", manufacturerSelect.value);
  const products = await getJson(`/api/products?${params}`);

  fillSelect(
    productSelect,
    products.length ? "Choose a product..." : "No products here",
    products.map((p) => {
      const line = p.line_name ? ` ${p.line_name}` : "";
      return [
        `${p.manufacturer_name}${line} ${p.model_name} (${p.name})`,
        p.id,
      ];
    }),
  );
  productSelect.disabled = products.length === 0;
  updateSearchButton();
}

categorySelect.addEventListener("change", async () => {
  searchMessage.textContent = "";
  manufacturerSelect.disabled = true;
  productSelect.disabled = true;
  fillSelect(manufacturerSelect, "Any manufacturer", []);
  fillSelect(productSelect, "Choose a category first...", []);
  updateSearchButton();
  if (!categorySelect.value) return;

  try {
    const manufacturers = await getJson(
      `/api/manufacturers?category=${categorySelect.value}`,
    );
    fillSelect(
      manufacturerSelect,
      "Any manufacturer",
      manufacturers.map((m) => [m.name, m.id]),
    );
    manufacturerSelect.disabled = false;
    await loadProducts();
  } catch (err) {
    searchMessage.textContent = err.message;
  }
});

manufacturerSelect.addEventListener("change", async () => {
  try {
    await loadProducts();
  } catch (err) {
    searchMessage.textContent = err.message;
  }
});

productSelect.addEventListener("change", updateSearchButton);

searchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (productSelect.value) {
    window.location.href = `product.html?id=${encodeURIComponent(productSelect.value)}`;
  }
});

async function init() {
  try {
    const categories = await getJson("/api/categories");
    fillSelect(
      categorySelect,
      "Choose a category...",
      categories.map((c) => [c.name, c.id]),
    );
  } catch (err) {
    searchMessage.textContent = "Could not load categories.";
  }
}

init();
