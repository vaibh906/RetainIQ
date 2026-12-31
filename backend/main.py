from pathlib import Path
from functools import lru_cache

import pandas as pd
import joblib
import shap

from fastapi import FastAPI
from pydantic import BaseModel
from sklearn.model_selection import train_test_split

app = FastAPI(title="RetainIQ API")

# Project paths
PROJECT_ROOT = Path(__file__).resolve().parent.parent
MODEL_PATH = PROJECT_ROOT / "models" / "churn_model.joblib"
DATA_PATH = PROJECT_ROOT / "data" / "cleaned_data.csv"

# Load trained model
model = joblib.load(MODEL_PATH)


# Customer input structure
class CustomerData(BaseModel):
    gender: str
    SeniorCitizen: int
    Partner: str
    Dependents: str
    tenure: int
    PhoneService: str
    MultipleLines: str
    InternetService: str
    OnlineSecurity: str
    OnlineBackup: str
    DeviceProtection: str
    TechSupport: str
    StreamingTV: str
    StreamingMovies: str
    Contract: str
    PaperlessBilling: str
    PaymentMethod: str
    MonthlyCharges: float
    TotalCharges: float


# Home API
@app.get("/")
def home():
    return {
        "project": "RetainIQ",
        "status": "Backend is running"
    }


# Churn Prediction API
@app.post("/predict")
def predict_churn(customer: CustomerData):

    input_data = pd.DataFrame([customer.model_dump()])

    prediction = int(model.predict(input_data)[0])
    probability = float(model.predict_proba(input_data)[0][1])

    return {
        "prediction": "Yes" if prediction == 1 else "No",
        "churn_probability": round(probability * 100, 2)
    }


# Customer Analytics API
@app.get("/analytics")
def customer_analytics():

    df = pd.read_csv(DATA_PATH)

    total_customers = len(df)
    churned_customers = int((df["Churn"] == "Yes").sum())
    retained_customers = int((df["Churn"] == "No").sum())

    churn_rate = (churned_customers / total_customers) * 100

    contract_churn = pd.crosstab(
        df["Contract"],
        df["Churn"],
        normalize="index"
    ) * 100

    return {
        "total_customers": total_customers,
        "churned_customers": churned_customers,
        "retained_customers": retained_customers,
        "churn_rate": round(churn_rate, 2),
        "contract_churn": contract_churn["Yes"].round(2).to_dict()
    }


# Initialize SHAP explainer
@lru_cache(maxsize=1)
def get_explainer():

    df = pd.read_csv(DATA_PATH)

    X = df.drop(columns=["customerID", "Churn"])
    y = df["Churn"].map({"No": 0, "Yes": 1})

    X_train, _, _, _ = train_test_split(
        X, y,
        test_size=0.2,
        random_state=42,
        stratify=y
    )

    background = X_train.sample(n=100, random_state=42)

    preprocessor = model.named_steps["preprocessor"]
    classifier = model.named_steps["model"]

    background_processed = preprocessor.transform(background)

    explainer = shap.LinearExplainer(
        classifier,
        background_processed
    )

    return explainer


# SHAP Explainability API
@app.post("/explain")
def explain_prediction(customer: CustomerData):

    input_data = pd.DataFrame([customer.model_dump()])

    preprocessor = model.named_steps["preprocessor"]

    processed_data = preprocessor.transform(input_data)

    feature_names = preprocessor.get_feature_names_out()

    explainer = get_explainer()

    shap_values = explainer(processed_data).values[0]

    explanations = []

    for feature, value in zip(feature_names, shap_values):

        explanations.append({
            "feature": str(feature),
            "impact": round(float(value), 4),
            "direction": (
                "Increases churn risk" if value > 0
                else "Decreases churn risk" if value < 0
                else "Neutral"
            )
        })

    explanations.sort(
        key=lambda item: abs(item["impact"]),
        reverse=True
    )

    return {
        "churn_probability": round(
            float(model.predict_proba(input_data)[0][1]) * 100,
            2
        ),
        "top_factors": explanations[:10],
        "impact_unit": "log-odds"
    }