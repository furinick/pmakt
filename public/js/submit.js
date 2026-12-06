/**
 * Create/edit offer page. With no query string it creates an offer (POST).
 * With ?edit=ID it loads that offer into the form and saves with PUT.
 * Validates on the client first, then shows the server's messages if any.
 */

const offerForm = document.getElementById("offer-form");
const formErrors = document.getElementById("form-errors");
const editId = new URLSearchParams(window.location.search).get("edit");

/**
 * Checks the form values on the client.
 * @param {Object} v - values from the form (all strings).
 * @returns {Object} map of field name -> message; empty when valid.
 */
function validateOfferForm(v) {
  const errors = {};
  if (!["sell", "buy"].includes(v.type)) errors.type = "Choose sell or buy.";
  if (!v.product_id) errors.product_id = "Choose a product.";
  if (!v.user_id) errors.user_id = "Choose who is posting.";
  if (!v.condition) errors.condition = "Choose a condition.";
  const price = Number(v.price);
  if (v.price === "" || Number.isNaN(price) || price <= 0) {
    errors.price = "Enter a price greater than zero.";
  }
  if (v.description.length > 500)
    errors.description = "At most 500 characters.";
  return errors;
}

/** Shows a field -> message map next to the fields, and clears the rest. */
function showFieldErrors(errors) {
  for (const span of offerForm.querySelectorAll(".error")) {
    span.textContent = errors[span.dataset.for] || "";
  }
}

/** Shows server-side problems (the `details` array of a 400) as a list. */
function showServerErrors(messages) {
  formErrors.replaceChildren(
    ...messages.map((text) => {
      const li = document.createElement("li");
      li.textContent = text;
      return li;
    }),
  );
}

offerForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  showServerErrors([]);

  const values = Object.fromEntries(new FormData(offerForm));
  const errors = validateOfferForm(values);
  showFieldErrors(errors);
  if (Object.keys(errors).length) return; // stop here, never hit the server

  const body = {
    type: values.type,
    product_id: Number(values.product_id),
    user_id: Number(values.user_id),
    condition: values.condition,
    price_cents: Math.round(Number(values.price) * 100), // reais -> cents
    description: values.description,
    status: values.status || "active",
  };

  const url = editId ? `/api/offers/${editId}` : "/api/offers";
  try {
    const response = await fetch(url, {
      method: editId ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!response.ok) {
      const data = await response.json();
      showServerErrors(
        data.details || [data.error || "Could not save the offer."],
      );
      return;
    }
    window.location.href = "offers.html"; // see the result in the list
  } catch (err) {
    showServerErrors(["Could not reach the server."]);
  }
});

/** Fills the product and seller dropdowns. */
async function loadFormOptions() {
  const [products, users] = await Promise.all([
    fetch("/api/products").then((r) => r.json()),
    fetch("/api/users").then((r) => r.json()),
  ]);
  const productSelect = document.getElementById("product-select");
  for (const p of products) {
    const line = p.line_name ? ` ${p.line_name}` : "";
    productSelect.append(
      new Option(
        `${p.manufacturer_name}${line} ${p.model_name} (${p.name})`,
        p.id,
      ),
    );
  }
  const userSelect = document.getElementById("user-select");
  for (const u of users) {
    userSelect.append(new Option(`${u.username} (${u.city})`, u.id));
  }
}

/** Edit mode: switches the texts and copies the stored offer into the fields. */
async function loadOfferForEditing() {
  document.getElementById("new-title").textContent = "Edit offer";
  document.getElementById("submit-button").textContent = "Save changes";
  document.getElementById("status-field").hidden = false;
  document.title = "Edit offer - pmakt";

  const response = await fetch(`/api/offers/${encodeURIComponent(editId)}`);
  const offer = await response.json();
  if (!response.ok) {
    showServerErrors([offer.error || "Could not load the offer."]);
    return;
  }

  const f = offerForm.elements;
  f.type.value = offer.type;
  f.product_id.value = offer.product_id;
  f.user_id.value = offer.user_id;
  f.condition.value = offer.condition;
  f.price.value = (offer.price_cents / 100).toFixed(2); // cents -> reais
  f.description.value = offer.description ?? "";
  f.status.value = offer.status;
}

async function init() {
  await loadFormOptions(); // the dropdowns must exist before we can select in them
  if (editId) await loadOfferForEditing();
}

init();
