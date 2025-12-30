function previewImage() {
  const input = document.getElementById("imageInput");
  const preview = document.getElementById("imagePreview");

  if (input.files && input.files[0]) {
    const reader = new FileReader();
    reader.onload = e => {
      preview.src = e.target.result;
      preview.style.display = "block";
    };
    reader.readAsDataURL(input.files[0]);
  }
}

async function predict() {
  const input = document.getElementById("imageInput");
  const result = document.getElementById("result");

  if (!input.files.length) {
    result.innerText = "Please upload an image";
    return;
  }

  const formData = new FormData();
  formData.append("image", input.files[0]);

  result.innerText = "Predicting...";

  try {
    const response = await fetch("http://127.0.0.1:5000/predict", {
      method: "POST",
      body: formData
    });

    if (!response.ok) {
      throw new Error("Backend error");
    }

    const data = await response.json();
    result.innerText = `Predicted: ${data.breed} (${data.confidence}%)`;

  } catch (error) {
    console.error(error);
    result.innerText = "❌ Error connecting to backend";
  }
}
