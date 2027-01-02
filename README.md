[![RetainIQ — Telecom churn prediction. The IBM Telco dataset contains 7,043 customers with an overall churn rate of 26.54%.](docs/assets/dashboard/retainiq.png)](https://retainiq-02pm.onrender.com/)

<p align="center">
  <a href="https://retainiq-02pm.onrender.com/"><img alt="Live demo — Open RetainIQ" src="https://img.shields.io/badge/Live_Demo-Open_RetainIQ-08765E?style=for-the-badge&amp;labelColor=103A38"></a>
</p>

<p align="center">
  <a href="#dashboard">Dashboard</a> ·
  <a href="#churn-predictor">Try a prediction</a> ·
  <a href="#model-results">Results</a> ·
  <a href="#workflow">Workflow</a> ·
  <a href="#quick-start">Quick start</a> ·
  <a href="#api">API</a>
</p>

# RetainIQ

Which customers are likely to leave, and what shaped their scores? RetainIQ lets you explore churn across telecom accounts, score an individual customer and inspect the ten strongest contributions to that prediction.

<table>
  <tr>
    <td align="center" width="25%"><strong>80.48%</strong><br><sub>Test accuracy</sub></td>
    <td align="center" width="25%"><strong>55.88%</strong><br><sub>Test churn recall</sub></td>
    <td align="center" width="25%"><strong>0.8464</strong><br><sub>Mean CV ROC-AUC</sub></td>
    <td align="center" width="25%"><strong>73.39%</strong><br><sub>Mean CV macro F1</sub></td>
  </tr>
</table>

## Dashboard

**Where is churn concentrated?** Month-to-month customers made up **55.02% of accounts** but **88.55% of departures** (1,655 of 1,869). In the overview, change the grouping from contract to internet service or payment method to compare other segments.

[![RetainIQ overview showing customer totals, churn by tenure and the contract mix. Open the live dashboard.](docs/assets/dashboard/overview.webp)](https://retainiq-02pm.onrender.com/#overview)

[Explore the dashboard](https://retainiq-02pm.onrender.com/#overview) · [View full screenshot](docs/assets/dashboard/overview.webp) · [Open the contract chart](docs/assets/customer_insights.png)

The first visit after a period of inactivity can take about a minute while the free Render service starts.

## Churn predictor

**What changes if you switch just the contract?** Open the [live predictor](https://retainiq-02pm.onrender.com/#predict), choose **New subscriber**, then select **Predict churn**. Keep the other 18 fields fixed and run it again with each contract type.

| Contract | Estimated churn risk | Model decision at 50% |
|---|---:|---|
| Month-to-month | **71.17%** | Likely to leave |
| One year | **55.11%** | Likely to leave |
| Two year | **38.66%** | Likely to stay |

[![Sample customer with a 71.17% churn score and a chart showing which features raised or lowered the estimate.](docs/assets/dashboard/prediction.webp)](https://retainiq-02pm.onrender.com/#predict)

**How to read the bars.** For this two-month subscriber, tenure raises the score and monthly charges lower it relative to the reference group. Select **Show all 10 factors** to see the rest. The values are SHAP contributions in log-odds.

The two-year setting lowers this profile’s estimate by **32.51 percentage points**. This comparison shows how the model responds to an input change. It cannot establish what would happen if the customer actually switched contracts.

<details>
<summary><strong>Compare all three sample profiles and inspect the global SHAP plot</strong></summary>

| Sample profile | Tenure | Contract | Monthly bill | Predicted churn |
|---|---:|---|---:|---:|
| New subscriber | 2 months | Month-to-month | $95.50 | 71.17% |
| Long-term subscriber | 60 months | Two year | $80.00 | 1.35% |
| Phone only | 14 months | One year | $20.00 | 8.40% |

These presets change several inputs at once. The plot below summarizes feature contributions across the 1,409 test profiles. Each dot represents a customer. Points to the right of zero increase the model’s churn score.

[![SHAP summary of feature contributions across the test set.](reports/shap_summary.png)](reports/shap_summary.png)

</details>

## Model results

**Why tuned logistic regression?** It had the highest mean macro F1 and ROC-AUC across five stratified folds. Macro F1 gives equal weight to customers who stayed and customers who left.

[![Five configurations ranked by mean macro F1, with ROC-AUC alongside each score.](docs/assets/cross_validation.png)](https://retainiq-02pm.onrender.com/#performance)

[Compare all five configurations](https://retainiq-02pm.onrender.com/#performance) · [View baseline results](docs/assets/baseline_comparison.png)

<details>
<summary><strong>See the performance dashboard and all six validation metrics</strong></summary>

[![Performance dashboard showing the test confusion matrix and five validation scores per metric.](docs/assets/dashboard/performance.webp)](docs/assets/dashboard/performance.webp)

| Model | Accuracy | Precision | Recall | F1 | Macro F1 | ROC-AUC |
|---|---:|---:|---:|---:|---:|---:|
| **Tuned logistic regression** | **80.39%** | **65.57%** | **54.98%** | **59.75%** | **73.39%** | **0.8464** |
| Logistic regression | 80.21% | 65.29% | 54.31% | 59.23% | 73.08% | 0.8462 |
| XGBoost | 78.49% | 61.39% | 51.24% | 55.83% | 70.80% | 0.8227 |
| Random forest | 78.52% | 62.60% | 47.42% | 53.94% | 69.97% | 0.8178 |
| Decision tree | 72.67% | 48.55% | 49.70% | 49.09% | 65.20% | 0.6534 |

Precision, recall and F1 refer to the churn class. Macro F1 gives equal weight to both classes. The dashboard displays ROC-AUC as a percentage, so 0.8464 appears as 84.64%.

Tuning improved mean validation macro F1 by 0.31 percentage points. The untuned model had slightly higher test accuracy, 80.55% versus 80.48% for the tuned model.

</details>

### How many churners did the model catch?

On the 1,409 test accounts, the model flagged **209 of 374** customers who left. It missed 165 and raised 110 false alarms.

[![Test confusion matrix showing 925 true negatives, 110 false positives, 165 false negatives and 209 true positives.](docs/assets/confusion_matrix.png)](docs/assets/confusion_matrix.png)

A team using the 50% threshold would review 319 accounts. Of those, 209 actually churned. To reach more customers at risk, the next experiment would compare lower thresholds against the number of extra calls the team can make.

<details>
<summary><strong>Inspect the test counts and evaluation limits</strong></summary>

| Actual outcome | Predicted to stay | Predicted to leave | Total |
|---|---:|---:|---:|
| Stayed | 925 | 110 | 1,035 |
| Left | 165 | 209 | 374 |
| **Total** | **1,090** | **319** | **1,409** |

The search and model comparison used the same validation folds. Test results were inspected during development. A fresh dataset would give a stronger estimate of performance on future customers.

</details>

## Workflow

<p align="center">
  <img alt="Python" src="https://img.shields.io/badge/Python-306998?style=flat-square&amp;logo=python&amp;logoColor=white">
  <img alt="scikit-learn" src="https://img.shields.io/badge/scikit--learn-165875?style=flat-square&amp;logo=scikitlearn&amp;logoColor=white">
  <img alt="SHAP" src="https://img.shields.io/badge/SHAP-7356B4?style=flat-square">
  <img alt="FastAPI" src="https://img.shields.io/badge/FastAPI-007D70?style=flat-square&amp;logo=fastapi&amp;logoColor=white">
  <img alt="React" src="https://img.shields.io/badge/React-132C40?style=flat-square&amp;logo=react">
  <img alt="Vite" src="https://img.shields.io/badge/Vite-6441A4?style=flat-square&amp;logo=vite&amp;logoColor=white">
</p>

### From customer records to a saved model

```mermaid
flowchart TD
    A["7,043 cleaned accounts"] --> B["Stratified 80/20 split"]
    B --> C["5,634 training accounts"]
    C --> D["Scale and encode inside each fold"]
    D --> E["Compare five configurations"]
    E --> F["Fit tuned logistic regression"]
    B --> G["1,409 test accounts"]
    F --> H["Evaluate on test data"]
    G --> H
    F --> I["Save churn_model.joblib"]
    classDef data fill:#E5EFFB,stroke:#567CAF,color:#102D51
    classDef fit fill:#DDF6EF,stroke:#19856D,color:#073F37
    classDef check fill:#FFF0DE,stroke:#CE8541,color:#6D3616
    class A,B,C,G data
    class D,E,F,I fit
    class H check
```

<details>
<summary><strong>Data preparation, model settings and training commands</strong></summary>

| Stage | What the project does |
|---|---|
| Prepare | Uses the [IBM Telco Customer Churn dataset](https://github.com/IBM/telco-customer-churn-on-icp4d). Converts `TotalCharges` to numeric and fills 11 missing values with zero for accounts with zero tenure. |
| Split | Excludes `customerID`, separates `Churn`, then splits 5,634 training and 1,409 test records with stratification and seed 42. |
| Transform | Fits `StandardScaler` and `OneHotEncoder` inside the pipeline. The 19 input fields become 45 model features. |
| Tune | Searches 10 combinations across five folds using macro F1. The selected settings are `C=10` and `class_weight=None`, with `max_iter=1000` fixed. |
| Explain | The API uses 100 training profiles as the SHAP reference. The [global summary plot](reports/shap_summary.png) shows effects across all 1,409 test profiles. |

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

### From a click to a prediction

The [launcher](frontend/run.py) serves the React dashboard and FastAPI together on Render. In connected mode, React submits 19 customer fields to the API. The saved pipeline turns them into 45 model features.

```mermaid
flowchart TD
    A["React dashboard"] --> B{"FastAPI connected?"}
    B -->|Yes| C["FastAPI on Render"]
    B -->|No| D["Built-in browser model"]
    C --> E["POST /api/predict"]
    C --> F["POST /api/explain"]
    E --> G["Churn probability"]
    F --> H["Top 10 SHAP factors"]
    G --> I["Customer result"]
    H --> I
    D --> I
    classDef ui fill:#DDF6EF,stroke:#19856D,color:#073F37
    classDef api fill:#E5EFFB,stroke:#567CAF,color:#102D51
    classDef local fill:#FFF0DE,stroke:#CE8541,color:#6D3616
    class A,G,H,I ui
    class B,C,E,F api
    class D local
```

- **FastAPI connected** means the server calculates predictions and explanations. The model loads at startup. The first explanation initializes a cached SHAP explainer.
- **Built-in model** means the loaded dashboard can score profiles using [exported weights](frontend/src/model.json). The browser also uses [grouped data](frontend/src/summary.json) for its charts. This mode requires the page to have loaded first.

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

Open the [local dashboard](http://127.0.0.1:8050/). Look for **FastAPI connected** in the header. Press **Ctrl+C** in the terminal to stop the server.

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

## API

[Check the live API](https://retainiq-02pm.onrender.com/api/) · [Customer analytics](https://retainiq-02pm.onrender.com/api/analytics) · [Model metrics](https://retainiq-02pm.onrender.com/api/performance)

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

Use the same request with `/api/explain` to inspect the factors behind the score. The API returns a percentage, so the dashboard displays `71.17` as 71.17%.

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

[Open the live dashboard](https://retainiq-02pm.onrender.com/) · [Back to top](#retainiq)
