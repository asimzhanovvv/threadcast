# Threadcast

Group 12's live productivity predictor for garment factory teams. The page uses a full-body wool puppet with a rocking chair, pointer tracking, idle gestures, and a sweater reveal. The three-step form accepts all 14 model features. Choose a sewing or finishing preset to compare a forecast with the observed productivity of a held-out example.

The plan control accepts 0–100%. Plans below 7% or above 80%, the limits in the training split, carry an extrapolation warning. Every other numerical field also flags values outside its training range. **Try again** returns to the filled form for another run.

**Data** shows the 1,197 original records with sorting, filters, and CSV download. Selecting a row's date loads its values into the forecast form. Missing WIP stays visible as a dash in the table and becomes zero for prediction. **Columns** documents the 15 original fields and the derived month. English, Russian, and light and dark themes are available from the header.

The presentation uses the layout, styles and local fonts from the course team's `Project/Final App Claude/web` design. The predictor, dataset behavior and transparent character animation are the Codex implementation. The two department icons are original PNG artwork for this version.

## Run locally

From this folder, with Python 3.12 or compatible:

```powershell
python -m pip install -r requirements.txt
python -m streamlit run app.py
```

## Model files

`models/models.joblib` contains the fitted scaler, feature order and four fitted estimators. Predictions load these artifacts. KNN with ten neighbors is the default based on the project's model comparison. The UI rounds predictions for display only. The displayed metrics are from the local reproduction of the notebook's train/test split. On the installed library versions, executing the notebook's KNN cells gave a test RMSE of 0.1260 compared with 0.1263 recorded in the notebook.

The export is already included. To regenerate it from the project CSV:

```powershell
python export_models.py static/garments_worker_productivity.csv
```

## Exam deployment

On Streamlit Community Cloud, select Python 3.12 and use `app.py` as the entry point. Keep the `frontend/`, `static/`, `models/`, and `.streamlit/` folders alongside it. The app uses no service credentials.

The artwork and animation were generated through Higgsfield. The app uses web-ready transparent WebP stills and frame atlases.
