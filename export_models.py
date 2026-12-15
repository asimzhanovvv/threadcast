"""Run once to reproduce the attached Week 3 notebook's selected models."""

import argparse
import json
from pathlib import Path

import joblib
import pandas as pd
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error, r2_score, root_mean_squared_error
from sklearn.model_selection import cross_val_score, train_test_split
from sklearn.neighbors import KNeighborsRegressor
from sklearn.preprocessing import StandardScaler
from sklearn.svm import SVR
from sklearn.tree import DecisionTreeRegressor

from model_io import CATEGORICAL, RAW_NUMERIC, SCALED, encode


def export(csv_path, destination):
    data = pd.read_csv(csv_path)
    target = data.pop("actual_productivity")
    data["department"] = data["department"].str.strip().replace("sweing", "sewing")
    data["wip"] = data["wip"].fillna(0)
    data["month"] = pd.to_datetime(data.pop("date"), format="%m/%d/%Y").dt.month.astype(str)
    data["team"] = data["team"].astype(str)
    train, test, train_target, test_target = train_test_split(
        encode(data), target, test_size=0.2, random_state=42
    )
    scaler = StandardScaler().fit(train[SCALED])
    train[SCALED] = scaler.transform(train[SCALED])
    test[SCALED] = scaler.transform(test[SCALED])
    models = {
        "knn": KNeighborsRegressor(n_neighbors=10),
        "svr": SVR(),
        "tree": DecisionTreeRegressor(max_depth=5, random_state=42),
        "linear": LinearRegression(),
    }
    metrics = {}
    for key, model in models.items():
        cv = cross_val_score(model, train, train_target, cv=5, scoring="r2")
        estimate = model.fit(train, train_target).predict(test)
        metrics[key] = {
            "rmse": round(float(root_mean_squared_error(test_target, estimate)), 4),
            "mae": round(float(mean_absolute_error(test_target, estimate)), 4),
            "r2": round(float(r2_score(test_target, estimate)), 4),
            "cv": round(float(cv.mean()), 4),
        }

    presets = []
    held_out = data.loc[test.index]
    for department, observed in (("sewing", 0.85), ("finishing", 0.30)):
        candidates = test_target.loc[held_out["department"] == department]
        index = (candidates - observed).abs().idxmin()
        presets.append({
            "values": data.loc[index].to_dict(),
            "actual": float(target.loc[index]),
        })

    categories = {col: sorted(data[col].unique().tolist()) for col in CATEGORICAL}
    categories["team"].sort(key=int)
    categories["day"] = [day for day in
                         ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]
                         if day in categories["day"]]
    ranges = {col: {"min": float(data[col].min()), "max": float(data[col].max())}
              for col in RAW_NUMERIC}
    info = {"metrics": metrics, "categories": categories, "ranges": ranges, "presets": presets}
    destination.mkdir(exist_ok=True)
    joblib.dump({"scaler": scaler, "columns": list(train.columns), "models": models},
                destination / "models.joblib", compress=3)
    (destination / "metadata.json").write_text(json.dumps(info, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(metrics, indent=2))


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("csv", type=Path)
    args = parser.parse_args()
    export(args.csv, Path(__file__).resolve().parent / "models")
