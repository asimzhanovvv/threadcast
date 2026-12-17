# Threadcast

Threadcast is Group 12’s machine learning demo for forecasting the productivity of garment factory teams. Enter a shift’s details or load a real record to compare the forecast with observed productivity.

[Open the live demo](https://threadcast.streamlit.app/?embed=true)

## Run locally

Install [Python 3.12](https://www.python.org/downloads/) and clone this repository or download and extract its ZIP. Keep the entire project folder together.

| Platform | Start the app |
| --- | --- |
| Windows | Double-click [run.bat](run.bat) in File Explorer. |
| macOS | Double-click [run.command](run.command) in Finder. If the file is missing execute permission, open Terminal in the project folder and run `chmod +x run.command` first. |

The first launch creates a local `.venv` and downloads dependencies. Start the app once while you have internet access on the computer you will use for the presentation. Future launches work offline as long as that environment is present and the requirements file has stayed the same. The trained models, dataset, fonts and animations ship with the project.

Keep the terminal window open while you use the app. Your browser should open automatically at [http://127.0.0.1:8768/](http://127.0.0.1:8768/). Press **Ctrl+C** in the terminal to stop the server.

### Run from a terminal

From the project folder, use the appropriate launcher.

```powershell
.\run.bat
```

```sh
sh ./run.command
```

If port 8768 is in use, stop the existing local server or start Streamlit on a different port. Run one of these commands after the launcher has installed dependencies.

```powershell
.\.venv\Scripts\python.exe -m streamlit run app.py --server.address 127.0.0.1 --server.port 8769
```

```sh
.venv/bin/python -m streamlit run app.py --server.address 127.0.0.1 --server.port 8769
```

## Explore the demo

- **Forecast** accepts 14 input features in three steps. Pick a sewing or finishing example, or enter your own shift. Numeric values outside the training ranges show a warning.
- **Models** compares KNN, SVR with an RBF kernel, a decision tree with a maximum depth of 5, and linear regression. KNN with 10 neighbors is the default. All models were evaluated on the same 240 test records after training on 957 records.
- **Data** lets you browse, sort, filter and download all 1,197 factory records. You can load a record into the forecast form.
- **Columns** describes the original dataset fields and the month derived from the record date.

Switch between English and Russian or light and dark appearance using the site controls.

## Data and fitted models

The [UCI Productivity Prediction of Garment Employees dataset](https://doi.org/10.24432/C51S6D) covers sewing and finishing teams at a garment factory in Bangladesh from January to March 2015. The dataset is distributed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The model predicts the `actual_productivity` field. Missing work-in-progress values remain visible in Data and are filled with zero for prediction.

`models/models.joblib` contains the fitted estimators, scaler and feature order. To rebuild the model export from the included CSV, run the following command in an environment with the project dependencies installed.

```sh
python export_models.py static/garments_worker_productivity.csv
```

The character artwork and animation were generated with Higgsfield. The bundled font licenses are in [frontend/fonts](frontend/fonts). The notice for the CSS design tokens is in [frontend/assets](frontend/assets/LICENSE-taste-skill.txt).

## Deploy to Streamlit Community Cloud

Choose Python 3.12 and set the entry point to `app.py`. Keep `frontend/`, `static/`, `models/` and `.streamlit/` in the repository. The app requires no service credentials.
