<div align="center">

<a href="https://threadcast.streamlit.app/?embed=true"><img src="docs/readme/banner.webp" width="100%" alt="Threadcast — Forecast a garment team’s day. Intro to ML, Group 12."></a>

<strong>A machine learning demo for forecasting garment factory productivity.</strong>

<p>
  <a href="https://threadcast.streamlit.app/?embed=true"><img src="https://img.shields.io/badge/LIVE_DEMO-Open_Threadcast-BE3E0B?style=for-the-badge" alt="Open the live demo"></a>
</p>

<p>
  <img src="https://img.shields.io/badge/Python-3.12-29221F?style=flat-square&amp;logo=python&amp;logoColor=F5C451" alt="Python 3.12">
  <img src="https://img.shields.io/badge/Streamlit-1.68-29221F?style=flat-square&amp;logo=streamlit&amp;logoColor=FF6666" alt="Streamlit 1.68">
  <img src="https://img.shields.io/badge/scikit--learn-1.9-29221F?style=flat-square&amp;logo=scikitlearn&amp;logoColor=F59442" alt="scikit-learn 1.9">
  <img src="https://img.shields.io/badge/Interface-EN_%2F_RU-29221F?style=flat-square" alt="English and Russian interface">
</p>

<strong><a href="#see-it-in-action">Demo preview</a> · <a href="#run-locally">Run locally</a> · <a href="#model-results">Model results</a> · <a href="#dataset">Dataset</a></strong>

</div>

## See it in action

Pick a sewing or finishing example, or enter your own shift. Threadcast estimates the team’s actual productivity and compares all four models on the same inputs. Granny knits while the forecast runs, then holds up the finished sweater.

![Threadcast calculates a KNN forecast of 84.5% and shows predictions from all four models as Granny reveals the sweater](docs/readme/forecast.gif)

| Model comparison · dark theme | Data explorer · light theme |
| :---: | :---: |
| [![Model cards with actual-versus-predicted plots and error metrics](docs/readme/models.webp)](docs/readme/models.webp) | [![Factory records with filters and planned and actual productivity columns](docs/readme/data.webp)](docs/readme/data.webp) |

- **Forecast** takes 14 inputs across Team and day, The plan, and On the floor. Numeric inputs are limited to the smallest and largest values in the dataset, because the models cannot be trusted outside what they have seen. The form still flags values outside the training split.
- **Models** shows actual-versus-predicted plots and evaluation metrics for all four regressors.
- **Data** lets you search, filter, sort, and download the 1,197 records. Load any row into the forecast form.
- **Columns** explains each field and shows its range or distribution.

The interface supports **English and Russian**, light and dark themes, and phone and desktop layouts.

## Run locally

Install [Python 3.12](https://www.python.org/downloads/), then [download the project ZIP](https://github.com/asimzhanovvv/threadcast/archive/refs/heads/main.zip) and extract it, or clone the repository.

```sh
git clone https://github.com/asimzhanovvv/threadcast.git
cd threadcast
```

| Platform | Double-click | From a terminal in the project folder |
| --- | --- | --- |
| Windows | [run.bat](run.bat) in File Explorer | `.\run.bat` |
| macOS | [run.command](run.command) in Finder | `sh ./run.command` |

On macOS, if Finder needs execute permission, run `chmod +x run.command` from the project folder and open the file again.

The launcher opens [http://127.0.0.1:8768/](http://127.0.0.1:8768/) in your browser. Keep the terminal open during the demo and press **Ctrl+C** there to stop the server.

> [!TIP]
> For an offline presentation, run the launcher once while online on the computer you’ll use. It downloads dependencies into `.venv`. The trained models, CSV, fonts, and animations are bundled, so later launches can run offline with that folder and the same requirements file.

<details>
<summary>Use a different port</summary>

If something already uses port 8768, run one of these commands after the launcher has installed dependencies.

**Windows**

```powershell
.\.venv\Scripts\python.exe -m streamlit run app.py --server.address 127.0.0.1 --server.port 8769
```

**macOS**

```sh
.venv/bin/python -m streamlit run app.py --server.address 127.0.0.1 --server.port 8769
```

</details>

## Model results

We fitted each model on **957 records** and evaluated all four on the same **240 held-out records**. KNN is the default and had the lowest test MAE, equivalent to **8.9 percentage points** on the productivity scale.

| Model | Test MAE ↓ | Test RMSE ↓ | Test R² ↑ | 5-fold CV R² ↑ |
| --- | ---: | ---: | ---: | ---: |
| **KNN (k = 10)** | **0.0887** | 0.1260 | 0.4022 | **0.3935** |
| SVR (RBF kernel) | 0.0904 | **0.1259** | **0.4034** | 0.3759 |
| Decision tree (max depth = 5) | 0.0896 | 0.1298 | 0.3652 | 0.3203 |
| Linear regression | 0.1036 | 0.1405 | 0.2560 | 0.0103 |

The app loads the four fitted estimators, scaler, and feature order from [models/](models/). To rebuild the export in an environment with the project dependencies installed, run the following command.

```sh
python export_models.py static/garments_worker_productivity.csv
```

### Tests

[tests/test_model_io.py](tests/test_model_io.py) checks that the saved models reproduce the reported test metrics on the same 240 records, that every day in the dataset can be loaded into the form, and that numbers outside the dataset range or unknown categories such as Friday are rejected. The tests use Python's built-in `unittest`, so no extra packages are needed.

```sh
python -m unittest discover -s tests -v
```

## Dataset

The [UCI Productivity Prediction of Garment Employees dataset](https://archive.ics.uci.edu/dataset/597/productivity+prediction+of+garment+employees) covers sewing and finishing teams at a garment factory in Bangladesh from January to March 2015. The forecast targets `actual_productivity`. Missing work-in-progress values are shown in Data and filled with zero for prediction. The dataset is available under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

## Stack and deployment

| Layer | Technology |
| --- | --- |
| App server | Python 3.12, Streamlit |
| Modeling and data | scikit-learn, pandas, NumPy, joblib |
| Interface | HTML, CSS, JavaScript, Canvas, local WebP animation frames |

Exact package versions are in [requirements.txt](requirements.txt). For Streamlit Community Cloud, choose Python 3.12 and set the entry point to [app.py](app.py). The app requires no service credentials.

## Team

Group 12, Intro to Machine Learning, KBTU.

<table>
  <tr>
    <td align="center" width="180">
      <a href="https://github.com/asimzhanovvv"><img src="https://github.com/asimzhanovvv.png?size=120" width="96" height="96" alt="Radmir Assimzhanov"><br><b>Radmir Assimzhanov</b></a><br>
      <sub>Modelling lead</sub><br>
      <sub>Models, app and deployment</sub>
    </td>
    <td align="center" width="180">
      <a href="https://github.com/aknuraru"><img src="https://github.com/aknuraru.png?size=120" width="96" height="96" alt="Ryskul Aknur"><br><b>Ryskul Aknur</b></a><br>
      <sub>EDA lead</sub><br>
      <sub>Data analysis and input limits</sub>
    </td>
    <td align="center" width="180">
      <a href="https://github.com/Oberzie"><img src="https://github.com/Oberzie.png?size=120" width="96" height="96" alt="Sadyr Zhiger"><br><b>Sadyr Zhiger</b></a><br>
      <sub>Report and presentation lead</sub><br>
      <sub>Report, slides and tests</sub>
    </td>
  </tr>
</table>

Threadcast was built by **Group 12** for the **Intro to Machine Learning** final project at **KBTU**. The character artwork and animation were generated with Higgsfield. See the [bundled font licenses](frontend/fonts) and the [CSS notice](frontend/assets/LICENSE-taste-skill.txt).
