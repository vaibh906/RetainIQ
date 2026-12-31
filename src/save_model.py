from pathlib import Path
import pandas as pd
import joblib

from sklearn.compose import ColumnTransformer
from sklearn.preprocessing import StandardScaler, OneHotEncoder
from sklearn.pipeline import Pipeline
from sklearn.linear_model import LogisticRegression

from split_data import split_dataset

# Project paths
PROJECT_ROOT = Path(__file__).resolve().parent.parent
DATA_PATH = PROJECT_ROOT / "data" / "cleaned_data.csv"
MODEL_PATH = PROJECT_ROOT / "models" / "churn_model.joblib"

# Load dataset
df = pd.read_csv(DATA_PATH)
df = df.drop(columns=["customerID"])

X = df.drop(columns=["Churn"])
y = df["Churn"].map({"No": 0, "Yes": 1})

# Split dataset
X_train, X_test, y_train, y_test = split_dataset(X, y)

# Identify features
numeric_features = X_train.select_dtypes(
    include=["number"]
).columns

categorical_features = X_train.select_dtypes(
    exclude=["number"]
).columns

# Preprocessing
preprocessor = ColumnTransformer([
    ("num", StandardScaler(), numeric_features),
    ("cat", OneHotEncoder(handle_unknown="ignore"),
     categorical_features)
])

# Final model pipeline
final_pipeline = Pipeline([
    ("preprocessor", preprocessor),
    ("model", LogisticRegression(
        C=10,
        class_weight=None,
        max_iter=1000
    ))
])

# Train final model
final_pipeline.fit(X_train, y_train)

# Create models folder if needed
MODEL_PATH.parent.mkdir(parents=True, exist_ok=True)

# Save complete pipeline
joblib.dump(final_pipeline, MODEL_PATH)

print("Model trained successfully!")
print("Model saved successfully!")
print("Model location:", MODEL_PATH)

# Verify saved model
loaded_model = joblib.load(MODEL_PATH)

print("\nSaved Model Accuracy:",
      loaded_model.score(X_test, y_test))