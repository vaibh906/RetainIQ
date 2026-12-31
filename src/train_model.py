from pathlib import Path
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.preprocessing import StandardScaler, OneHotEncoder
from sklearn.pipeline import Pipeline
from sklearn.linear_model import LogisticRegression
from split_data import split_dataset
from sklearn.metrics import accuracy_score, confusion_matrix, classification_report
# Project paths
PROJECT_ROOT = Path(__file__).resolve().parent.parent
DATA_PATH = PROJECT_ROOT / "data" / "cleaned_data.csv"

# Load dataset
df = pd.read_csv(DATA_PATH)

# Remove customer ID
df = df.drop(columns=["customerID"])

# Separate features and target
X = df.drop(columns=["Churn"])
y = df["Churn"]

print("Features shape:", X.shape)
print("Target shape:", y.shape)

# Split dataset
X_train, X_test, y_train, y_test = split_dataset(X, y)

# Identify numerical columns
numeric_features = X_train.select_dtypes(
    include=["int64", "float64"]
).columns

# Identify categorical columns
categorical_features = X_train.select_dtypes(
    exclude=["number"]
).columns

# Create preprocessor
preprocessor = ColumnTransformer(
    transformers=[
        ("num", StandardScaler(), numeric_features),
        ("cat", OneHotEncoder(handle_unknown="ignore"), categorical_features)
    ]
)

# Create machine learning pipeline
pipeline = Pipeline([
    ("preprocessor", preprocessor),
    ("model", LogisticRegression(max_iter=1000))
])

# Train model
pipeline.fit(X_train, y_train)

print("Model trained successfully!")

# Predict on testing data
y_pred = pipeline.predict(X_test)

# Evaluate model
print("\nAccuracy:", accuracy_score(y_test, y_pred))

print("\nConfusion Matrix:")
print(confusion_matrix(y_test, y_pred))

print("\nClassification Report:")
print(classification_report(y_test, y_pred))