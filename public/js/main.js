// Plain DOM API, with no frontend framework.
const searchInput = document.querySelector("[data-table-search]");
if (searchInput) {
  searchInput.addEventListener("input", () => {
    const searchText = searchInput.value.toLocaleLowerCase();
    for (const tableRow of document.querySelectorAll("[data-search-row]")) {
      const rowInputs = Array.from(tableRow.querySelectorAll("input"))
        .map((rowInput) => rowInput.value)
        .join(" ");
      tableRow.hidden = !(tableRow.textContent + " " + rowInputs)
        .toLocaleLowerCase()
        .includes(searchText);
    }
  });
}
for (const confirmForm of document.querySelectorAll("form[data-confirm]")) {
  confirmForm.addEventListener("submit", (submitEvent) => {
    if (!window.confirm(confirmForm.dataset.confirm))
      submitEvent.preventDefault();
  });
}
const sectorChoices = document.querySelector("[data-sector-limit]");
if (sectorChoices) {
  const sectorCounter = document.querySelector("[data-sector-count]");
  sectorChoices.addEventListener("change", (changeEvent) => {
    const selectedSectors = sectorChoices.querySelectorAll("input:checked");
    if (selectedSectors.length > Number(sectorChoices.dataset.sectorLimit)) {
      changeEvent.target.checked = false;
      window.alert("Choose a maximum of five sectors.");
    }
    sectorCounter.textContent =
      sectorChoices.querySelectorAll("input:checked").length + " / 5 selected";
  });
}
const currentPath = window.location.pathname;
for (const menuLink of document.querySelectorAll(".sidebar nav a")) {
  if (
    menuLink.getAttribute("href") === currentPath ||
    (menuLink.getAttribute("href") !== "/admin" &&
      currentPath.startsWith(menuLink.getAttribute("href") + "/"))
  )
    menuLink.classList.add("selected");
}
const printButton = document.querySelector("[data-print]");
if (printButton) printButton.addEventListener("click", () => window.print());
