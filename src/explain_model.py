from pathlib import Path
import pandas as pd
import joblib
import shap
import matplotlib.pyplot as plt

from split_data import split_dataset

# Project paths
PROJECT_ROOT = Path(__file__).resolve().parent.parent
DATA_PATH = PROJECT_ROOT / "data" / "cleaned_data.csv"
MODEL_PATH = PROJECT_ROOT / "models" / "churn_model.joblib"
REPORT_PATH = PROJECT_ROOT / "reports" / "shap_summary.png"

# Load dataset
df = pd.read_csv(DATA_PATH)
df = df.drop(columns=["customerID"])

X = df.drop(columns=["Churn"])
y = df["Churn"].map({"No": 0, "Yes": 1})

# Split dataset
X_train, X_test, y_train, y_test = split_dataset(X, y)

# Load saved pipeline
pipeline = joblib.load(MODEL_PATH)

# Extract preprocessing and model
preprocessor = pipeline.named_steps["preprocessor"]
model = pipeline.named_steps["model"]

# Transform data
X_train_processed = preprocessor.transform(X_train)
X_test_processed = preprocessor.transform(X_test)

# Get feature names
feature_names = preprocessor.get_feature_names_out()

# Create SHAP explainer
explainer = shap.LinearExplainer(
    model,
    X_train_processed
)

# Calculate SHAP values
shap_values = explainer(X_test_processed)

# Convert sparse data if needed
if hasattr(X_test_processed, "toarray"):
    X_test_processed = X_test_processed.toarray()

# Create reports folder
REPORT_PATH.parent.mkdir(parents=True, exist_ok=True)

# Generate SHAP summary plot
shap.summary_plot(
    shap_values.values,
    X_test_processed,
    feature_names=feature_names,
    show=False
)

plt.tight_layout()
plt.savefig(REPORT_PATH, dpi=300, bbox_inches="tight")
plt.close()

print("SHAP analysis completed successfully!")
print("SHAP values shape:", shap_values.values.shape)
print("Report saved at:", REPORT_PATH)