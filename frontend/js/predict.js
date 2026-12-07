console.log("✅ predict.js loaded");

document.addEventListener("DOMContentLoaded", () => {
  const btn = document.getElementById("predictBtn");
  btn.addEventListener("click", predict);
});

function previewImage() {
  const input = document.getElementById("imageInput");
  const preview = document.getElementById("imagePreview");

  if (input.files && input.files[0]) {
    preview.src = URL.createObjectURL(input.files[0]);
    preview.style.display = "block";
  }
}

async function predict() {
  const input = document.getElementById("imageInput");
  const result = document.getElementById("result");

  if (!input.files.length) {
    result.innerText = "Please upload an image";
    return;
  }

  result.innerText = "Predicting...";

  const formData = new FormData();
formData.append("image", input.files[0]);

// ADD THESE LINES HERE
console.log("Selected file:", input.files[0]);
console.log("File name:", input.files[0].name);
console.log("File type:", input.files[0].type);
console.log("File size:", input.files[0].size);
  try {
    const response = await fetch("https://goodpup-backend.onrender.com/predict", {
      method: "POST",
      body: formData
    });

    const data = await response.json();

    /* ✅ SAVE LAST PREDICTED BREED */
    // ✅ SAVE PREDICTION HISTORY (RECENT BREEDS)
let history = JSON.parse(localStorage.getItem("recentPredictedBreeds")) || [];

// remove duplicate if exists
history = history.filter(b => b !== data.breed);

// add new breed at top
history.unshift(data.breed);

// keep only last 5 predictions
history = history.slice(0, 5);

// save back to localStorage
localStorage.setItem("recentPredictedBreeds", JSON.stringify(history));



    result.innerText = `🐶 ${data.breed} (${data.confidence}%)`;

  } catch (err) {
    console.error(err);
    result.innerText = "❌ Frontend error (check console)";
  }
}

