console.log("✅ history.js loaded");

const list = document.getElementById("historyList");
const emptyMsg = document.getElementById("emptyMsg");

// Load history from localStorage
const history = JSON.parse(localStorage.getItem("recentPredictedBreeds")) || [];

if (history.length === 0) {
  emptyMsg.style.display = "block";
} else {
  history.forEach(breed => {
    const li = document.createElement("li");
    li.textContent = breed.replace("_", " ");
    li.className = "history-item";

    // On click → go to breed info
    li.onclick = () => {
      localStorage.setItem("selectedBreed", breed);
      window.location.href = "breed.html";
    };

    list.appendChild(li);
  });
}
