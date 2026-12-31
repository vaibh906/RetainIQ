# RetainIQ

![RetainIQ — Customer intelligence and churn prediction](docs/assets/banner.png)

### AI-Powered Customer Intelligence & Churn Prediction System

<p align="center">
  <strong>Understand Customers • Predict Churn • Improve Retention</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Python-3.13-blue?logo=python&logoColor=white" />
  <img src="https://img.shields.io/badge/Machine%20Learning-Scikit--learn-orange?logo=scikitlearn&logoColor=white" />
  <img src="https://img.shields.io/badge/Status-ML%20Complete%20%7C%20Dashboard%20Planned-yellow" />
  <img src="https://img.shields.io/badge/Explainability-SHAP-7c3aed" />
  <img src="https://img.shields.io/badge/Test%20Accuracy-80.48%25-0d9488" />
</p>

---

## At a glance

| Dataset | Final model | Test accuracy | Churn recall | CV ROC-AUC |
|---:|---|---:|---:|---:|
| 7,043 customers | Tuned Logistic Regression | 80.48% | 55.88% | 84.64% |

> **Project status:** ML pipeline and SHAP report complete. Interactive dashboard and deployment are planned.

## 📌 Table of Contents

- [Overview](#-overview)
- [Problem Statement](#-problem-statement)
- [Project Objectives](#-project-objectives)
- [Dataset](#-dataset)
- [Technology Stack](#-technology-stack)
- [Project Workflow](#-project-workflow)
- [Machine Learning Approach](#-machine-learning-approach)
- [Project Structure](#-project-structure)
- [Installation and Setup](#-installation-and-setup)
- [How to Run](#-how-to-run)
- [Model Results](#-model-results)
- [Explainable AI](#-explainable-ai)
- [Current Progress](#-current-progress)
- [Future Enhancements](#-future-enhancements)
- [Learning Outcomes](#-learning-outcomes)
- [Author](#-author)

---

## 💡 Overview

**RetainIQ** is a Machine Learning-based customer intelligence system designed to predict customer churn using historical customer data.

Customer churn occurs when customers stop using a company's products or services. It is a major challenge for subscription-based businesses, especially in the telecommunications industry.

RetainIQ aims to identify customers who are more likely to leave a service by analyzing their demographics, subscription details, service usage, and billing information.

The project focuses on building an end-to-end Machine Learning workflow — from data collection and analysis to model training, evaluation, explainability, and deployment.

**Our goal:** Turn customer data into meaningful insights that can help businesses make better retention decisions.

## 🎯 Problem Statement

Businesses often identify customer churn only after customers cancel their subscriptions.

This creates challenges such as:

- Loss of recurring revenue.
- Difficulty identifying customers at risk.
- Limited understanding of customer behavior.
- Missed opportunities for customer retention.

RetainIQ aims to address this challenge by using Machine Learning to predict customer churn based on historical patterns.

## 🎯 Project Objectives

- Understand and analyze customer behavior.
- Identify patterns associated with customer churn.
- Perform data cleaning and preprocessing.
- Build classification models to predict churn.
- Compare multiple Machine Learning algorithms.
- Evaluate models using appropriate performance metrics.
- Understand important factors influencing predictions.
- Explain predictions using SHAP.
- Develop an interactive Streamlit dashboard.

## 📊 Dataset

This project uses the **IBM Telco Customer Churn Dataset**.

**Dataset Source:** [IBM Telco Customer Churn](https://github.com/IBM/telco-customer-churn-on-icp4d)

| Dataset Information | Details |
|---|---|
| Dataset Name | Telco Customer Churn |
| Total Records | 7,043 |
| Total Columns | 21 |
| Problem Type | Binary Classification |
| Target Variable | `Churn` |
| Target Classes | Yes / No |

### Important Features

| Feature | Description |
|---|---|
| `gender` | Customer gender |
| `SeniorCitizen` | Whether the customer is a senior citizen |
| `Partner` | Whether the customer has a partner |
| `Dependents` | Whether the customer has dependents |
| `tenure` | Number of months the customer has stayed |
| `InternetService` | Type of internet service |
| `Contract` | Type of customer contract |
| `PaymentMethod` | Customer payment method |
| `MonthlyCharges` | Monthly service charges |
| `TotalCharges` | Total amount charged |
| `Churn` | Whether the customer left the service |

The `Churn` column is the target variable that our Machine Learning model aims to predict.

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| Python | Core programming language |
| Pandas | Data manipulation and analysis |
| NumPy | Numerical computations |
| Matplotlib | Data visualization |
| Seaborn | Statistical visualization |
| Scikit-learn | Preprocessing and Machine Learning |
| XGBoost | Gradient boosting algorithm |
| SHAP | Model explainability |
| Streamlit | Planned interactive web application |
| Plotly | Planned interactive dashboard charts |
| Custom CSS | Planned dashboard styling |
| Joblib | Saving and loading trained models |
| Git & GitHub | Version control |

## 🔄 Project Workflow

The project follows an end-to-end Machine Learning workflow.

![RetainIQ project workflow](docs/assets/workflow.png)

Preprocessing is fitted on the training portion within each pipeline or cross-validation fold, then applied to validation or test data without refitting.

### Workflow Explanation

| Stage | Description |
|---|---|
| Data Collection | Download and load the customer dataset |
| Data Understanding | Explore rows, columns, data types, and features |
| Data Cleaning | Handle missing values and data quality issues |
| EDA | Discover patterns and relationships through analysis |
| Preprocessing | Encode categorical features and scale numerical features |
| Model Training | Train different classification algorithms |
| Evaluation | Compare model performance |
| Explainability | Understand predictions using SHAP |
| Deployment | Build an interactive application using Streamlit |

## 🤖 Machine Learning Approach

RetainIQ is designed as a binary classification problem.

### Implemented Algorithms

| Algorithm | Purpose |
|---|---|
| Logistic Regression | Baseline classification model |
| Decision Tree | Rule-based classification |
| Random Forest | Ensemble learning |
| XGBoost | Gradient boosting |

### Model Evaluation Metrics

Model performance was evaluated using:

- Accuracy
- Precision
- Recall
- F1-Score
- Confusion Matrix
- ROC-AUC Score

Recall and F1-score are particularly important when evaluating the model's ability to identify customers who may churn.

## 📈 Model Results

### Data preparation and EDA

- 7,043 customers: 1,869 churned (26.54%) and 5,174 retained.
- Converted `TotalCharges` to numeric and filled 11 missing values with zero (all had zero tenure).
- Removed `customerID` from model features.
- Stratified 80/20 split (`random_state=42`): 5,634 training and 1,409 test customers.
- StandardScaler and OneHotEncoder are fitted within the training pipeline; 19 input features become 45 processed features.

| Contract type | Observed churn rate |
|---|---:|
| Month-to-month | 42.71% |
| One year | 11.27% |
| Two year | 2.83% |

![Customer distribution and observed churn rates by contract](docs/assets/customer_insights.png)

### Baseline test results

![Baseline test accuracy and positive-class recall by model](docs/assets/baseline_comparison.png)

| Model | Accuracy | Churn precision | Churn recall | Churn F1 |
|---|---:|---:|---:|---:|
| Logistic Regression | 80.55% | 66% | 56% | 60% |
| Decision Tree | 72.11% | 48% | 49% | 48% |
| Random Forest | 78.64% | 63% | 49% | 55% |
| XGBoost | 77.29% | 58% | 51% | 54% |

### Hyperparameter tuning

GridSearchCV tested 10 combinations across five stratified folds (50 fits), optimizing macro F1 on training data. Best settings: `C=10`, `class_weight=None`, `max_iter=1000` (fixed).

### Five-fold cross-validation (training data)

![Cross-validation macro F1 and ROC-AUC by model](docs/assets/cross_validation.png)

| Model | Accuracy | Precision | Recall | F1 | Macro F1 | ROC-AUC |
|---|---:|---:|---:|---:|---:|---:|
| **Tuned Logistic Regression** | **0.8039** | **0.6557** | **0.5498** | **0.5975** | **0.7339** | **0.8464** |
| Logistic Regression | 0.8021 | 0.6529 | 0.5431 | 0.5923 | 0.7308 | 0.8462 |
| XGBoost | 0.7849 | 0.6139 | 0.5124 | 0.5583 | 0.7080 | 0.8227 |
| Random Forest | 0.7852 | 0.6260 | 0.4742 | 0.5394 | 0.6997 | 0.8178 |
| Decision Tree | 0.7267 | 0.4855 | 0.4970 | 0.4909 | 0.6520 | 0.6534 |

Precision, recall and F1 refer to the positive (churn) class.

### Selected model: Tuned Logistic Regression

The tuned model was selected based on its leading cross-validation macro F1 and ROC-AUC. Its test accuracy is **80.48%**, slightly below the original Logistic Regression.

| Actual / Predicted | No churn | Churn |
|---|---:|---:|
| No churn | 925 | 110 |
| Churn | 165 | 209 |

![Tuned Logistic Regression confusion matrix](docs/assets/confusion_matrix.png)

The complete preprocessing and classification pipeline is saved in `models/churn_model.joblib`. Reloading the artifact reproduced the test accuracy.

**Limitations:** Churn recall is approximately 56%, leaving 165 churn cases undetected. Tuning and comparison reused the same CV folds, so the tuned score may be optimistic. The test set has also been inspected during development; independent validation is needed before production use.

## 🔍 Explainable AI

SHAP LinearExplainer explains the selected Logistic Regression model using 100 background samples from training data. The generated report covers 1,409 test customers and 45 transformed features.

![SHAP summary plot](reports/shap_summary.png)

Important model features include monthly charges, tenure, internet service, total charges and contract type. SHAP contributions explain the model's log-odds predictions, not causal effects on customer churn.

## 📁 Project Structure

```text
RetainIQ/
│
├── data/
│   ├── Telco-Customer-Churn.csv
│   └── cleaned_data.csv
│
├── notebooks/
│
├── src/
│   ├── download_data.py
│   ├── inspect_data.py
│   ├── check_data_quality.py
│   ├── analyze_target.py
│   ├── analyze_features.py
│   ├── inspect_columns.py
│   ├── clean_data.py
│   ├── analyze_categories.py
│   ├── preprocess_data.py
│   ├── split_data.py
│   ├── train_model.py
│   ├── tune_model.py
│   ├── compare_models.py
│   ├── save_model.py
│   └── explain_model.py
│
├── models/
│   └── churn_model.joblib
├── reports/
│   └── shap_summary.png
│
├── docs/
│   └── assets/              # README charts and graphics
├── .gitignore
├── requirements.txt
└── README.md
```

*Note: The structure will evolve as additional modules are developed.*

## ⚙️ Installation and Setup

Follow these steps to set up RetainIQ on your local machine.

### Prerequisites

Make sure you have the following installed:

| Requirement | Recommended Version |
|---|---|
| Python | 3.10 or higher |
| Git | Latest stable version |
| VS Code | Recommended IDE |
| pip | Python package manager |

### Step 1: Clone the Repository

```bash
git clone https://github.com/vaibh906/RetainIQ.git
```

### Step 2: Navigate to the Project Directory

```bash
cd RetainIQ
```

### Step 3: Create a Virtual Environment

```bash
python -m venv .venv
```

### Step 4: Activate the Virtual Environment

**Windows:**

```bash
.venv\Scripts\activate
```

**Linux / macOS:**

```bash
source .venv/bin/activate
```

### Step 5: Install Dependencies

```bash
pip install -r requirements.txt
```

### Step 6: Download the Dataset

```bash
python src/download_data.py
```

### Step 7: Clean the Dataset

```bash
python src/clean_data.py
```

### Step 8: Continue to model training

The training scripts below build their own preprocessing pipelines and use `data/cleaned_data.csv`. The standalone `src/preprocess_data.py` is an earlier exploration script; its string dtype selector may require adjustment for the installed Pandas version.

## ▶️ How to Run

From the repository root, after downloading and cleaning the dataset:

```bash
python src/split_data.py
python src/train_model.py
python src/tune_model.py
python src/compare_models.py
python src/save_model.py
python src/explain_model.py
```

The last two scripts generate the saved pipeline and SHAP report. The README charts are static snapshots of the recorded results, not live dashboard metrics. Only load trusted Joblib artifacts.

## 📦 Requirements

Install project dependencies from `requirements.txt`. Ensure it includes the packages used by the ML scripts (including XGBoost, SHAP and Joblib). Dashboard dependencies will be finalized before deployment.

Install them using:

```bash
pip install -r requirements.txt
```

See the [`requirements.txt`](requirements.txt) file for the complete dependency list.

## 📈 Current Progress

<details>
<summary><strong>View development progress</strong></summary>

| Module | Status |
|---|---|
| Dataset Collection | ✅ Completed |
| Data Understanding | ✅ Completed |
| Data Quality Checking | ✅ Completed |
| Data Cleaning | ✅ Completed |
| Target Analysis | ✅ Completed |
| Feature Analysis | ✅ Completed |
| Categorical Analysis | ✅ Completed |
| Train-Test Split | ✅ Completed |
| One-Hot Encoding | ✅ Completed |
| Feature Scaling | ✅ Completed |
| Model Training | ✅ Completed |
| Model Evaluation | ✅ Completed |
| Hyperparameter Tuning | ✅ Completed |
| SHAP Explainability | ✅ Completed |
| Cross-validation | ✅ Completed |
| Model Selection | ✅ Completed |
| Model Saving and Reload Verification | ✅ Completed |
| Streamlit Dashboard | 🚧 In development / planning |
| Application Testing | ⏳ Upcoming |
| Cloud Deployment | ⏳ Upcoming |

</details>

## 🚀 Future Enhancements

The following features are planned:

- Premium dark-themed Streamlit dashboard with Plotly charts and custom CSS.
- Customer analytics overview and interactive filters.
- Individual churn probability and risk assessment.
- Customer-level SHAP explanations.
- Bulk CSV prediction and downloadable reports.
- Retention recommendations and model performance dashboard.
- Application testing and deployment on Streamlit Community Cloud.
- Further validation, class imbalance experiments and threshold optimization.

**Live demo:** Not deployed yet.

## 🎓 Learning Outcomes

Through this project, the following practical skills are being developed:

- Python programming.
- Data Analysis and EDA.
- Data Cleaning and Preprocessing.
- Feature Engineering.
- Machine Learning Classification.
- Model Evaluation.
- Cross-Validation.
- Hyperparameter Tuning.
- Model Explainability.
- Machine Learning Deployment.

## 👨‍💻 Author

**Vaibhav Pande**

BE — Artificial Intelligence and Data Science

- GitHub: [@vaibh906](https://github.com/vaibh906)
- LinkedIn: [Vaibhav Pande](https://www.linkedin.com/in/vaibhav-pande-996a10360)

---

<p align="center">
  <strong>RetainIQ — Turning Customer Data into Retention Insights.</strong>
</p>

<p align="center">
  ⭐ If you find this project interesting, consider giving it a star!
</p>
