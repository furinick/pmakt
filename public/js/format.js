/**
 * Formatting helpers shared by the pages.
 */

/** @param {number} cents @returns {string} e.g. "R$ 19.999,00" */
function formatPrice(cents) {
  return (cents / 100).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

/** SQLite stores UTC as "YYYY-MM-DD HH:MM:SS"; the Z makes JS read it as UTC. */
function formatDate(value) {
  return new Date(value.replace(" ", "T") + "Z").toLocaleString("pt-BR");
}
