# RetainIQ · React dashboard

## Aadhi he kar

1. ZIP extract kar. Tyatla **frontend** folder RetainIQ madhye copy kar. To backend, data, models ani src chya shejari asava. Tujhi kontihi juni file replace karaychi garaj nahi.
2. VS Code madhye RetainIQ folder open kar. Terminal madhye Command Prompt (CMD) nivad.
3. (.venv) disat nasel tar `.venv\Scripts\activate.bat` chalav. FastAPI aadhi jya Python environment madhun chalu hot hoti, tech vapraycha.
4. RetainIQ chya main folder madhun hi command chalav.

```bat
python frontend\run.py
```

5. Terminal madhye "Application startup complete" dislyavar [dashboard ughad](http://127.0.0.1:8050/). Terminal chalu thev. Band karayla Ctrl+C dab.

React chi tayar build ya ZIP madhye aahe. Pahilyanda chalavnyasathi Node.js kiwa vegla server suru karaychi garaj nahi. Launcher tujhya backend/main.py madhla app vaparto. Model, CSV ani Python packages tujhya RetainIQ madhlech lagtil.

## Result kasa tapasaycha

- Varti **FastAPI connected** disla tar dashboard la backend cha response milala.
- **Overview** var 7,043 customers ani 26.54% churn disayla hava. Chart var mouse thev. Eka group madhlya kiti customers ni service sodli te disel.
- **Churn predictor** var New subscriber nivad. Kontahi field na badalta Predict churn dab. Aadhichya model nusar result 71.17% aahe. Show all 10 factors madhun SHAP bagh.
- **Model performance** madhla 80.48% ha 1,409 test customers varcha accuracy score aahe. 80.39% hi paach validation runs chi sarasari aahe.
- Built-in model disat asel tar dashboard browser madhye score kadhtoy. Ha FastAPI connection cha purava nahi. Data & model ughadun Reconnect nivad.

## Error aala tar

| Kay disla | Kay karaycha |
| --- | --- |
| Can't open file | RetainIQ madhun command chalav. Path frontend/run.py hava. frontend/frontend/run.py zala ka te bagh. |
| No module named... | Aadhi FastAPI chalavtana vaparla hota toch Python ani virtual environment nivad. |
| Address already in use | Junya dashboard chya terminal madhye Ctrl+C dab. Mag punha run kar. |
| 404 /analytics | Tujhya backend madhlya endpoint cha path tapas. To vegla asel tar frontend/src/api.js madhye yogya path tak ani build punha kar. |
| 422 | FastAPI la milalele fields ani backend madhlya schema chi spelling tapas. |
| Page ughdat nahi | Terminal madhli shevatchi error ol vach. backend/main.py, models/churn_model.joblib ani data/cleaned_data.csv aahet ka te tapas. |

## Konti file kay karte?

| File | Kaam |
| --- | --- |
| run.py | Ekach port var React chi build ani FastAPI chalavto. |
| src/main.jsx | Teen tabs, navigation ani backend connection sambhalto. |
| src/Overview.jsx | Counts, charts ani sortable table dakhavto. |
| src/Predict.jsx | 19 fields gheto ani prediction sobat karane dakhavto. |
| src/Performance.jsx | Experiment che results ani confusion matrix dakhavto. |
| src/api.js | GET /, /analytics, /performance ani POST /predict, /explain vaparto. |
| src/model.js | Browser madhye prediction ani linear SHAP calculate karto. |
| src/style.css | Rang, spacing ani mobile layout sambhalte. |

## Git

Dashboard tapasun zalyavar RetainIQ chya root madhun run kar.

```bat
git status
git add frontend
git diff --cached --stat
git commit -m "Add React churn dashboard with FastAPI integration and model explanations" -- frontend
git push origin main
```

Git madhye source code rahil. Generated build-local ani node_modules ignore kele aahet. GitHub varun navin clone kelyavar build karayla khalchya steps vapar.

## Development

The ZIP includes a prebuilt local dashboard. To rebuild after changing code, use Node 22.12+ or 24 with npm, then run these commands from the project root.

```bat
cd frontend
npm ci
npm test
npm run build
cd ..
python frontend\run.py
```

For hot reload instead, run the original backend on port 8000. Run npm run dev inside frontend in a second terminal. Vite forwards /api to 127.0.0.1 on port 8000. The Python launcher serves both the built files and the original FastAPI app on port 8050. Use one workflow at a time. Neither requires a change to the backend CORS configuration.

## Data and scoring

The overview uses group totals from cleaned_data.csv. When connected, FastAPI supplies totals, contract churn rates, model metrics, predictions and explanations. If the API totals or contract rates differ from this dataset, the dashboard hides the cached charts. Other dataset changes require manually rebuilding the grouped data.

The private hosted dashboard uses portable weights derived from a new fit on the supplied CSV. The split is stratified 80/20 with random_state 42. The pipeline uses StandardScaler, OneHotEncoder and logistic regression with C = 10, class_weight = None and max_iter = 1000. It gave the recorded test matrix [[925,110],[165,209]]. SHAP uses linear contributions to log-odds relative to 100 training rows sampled with seed 42. The sign explains the fitted prediction, without establishing causation.

The Python and JavaScript implementations of this fit matched on 7,043 rows to two decimal places for probability percentages. This is a software consistency check. Test accuracy is 80.48%.

To regenerate the portable weights and chart inputs, use python frontend/scripts/export_model.py from the root, then rebuild. This optional script trains a fresh model and checks the test matrix. It does not read or overwrite the joblib file. The comparison in src/performance.json contains the original recorded experiment results. Update those separately if you rerun the experiment.

The browser version includes model coefficients. Keep private datasets, credentials and raw customer rows out of frontend files.
