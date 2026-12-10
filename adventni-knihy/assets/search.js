// Live filter on the home page: every card carries a pre-normalized `data-search` text.
const normalize = (text) =>
  text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[^0-9a-z]+/g, " ")
    .trim();

const booksCount = (n) => {
  if (n === 1) return "1 kniha";
  if (n >= 2 && n <= 4) return `${n} knihy`;
  return `${n} knih`;
};

// Shows cards matching every search term and, with `topOnly`, only someone's top picks.
const filter = (query, topOnly) => {
  const terms = normalize(query).split(" ").filter(Boolean);
  let visibleTotal = 0;
  for (const section of document.querySelectorAll("[data-genre-section]")) {
    let visible = 0;
    for (const card of section.querySelectorAll(".card")) {
      const match =
        (!topOnly || "top" in card.dataset) &&
        terms.every((term) => card.dataset.search.includes(term));
      card.hidden = !match;
      if (match) visible++;
    }
    section.hidden = visible === 0;
    const count = section.querySelector(".count");
    if (count) count.textContent = visible;
    visibleTotal += visible;
  }
  const total = document.querySelector("[data-total]");
  if (total) total.textContent = booksCount(visibleTotal);
  const empty = document.getElementById("no-results");
  if (empty) empty.hidden = visibleTotal > 0;
  const hint = document.querySelector("[data-top-hint]");
  if (hint) hint.hidden = !topOnly;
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
  const topSwitch = document.querySelector("[data-top-switch]");
  const params = new URLSearchParams(location.search);
  input.value = params.get("q") ?? "";
  let topOnly = params.get("top") === "1";

  const update = () => {
    filter(input.value, topOnly);
    for (const button of topSwitch?.querySelectorAll("button") ?? []) {
      button.setAttribute("aria-pressed", String((button.dataset.topValue === "top") === topOnly));
    }
    const url = new URL(location.href);
    if (input.value) url.searchParams.set("q", input.value);
    else url.searchParams.delete("q");
    if (topOnly) url.searchParams.set("top", "1");
    else url.searchParams.delete("top");
    history.replaceState(null, "", url);
  };
  const showTop = (value) => {
    topOnly = value;
    update();
  };

  if (topSwitch) {
    topSwitch.hidden = false;
    for (const button of topSwitch.querySelectorAll("button")) {
      button.addEventListener("click", () => showTop(button.dataset.topValue === "top"));
    }
  }
  document.querySelector("[data-show-all]")?.addEventListener("click", () => showTop(false));
  update();

  input.addEventListener("input", update);
  input.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      input.value = "";
      input.dispatchEvent(new Event("input"));
    }
  });
});
