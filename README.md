![RetainIQ | Telecom churn prediction. Observed churn rates by contract are 42.71% for month-to-month, 11.27% for one year and 2.83% for two years.](docs/assets/dashboard/retainiq.png)

<p align="center">
  <img alt="Python" src="https://img.shields.io/badge/Python-306998?style=flat-square&amp;logo=python&amp;logoColor=white">
  <img alt="scikit-learn" src="https://img.shields.io/badge/scikit--learn-165875?style=flat-square&amp;logo=scikitlearn&amp;logoColor=white">
  <img alt="SHAP" src="https://img.shields.io/badge/SHAP-7356B4?style=flat-square">
  <img alt="FastAPI" src="https://img.shields.io/badge/FastAPI-007D70?style=flat-square&amp;logo=fastapi&amp;logoColor=white">
  <img alt="React" src="https://img.shields.io/badge/React-132C40?style=flat-square&amp;logo=react">
  <img alt="Vite" src="https://img.shields.io/badge/Vite-6441A4?style=flat-square&amp;logo=vite&amp;logoColor=white">
</p>

<p align="center">
  <a href="#dashboard">Dashboard</a> ·
  <a href="#quick-start">Quick start</a> ·
  <a href="#architecture">Architecture</a> ·
  <a href="#api">API</a> ·
  <a href="#model-results">Model results</a> ·
  <a href="#project-structure">Project structure</a>
</p>

# RetainIQ

RetainIQ helps a telecom team explore which customer groups have the highest churn, estimate the risk for one customer and see which features influenced that estimate. It combines a React dashboard, a FastAPI service and an interpretable logistic regression model.

**What stands out in the data?** Month-to-month customers made up 55% of accounts and nearly 89% of all churn cases (1,655 of 1,869). Their observed churn rate was 42.71%, compared with 2.83% for two-year contracts. This association is worth investigating before testing a retention offer.

## Dashboard

[Overview](#retention-overview) · [Churn predictor](#churn-predictor) · [Model performance](#model-performance)

### Retention overview

Compare churn across contracts, payment methods and services. Change the tenure interval to 3, 6 or 12 months, hover over a group to see the underlying counts, or export the breakdown as CSV. The curve groups customers by time with the provider, so it does not show a calendar trend.

[![Retention overview with 7,043 customers, 5,174 retained, 1,869 churned and a 26.54% churn rate.](docs/assets/dashboard/overview.webp)](docs/assets/dashboard/overview.webp)

### Churn predictor

Choose **New subscriber** and select **Predict churn**. The example has two months of tenure, a month-to-month contract and monthly charges of $95.50. The model estimates a **71.17%** probability of churn, above its 50% classification threshold.

[![New subscriber form, 71.17% churn probability and a chart of the strongest SHAP contributions.](docs/assets/dashboard/prediction.webp)](docs/assets/dashboard/prediction.webp)

**Read the explanation.** For this profile, short tenure raises the score and monthly charges lower it relative to the reference group. SHAP measures each contribution in log-odds. These values describe the prediction and cannot establish why a customer would leave.

### Model performance

Compare five model configurations by accuracy, precision, recall, F1, macro F1 or ROC-AUC. The top panel shows results on the test set. The comparison table shows validation averages from the training set.

[![Selected logistic regression model, test confusion matrix and five model configurations ranked by macro F1.](docs/assets/dashboard/performance.webp)](docs/assets/dashboard/performance.webp)

## Quick start

Use **Python 3.12 or 3.13**, **Node.js 22.12+ or 24**, npm and Git. These examples use Windows Command Prompt. After cloning, run the remaining steps from the repository root.

### 1. Set up Python

```bat
git clone https://github.com/vaibh906/RetainIQ.git
cd RetainIQ
python -m venv .venv
.venv\Scripts\activate.bat
python -m pip install pandas numpy joblib "scikit-learn==1.8.0" shap fastapi "pydantic>=2" uvicorn
```

On macOS or Linux, use `python3 -m venv .venv` and `source .venv/bin/activate`. The dashboard needs FastAPI and Uvicorn in addition to the ML packages listed in [requirements.txt](requirements.txt).

The repository includes the cleaned CSV and a fitted pipeline. Only load a Joblib file you trust. To build a fresh pipeline from the CSV, run `python src/save_model.py` before launching. This replaces the local model file.

### 2. Build the React dashboard

```bat
cd frontend
npm ci
npm test
npm run build
cd ..
```

Git excludes the generated `frontend/build-local/` directory. Build once after cloning and rebuild when the frontend code changes.

### 3. Start the application

```bat
python frontend/run.py
```

Open [http://127.0.0.1:8050](http://127.0.0.1:8050). Look for **FastAPI connected** in the header. Press **Ctrl+C** in the terminal to stop the server.

<details>
<summary><strong>Develop with hot reload or use Swagger UI</strong></summary>

Run the API separately from the repository root in the activated Python environment.

```bat
python -m uvicorn backend.main:app --reload --port 8000
```

Open [Swagger UI](http://127.0.0.1:8000/docs) to try the five endpoints. To edit React components, run the following commands in a second terminal from the repository root.

```bat
cd frontend
npm run dev
```

Open the address printed by Vite. It forwards requests under `/api` to FastAPI on port 8000. The [frontend guide](frontend/README.md) includes troubleshooting steps.

</details>

## Architecture

The launcher serves the React build and FastAPI on the same port. A click on **Predict churn** sends the same 19 fields to two routes. One returns the risk score and the other explains it.

```mermaid
flowchart TD
    CSV["Cleaned customer data"] --> Train["Stratified split and training"]
    Train --> Pipeline["Saved scikit-learn pipeline"]
    Pipeline --> API["FastAPI"]
    UI["React dashboard"] -->|"19 fields"| API
    API -->|"POST /predict"| Risk["Churn probability"]
    API -->|"POST /explain"| SHAP["SHAP contributions"]
    Risk --> Result["Customer result"]
    SHAP --> Result
    UI -.->|"Built-in mode"| Local["Browser model"]
    Local -.-> Result
```

- **Connected mode** uses FastAPI for customer totals, contract churn, predictions, explanations and recorded evaluation results. The React charts also use grouped counts from [summary.json](frontend/src/summary.json).
- **Built-in mode** uses exported model weights and grouped data in the browser. The dashboard labels this mode when the API is unavailable. The prediction form can still score new profiles.
- **Training** runs separately. The server loads the fitted pipeline at startup and caches the SHAP explainer after the first explanation.

## API

With the combined launcher on port 8050, add `/api` before each path. When running FastAPI directly on port 8000, use the paths as listed.

| Method | Path | Response |
|---|---|---|
| GET | `/` | Project name and backend status |
| GET | `/analytics` | Customer totals, churn rate and churn by contract |
| POST | `/predict` | Predicted class and churn probability in percent |
| POST | `/explain` | Probability and the ten largest absolute SHAP contributions |
| GET | `/performance` | Recorded validation scores, test accuracy, confusion matrix and model settings |

### Try a prediction

Keep the dashboard running. From the repository root in another terminal, send the [19-field example](docs/assets/dashboard/customer.json) to the local API.

```bash
curl -X POST "http://127.0.0.1:8050/api/predict" -H "Content-Type: application/json" --data-binary "@docs/assets/dashboard/customer.json"
```

```json
{
  "prediction": "Yes",
  "churn_probability": 71.17
}
```

Use the same request with `/api/explain` to inspect the factors behind the score. The API returns the probability as a percentage, so the dashboard displays `71.17` as 71.17%.

## Model results

**Tuned logistic regression** led the five configurations on cross-validation macro F1 (73.39%) and ROC-AUC (0.8464). Its test accuracy was **80.48%**. The untuned model scored 80.55% on the same test set. Tuning improved the validation macro F1 by 0.31 percentage points.

### Test set

| Actual outcome | Predicted to stay | Predicted to leave | Total |
|---|---:|---:|---:|
| Stayed | 925 | 110 | 1,035 |
| Left | 165 | 209 | 374 |
| **Total** | **1,090** | **319** | **1,409** |

The model detected **209 of 374** customers who left, giving **55.88% churn recall**. It missed 165 and raised 110 false alarms. A team with limited outreach capacity should weigh those two costs before choosing a threshold.

<details>
<summary><strong>Five-fold stratified cross-validation results</strong></summary>

| Model | Accuracy | Precision | Recall | F1 | Macro F1 | ROC-AUC |
|---|---:|---:|---:|---:|---:|---:|
| **Tuned logistic regression** | **80.39%** | **65.57%** | **54.98%** | **59.75%** | **73.39%** | **0.8464** |
| Logistic regression | 80.21% | 65.29% | 54.31% | 59.23% | 73.08% | 0.8462 |
| XGBoost | 78.49% | 61.39% | 51.24% | 55.83% | 70.80% | 0.8227 |
| Random forest | 78.52% | 62.60% | 47.42% | 53.94% | 69.97% | 0.8178 |
| Decision tree | 72.67% | 48.55% | 49.70% | 49.09% | 65.20% | 0.6534 |

Precision, recall and F1 refer to the churn class. Macro F1 gives equal weight to both classes. The dashboard displays ROC-AUC as a percentage, so 0.8464 appears as 84.64%.

[Cross-validation chart](docs/assets/cross_validation.png) · [Baseline comparison](docs/assets/baseline_comparison.png) · [Test confusion matrix](docs/assets/confusion_matrix.png)

</details>

### Training and explainability

| Stage | What the project does |
|---|---|
| Prepare | Uses the [IBM Telco Customer Churn dataset](https://github.com/IBM/telco-customer-churn-on-icp4d). Converts `TotalCharges` to numeric and fills 11 missing values with zero for accounts with zero tenure. |
| Split | Excludes `customerID`, separates `Churn`, then splits 5,634 training and 1,409 test records with stratification and seed 42. |
| Transform | Fits `StandardScaler` and `OneHotEncoder` inside the pipeline. The 19 input fields become 45 model features. |
| Tune | Searches 10 combinations across five folds using macro F1. The selected settings are `C=10` and `class_weight=None`, with `max_iter=1000` fixed. |
| Explain | The API uses 100 training profiles as the SHAP reference. The [global summary plot](reports/shap_summary.png) shows effects across all 1,409 test profiles. |

**Evaluation limits.** Tuning and comparison reused the same validation folds, and the test results were inspected during development. An independent dataset would give a stronger estimate of performance on future customers.

<details>
<summary><strong>Reproduce the training runs and refresh the dashboard</strong></summary>

From the project root with the Python environment active, install the additional analysis dependencies and run the scripts in order.

```bash
python -m pip install -r requirements.txt
python src/clean_data.py
python src/split_data.py
python src/train_model.py
python src/tune_model.py
python src/compare_models.py
python src/save_model.py
python src/explain_model.py
```

These commands regenerate the cleaned data, saved pipeline and SHAP report. To refresh the browser weights and grouped chart data, run `python frontend/scripts/export_model.py`, then rebuild the frontend. The export script checks the test matrix against the recorded experiment.

The performance endpoint and [browser comparison](frontend/src/performance.json) contain recorded metrics. Update both after rerunning the experiments if the results change.

</details>

## Project structure

| Location | Purpose |
|---|---|
| [data/](data/) | Original and cleaned customer data |
| [src/](src/) | Data checks, exploration, preprocessing, training, tuning and evaluation |
| [models/](models/) | Saved preprocessing and classification pipeline |
| [backend/main.py](backend/main.py) | FastAPI routes, input validation and SHAP explanations |
| [frontend/src/](frontend/src/) | React views, charts, API client and browser inference |
| [frontend/run.py](frontend/run.py) | Local launcher for the React build and FastAPI |
| [frontend/tests/](frontend/tests/) | Six automated tests covering scoring, form inputs, aggregates and API handling |
| [reports/](reports/) | SHAP summary plot |
| [docs/assets/](docs/assets/) | Charts and dashboard screenshots |

## Author

**Vaibhav Pande** · BE in Artificial Intelligence and Data Science

[GitHub](https://github.com/vaibh906) · [LinkedIn](https://www.linkedin.com/in/vaibhav-pande-996a10360)
