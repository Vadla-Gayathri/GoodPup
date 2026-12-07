console.log("✅ breed.js loaded");

/* ---------- SEARCH BUTTON ---------- */
document.getElementById("searchBtn").addEventListener("click", () => {
  const input = document.getElementById("breedInput").value.trim();
  if (!input) return;

  // Always convert to underscore format for backend
  const breedKey = input.toLowerCase().replace(/\s+/g, "_");
  fetchBreed(breedKey);
});

/* ---------- DROPDOWN (SYNC + FETCH) ---------- */
document.getElementById("recentDropdown").addEventListener("change", (e) => {
  const selected = e.target.value;
  if (!selected) return;

  document.getElementById("breedInput").value =
    selected.replace("_", " ");


  fetchBreed(selected);
});

/* ---------- FETCH BREED INFO ---------- */
function fetchBreed(breedKey) {
  fetch(`https://goodpup-backend.onrender.com/breed/${breedKey}`)
    .then(res => res.json())
    .then(data => {
      if (data.error) {
        document.getElementById("breedDetails").innerHTML =
          "<p>❌ Breed not found</p>";
        return;
      }
      displayBreed(data);
    })
    .catch(err => {
      console.error(err);
      document.getElementById("breedDetails").innerHTML =
        "<p>❌ Error fetching breed info</p>";
    });
}

/* ---------- DISPLAY (HUMAN FRIENDLY NAME) ---------- */
function displayBreed(breed) {
  const displayName = breed.Breed
    .replace(/_/g, " ")
    .replace(/\b\w/g, c => c.toUpperCase());

  document.getElementById("breedDetails").innerHTML = `
    <h3>${displayName}</h3>
    <p><b>Origin:</b> ${breed.Origin || "NA"}</p>
    <p><b>Height:</b> ${breed.Height || "NA"}</p>
    <p><b>Weight:</b> ${breed.Weight || "NA"}</p>
    <p><b>Life Span:</b> ${breed.LifeSpan || "NA"}</p>
    <p><b>Temperament:</b> ${breed.Temperament || "NA"}</p>
  `;
}

/* ---------- LOAD RECENT PREDICTIONS ---------- */
function loadRecentDropdown() {
  const history =
    JSON.parse(localStorage.getItem("recentPredictedBreeds")) || [];

  const dropdown = document.getElementById("recentDropdown");
  dropdown.innerHTML = `<option value="">Select a recent breed</option>`;

  history.forEach(breedKey => {
    const option = document.createElement("option");
    option.value = breedKey; // underscore format
    option.textContent = breedKey.replace("_", " ");
    dropdown.appendChild(option);
  });

  // Auto-load most recent prediction
  if (history.length > 0) {
    document.getElementById("breedInput").value =
      history[0].replace("_", " ");
    fetchBreed(history[0]);
  }
}

loadRecentDropdown();
// Auto-load breed from history click
const selected = localStorage.getItem("selectedBreed");
if (selected) {
  fetchBreed(selected);
  document.getElementById("breedInput").value = selected.replace("_", " ");
  localStorage.removeItem("selectedBreed");
}

