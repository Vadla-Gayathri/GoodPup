from flask import Flask, request, jsonify
from flask_cors import CORS
import tensorflow as tf
import numpy as np
from PIL import Image
import json
import os

app = Flask(__name__)
CORS(app)  # allow frontend calls

# ---------------- PATHS ----------------
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_PATH = os.path.join(BASE_DIR, "model", "dog_breed_model.keras")
LABEL_PATH = os.path.join(BASE_DIR, "data", "120_breeds_new.json")

# ---------------- LOAD MODEL ----------------
print("Loading model...")
model = tf.keras.models.load_model(MODEL_PATH)
print("Model loaded")

with open(LABEL_PATH, "r") as f:
    breed_labels = json.load(f)

# ---------------- HOME ROUTE ----------------
@app.route("/", methods=["GET"])
def home():
    return jsonify({"status": "GoodPup backend running 🚀"})

# ---------------- IMAGE PREPROCESS ----------------
def preprocess_image(image):
    image = image.resize((160, 160))  # MUST MATCH MODEL
    image = np.array(image) / 255.0
    image = np.expand_dims(image, axis=0)
    return image

# ---------------- PREDICT ROUTE ----------------
@app.route("/predict", methods=["POST"])
def predict():
    if "image" not in request.files:
        return jsonify({"error": "No image uploaded"}), 400

    try:
        file = request.files["image"]
        image = Image.open(file).convert("RGB")
        processed = preprocess_image(image)

        preds = model.predict(processed)
        preds = preds[0]

        idx = int(np.argmax(preds))
        confidence = float(preds[idx]) * 100

        breed_name = breed_labels[idx]

        return jsonify({
            "breed": breed_name,
            "confidence": round(confidence, 2)
        })

    except Exception as e:
        print("Prediction error:", e)
        return jsonify({"error": "Prediction failed"}), 500

# ---------------- RUN ----------------
if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=False, use_reloader=False)

