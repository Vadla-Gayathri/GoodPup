from flask import Flask, request, jsonify
from flask_cors import CORS
import tensorflow as tf
import numpy as np
from PIL import Image
import pillow_avif
import json
import os
import requests

# ================= PATHS =================
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_PATH = os.path.join(BASE_DIR, "model", "dog_breed_model.keras")
LABELS_PATH = os.path.join(BASE_DIR, "data", "120_breeds_new.json")

# ================= APP =================
app = Flask(__name__)
CORS(app)

# ================= LOAD MODEL =================
model = tf.keras.models.load_model(MODEL_PATH)

with open(LABELS_PATH, "r", encoding="utf-8") as f:
    breed_data = json.load(f)

BREED_NAMES = [b["Breed"] for b in breed_data]

# ================= IMAGE PREPROCESS =================
def preprocess_image(image):
    image = image.resize((160, 160))
    image = np.array(image) / 255.0
    return np.expand_dims(image, axis=0)

# ================= HOME =================
@app.route("/", methods=["GET"])
def home():
    return jsonify({"status": "GoodPup backend running 🚀"})

# ================= PREDICT =================
@app.route("/predict", methods=["POST"])
def predict():
    if "image" not in request.files:
        return jsonify({"error": "No image uploaded"}), 400

    image = Image.open(request.files["image"].stream).convert("RGB")
    processed = preprocess_image(image)

    preds = model.predict(processed)
    idx = int(np.argmax(preds))
    confidence = float(np.max(preds)) * 100

    return jsonify({
        "breed": BREED_NAMES[idx],
        "confidence": round(confidence, 2)
    })

# ================= BREED INFO =================
@app.route("/breed/<breed_name>", methods=["GET"])
def get_breed_info(breed_name):

    def normalize(text):
        return (
            text.lower()
            .replace("_", "")
            .replace("-", "")
            .replace(" ", "")
            .strip()
        )

    target = normalize(breed_name)

    # 1️⃣ Exact normalized match
    for breed in breed_data:
        if normalize(breed["Breed"]) == target:
            return jsonify(breed)

    # 2️⃣ Fallback: partial match (very important)
    for breed in breed_data:
        if target in normalize(breed["Breed"]):
            return jsonify(breed)

    return jsonify({"error": "Breed not found"}), 404

# ================= CHATBOT =================
@app.route("/chat", methods=["POST"])
def chat():
    data = request.get_json()
    msg = data.get("message", "").lower()

    if any(w in msg for w in ["hi", "hello", "hey"]):
        return jsonify({"reply": "👋 Hi! I’m GoodPup AI 🐶"})

    for breed in breed_data:
        if breed["Breed"].lower() in msg:
            return jsonify({
                "reply": (
                    f"🐶 {breed['Breed']}\n"
                    f"Origin: {breed.get('Origin','NA')}\n"
                    f"Height: {breed.get('Height','NA')}\n"
                    f"Weight: {breed.get('Weight','NA')}\n"
                    f"Life Span: {breed.get('LifeSpan','NA')}\n"
                    f"Temperament: {breed.get('Temperament','NA')}"
                )
            })

    return jsonify({"reply": "Try asking about a dog breed 🐕"})

# ================= PET MAPS (REAL DATA) =================
OVERPASS_URL = "https://overpass-api.de/api/interpreter"

@app.route("/api/places")
def places():
    lat = request.args.get("lat")
    lon = request.args.get("lon")
    query = request.args.get("query", "").lower()

    if not lat or not lon:
        return jsonify([])

    if any(k in query for k in ["vet", "veterinary"]):
        tag = 'amenity="veterinary"'
    elif any(k in query for k in ["shelter", "rescue"]):
        tag = 'amenity="animal_shelter"'
    elif any(k in query for k in ["pet", "shop", "store"]):
        tag = 'shop="pet"'
    else:
        return jsonify([])

    overpass_query = f"""
    [out:json];
    (
      node[{tag}](around:8000,{lat},{lon});
      way[{tag}](around:8000,{lat},{lon});
    );
    out center;
    """

    response = requests.post(OVERPASS_URL, data=overpass_query).json()

    results = []
    for el in response.get("elements", []):
        lat_p = el.get("lat") or el.get("center", {}).get("lat")
        lon_p = el.get("lon") or el.get("center", {}).get("lon")
        tags = el.get("tags", {})

        results.append({
            "name": tags.get("name", "Unnamed place"),
            "address": ", ".join(filter(None, [
                tags.get("addr:housenumber"),
                tags.get("addr:street"),
                tags.get("addr:city")
            ])) or "Address not available",
            "lat": lat_p,
            "lon": lon_p
        })

    return jsonify(results)

# ================= RUN =================
if __name__ == "__main__":
    app.run(debug=True, port=5000)
