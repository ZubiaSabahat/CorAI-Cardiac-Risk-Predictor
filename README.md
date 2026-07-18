# CorAI – Cardiac Risk Intelligence System

CorAI is a machine learning project that predicts a person's 10-year risk of developing Coronary Heart Disease (CHD), built on the Framingham Heart Study dataset. The project has two parts: the model-training notebook where the ML pipeline was built, and a full-stack web app (React + Flask) that serves the trained model for live predictions.

## Project Structure

```
CorAI-Heart-Disease-Prediction/
├── model-training/            # Jupyter notebook, dataset, and trained model files
│   ├── final.ipynb              # Full ML pipeline: EDA, preprocessing, training, evaluation
│   ├── framingham.csv           # Raw Framingham Heart Study dataset
│   ├── framingham_cleaned.csv   # Cleaned dataset (output of the notebook)
│   ├── chd_model.pkl            # Trained classifier
│   ├── chd_scaler.pkl           # StandardScaler used for feature scaling
│   ├── chd_imputer.pkl          # KNNImputer used for missing values
│   ├── chd_meta.json            # Best model name, threshold, feature names
│   └── requirements.txt         # Python dependencies for the notebook
│
├── webapp/                    # Full-stack web application
│   ├── backend/                 # Flask API that serves predictions
│   │   ├── app.py
│   │   ├── requirements.txt
│   │   └── models/               # Copy of the trained model files (used by the API)
│   └── frontend/                # React + Vite user interface
│       ├── index.html
│       ├── package.json
│       ├── vite.config.js
│       └── src/
│           ├── main.jsx
│           ├── App.jsx
│           ├── index.css
│           └── pages/
│               ├── LandingPage.jsx
│               ├── PredictionPage.jsx
│               ├── ModelPage.jsx
│               └── GuidePage.jsx
│
├── CorAI_Presentation.pptx    # Project presentation slides
├── requirements.txt           # Combined Python dependencies (notebook + backend)
└── README.md                  # This file
```

## About the Dataset

The dataset (`framingham.csv`) is the **Framingham Heart Study** dataset, included directly in this repository under `model-training/`. No external download is required — the notebook loads it with a plain relative path (`pd.read_csv('framingham.csv')`), so it works out of the box as long as you run the notebook from inside the `model-training/` folder.

## How the Project Fits Together

1. `model-training/final.ipynb` loads `framingham.csv`, cleans it, engineers features (pulse pressure, smoking intensity), trains and evaluates several classifiers, and saves the winning model, scaler, imputer, and metadata as `.pkl`/`.json` files.
2. Those saved model files are copied into `webapp/backend/models/`, where the Flask API (`app.py`) loads them and exposes a `/predict` endpoint.
3. The React frontend (`webapp/frontend/`) collects patient data through a form and sends it to `/predict`, then displays the risk level and personalized recommendations.

## Getting Started

### 1. Model Training Notebook

```bash
cd model-training
pip install -r requirements.txt
jupyter notebook final.ipynb
```

### 2. Web App — Backend (Flask)

```bash
cd webapp/backend
pip install -r requirements.txt
python app.py
```
Backend runs at `http://localhost:5000`.

### 3. Web App — Frontend (React + Vite)

```bash
cd webapp/frontend
npm install
npm run dev
```
Frontend runs at `http://localhost:3000`. The Vite dev server automatically proxies `/predict` and `/health` requests to the Flask backend, so both servers need to be running at the same time.

> Alternatively, from the project root you can run `pip install -r requirements.txt` to install everything needed for both the notebook and the backend in one go.

## ML Pipeline Summary

1. Accept patient data as input (age, blood pressure, cholesterol, smoking habits, etc.)
2. Apply KNN imputation for missing values (`chd_imputer.pkl`)
3. Engineer two additional features:
   - `pulse_pressure = sysBP - diaBP`
   - `smoking_intensity = currentSmoker × cigsPerDay`
4. Scale features with `StandardScaler` (`chd_scaler.pkl`)
5. Predict CHD probability using the trained model (`chd_model.pkl`)
6. Apply the tuned decision threshold from `chd_meta.json`
7. Return a risk tier (Low / Moderate / High / Very High) with tailored health recommendations

## Deployment Notes

- **Backend**: can be deployed to a Python-friendly host such as Render
- **Frontend**: can be deployed to a static host such as Vercel or Netlify
- If deploying frontend and backend separately, update the API base URL in `webapp/frontend/src/pages/PredictionPage.jsx` to point to your deployed backend URL instead of the local `/predict` proxy path

## Disclaimer

This tool is for educational purposes as part of a Complex Computing Project (CCP) and is **not** a substitute for professional medical advice, diagnosis, or treatment.

## Author

**Zubia Sabahat**
