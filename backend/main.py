from pathlib import Path
import pandas as pd
import joblib

from fastapi import FastAPI
from pydantic import BaseModel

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