from pathlib import Path
import pandas as pd
from sklearn.model_selection import train_test_split


def split_dataset(X, y):
    return train_test_split(
        X, y,
        test_size=0.2,
        random_state=42,
        stratify=y
    )


if __name__ == "__main__":

    PROJECT_ROOT = Path(__file__).resolve().parent.parent
    DATA_PATH = PROJECT_ROOT / "data" / "cleaned_data.csv"

    df = pd.read_csv(DATA_PATH)
    df = df.drop(columns=["customerID"])

    X = df.drop(columns=["Churn"])
    y = df["Churn"]

    X_train, X_test, y_train, y_test = split_dataset(X, y)

    print("Training Features:", X_train.shape)
    print("Testing Features:", X_test.shape)

    print("\nTraining Target:", y_train.shape)
    print("Testing Target:", y_test.shape)

    print("\nTraining Churn Distribution:")
    print(y_train.value_counts(normalize=True))

    print("\nTesting Churn Distribution:")
    print(y_test.value_counts(normalize=True))