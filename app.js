const STORAGE_KEY = "bcs504l_Shreyas gowda t g_diary_entries";

const diaryForm = document.getElementById("diaryForm");
const formTitle = document.getElementById("formTitle");
const editIdInput = document.getElementById("editId");
const entryDate = document.getElementById("entryDate");
const entryWeek = document.getElementById("entryWeek");
const entryTitle = document.getElementById("entryTitle");
const entryNotes = document.getElementById("entryNotes");
const saveBtn = document.getElementById("saveBtn");
const cancelEditBtn = document.getElementById("cancelEditBtn");
const searchInput = document.getElementById("searchInput");
const weekFilter = document.getElementById("weekFilter");
const clearAllBtn = document.getElementById("clearAllBtn");
const entriesList = document.getElementById("entriesList");
const emptyState = document.getElementById("emptyState");
const entryCount = document.getElementById("entryCount");

// Set today's date as default
entryDate.valueAsDate = new Date();

function getEntries() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveEntries(entries) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
}

function resetForm() {
  diaryForm.reset();
  editIdInput.value = "";
  entryDate.valueAsDate = new Date();
  formTitle.textContent = "Add Weekly / Daily Entry";
  saveBtn.textContent = "Save Entry";
  cancelEditBtn.classList.add("hidden");
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

function renderEntries() {
  const allEntries = getEntries();
  const query = searchInput.value.trim().toLowerCase();
  const selectedWeek = weekFilter.value;

  const filtered = allEntries
    .filter((item) => {
      const matchesWeek = selectedWeek === "All" || item.week === selectedWeek;
      const matchesQuery =
        item.title.toLowerCase().includes(query) ||
        item.notes.toLowerCase().includes(query);
      return matchesWeek && matchesQuery;
    })
    .sort((a, b) => new Date(b.date) - new Date(a.date));

  entryCount.textContent = `${allEntries.length} ${allEntries.length === 1 ? "Entry" : "Entries"}`;
  entriesList.innerHTML = "";

  if (filtered.length === 0) {
    emptyState.classList.remove("hidden");
    return;
  }

  emptyState.classList.add("hidden");

  filtered.forEach((item) => {
    const card = document.createElement("article");
    card.className = "card entry-card";
    card.innerHTML = `
      <div>
        <div class="entry-meta">
          <span class="badge">${escapeHtml(item.week)}</span>
          <span>${escapeHtml(item.date)}</span>
        </div>
        <h3>${escapeHtml(item.title)}</h3>
        <p>${escapeHtml(item.notes)}</p>
      </div>
      <div class="entry-actions">
        <button type="button" class="btn btn-secondary btn-sm" data-edit="${item.id}">Edit</button>
        <button type="button" class="btn btn-danger btn-sm" data-delete="${item.id}">Delete</button>
      </div>
    `;
    entriesList.appendChild(card);
  });
}

diaryForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const entries = getEntries();
  const editId = editIdInput.value;

  const record = {
    id: editId || String(Date.now()),
    date: entryDate.value,
    week: entryWeek.value,
    title: entryTitle.value.trim(),
    notes: entryNotes.value.trim(),
  };

  if (editId) {
    const index = entries.findIndex((item) => item.id === editId);
    if (index !== -1) entries[index] = record;
  } else {
    entries.push(record);
  }

  saveEntries(entries);
  resetForm();
  renderEntries();
});

entriesList.addEventListener("click", (e) => {
  const editId = e.target.getAttribute("data-edit");
  const deleteId = e.target.getAttribute("data-delete");

  if (editId) {
    const item = getEntries().find((entry) => entry.id === editId);
    if (!item) return;

    editIdInput.value = item.id;
    entryDate.value = item.date;
    entryWeek.value = item.week;
    entryTitle.value = item.title;
    entryNotes.value = item.notes;
    formTitle.textContent = "Edit Entry";
    saveBtn.textContent = "Update Entry";
    cancelEditBtn.classList.remove("hidden");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  if (deleteId) {
    const updated = getEntries().filter((entry) => entry.id !== deleteId);
    saveEntries(updated);
    if (editIdInput.value === deleteId) resetForm();
    renderEntries();
  }
});

cancelEditBtn.addEventListener("click", resetForm);
searchInput.addEventListener("input", renderEntries);
weekFilter.addEventListener("change", renderEntries);

clearAllBtn.addEventListener("click", () => {
  if (getEntries().length === 0) return;
  if (confirm("Delete all saved diary entries?")) {
    localStorage.removeItem(STORAGE_KEY);
    resetForm();
    renderEntries();
  }
});

// Seed initial sample entries on first visit
if (getEntries().length === 0) {
  saveEntries([
    {
      id: "seed-1",
      date: "2026-12-20",
      week: "Week 1",
      title: "Built Part A Static Portfolio",
      notes: "Created 8 semantic HTML5 pages styled with a custom light-red CSS3 theme and SVG monogram logo.",
    },
    {
      id: "seed-2",
      date: "2026-12-27",
      week: "Week 2",
      title: "Implemented localStorage Diary Manager",
      notes: "Added CRUD operations, week filtering, and live keyword search using vanilla JavaScript.",
    },
  ]);
}

renderEntries();
