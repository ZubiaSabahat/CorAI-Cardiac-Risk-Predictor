from flask import Flask, request, jsonify
from flask_cors import CORS
import joblib
import numpy as np
import json
import os

app = Flask(__name__)
CORS(app)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_DIR = os.path.join(BASE_DIR, "models")

model   = joblib.load(os.path.join(MODEL_DIR, "chd_model.pkl"))
scaler  = joblib.load(os.path.join(MODEL_DIR, "chd_scaler.pkl"))
imputer = joblib.load(os.path.join(MODEL_DIR, "chd_imputer.pkl"))
with open(os.path.join(MODEL_DIR, "chd_meta.json")) as f:
    meta = json.load(f)

THRESHOLD = meta["best_threshold"]

RAW_FEATURES = [
    "male", "age", "education", "currentSmoker", "cigsPerDay",
    "BPMeds", "prevalentStroke", "prevalentHyp", "diabetes",
    "totChol", "sysBP", "diaBP", "BMI", "heartRate", "glucose"
]

def risk_label(prob):
    # Matches final.ipynb prediction function exactly
    if prob < 0.25:
        return "Low"
    elif prob < 0.50:
        return "Moderate"
    elif prob < 0.70:
        return "High"
    else:
        return "Very High"

def health_recommendations(risk_level, data):
    recs = []
    if data.get("currentSmoker"):
        recs.append("Quitting smoking is the single most impactful step you can take to reduce cardiac risk.")
    if data.get("totChol", 0) > 240:
        recs.append("Your cholesterol is elevated. Consider a low-saturated-fat diet and consult your physician.")
    if data.get("sysBP", 0) > 130:
        recs.append("Your blood pressure is above the healthy range. Regular monitoring and dietary sodium reduction are recommended.")
    if data.get("BMI", 0) > 25:
        recs.append("Maintaining a healthy BMI through regular aerobic exercise can significantly lower cardiovascular risk.")
    if data.get("diabetes"):
        recs.append("Diabetes management through medication adherence and glycemic control is critical for heart health.")
    if not recs:
        recs.append("Continue maintaining a healthy lifestyle with regular exercise, balanced diet, and annual check-ups.")
    return recs

@app.route("/predict", methods=["POST"])
def predict():
    try:
        data = request.get_json()

        arr = np.array([[float(data.get(f, 0)) for f in RAW_FEATURES]])

        arr_imputed = imputer.transform(arr)

        idx = {f: i for i, f in enumerate(RAW_FEATURES)}
        sysBP    = arr_imputed[0][idx["sysBP"]]
        diaBP    = arr_imputed[0][idx["diaBP"]]
        smoker   = arr_imputed[0][idx["currentSmoker"]]
        cigs     = arr_imputed[0][idx["cigsPerDay"]]

        pulse_pressure    = sysBP - diaBP
        smoking_intensity = smoker * cigs

        final  = np.append(arr_imputed, [[pulse_pressure, smoking_intensity]], axis=1)
        scaled = scaler.transform(final)

        prob       = float(model.predict_proba(scaled)[0][1])
        prediction = int(prob >= THRESHOLD)
        risk       = risk_label(prob)
        recs       = health_recommendations(risk, data)

        return jsonify({
            "prediction": prediction,
            "probability": round(prob, 4),
            "risk_level": risk,
            "recommendations": recs,
            "threshold_used": THRESHOLD
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/health", methods=["GET"])
def health():
    return jsonify({"status": "ok", "model": meta["best_model_name"]})


if __name__ == "__main__":
    app.run(debug=True, port=5000)