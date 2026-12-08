// Live filter on the home page: every card carries a pre-normalized `data-search` text.
const normalize = (text) =>
  text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[^0-9a-z]+/g, " ")
    .trim();

const filter = (query) => {
  const terms = normalize(query).split(" ").filter(Boolean);
  let visibleTotal = 0;
  for (const section of document.querySelectorAll("[data-genre-section]")) {
    let visible = 0;
    for (const card of section.querySelectorAll(".card")) {
      const match = terms.every((term) => card.dataset.search.includes(term));
      card.hidden = !match;
      if (match) visible++;
    }
    section.hidden = visible === 0;
    visibleTotal += visible;
  }
  const empty = document.getElementById("no-results");
  if (empty) empty.hidden = visibleTotal > 0;
};

document.addEventListener("DOMContentLoaded", () => {
  const input = document.getElementById("search");
  const headerInput = document.querySelector(".search-form input");

  document.addEventListener("keydown", (event) => {
    const target = input ?? headerInput;
    if (event.key === "/" && target && document.activeElement !== target) {
      event.preventDefault();
      target.focus();
    }
  });

  if (!input) return;
  const params = new URLSearchParams(location.search);
  input.value = params.get("q") ?? "";
  filter(input.value);

  input.addEventListener("input", () => {
    filter(input.value);
    const url = new URL(location.href);
    if (input.value) url.searchParams.set("q", input.value);
    else url.searchParams.delete("q");
    history.replaceState(null, "", url);
  });
  input.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      input.value = "";
      input.dispatchEvent(new Event("input"));
    }
  });
});
