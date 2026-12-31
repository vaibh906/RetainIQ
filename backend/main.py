from pathlib import Path
import pandas as pd
import joblib

from fastapi import FastAPI
from pydantic import BaseModel

app = FastAPI(title="RetainIQ API")

# Load saved ML model
PROJECT_ROOT = Path(__file__).resolve().parent.parent
MODEL_PATH = PROJECT_ROOT / "models" / "churn_model.joblib"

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


# Prediction API
@app.post("/predict")
def predict_churn(customer: CustomerData):

    input_data = pd.DataFrame([customer.model_dump()])

    prediction = int(model.predict(input_data)[0])
    probability = float(model.predict_proba(input_data)[0][1])

    return {
        "prediction": "Yes" if prediction == 1 else "No",
        "churn_probability": round(probability * 100, 2)
    }
