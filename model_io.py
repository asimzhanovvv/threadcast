"""Feature encoding shared by the one-time export and the live app."""

import numpy as np
import pandas as pd

CATEGORICAL = ["department", "quarter", "day", "month", "team"]
RAW_NUMERIC = [
    "targeted_productivity", "smv", "over_time", "idle_time", "idle_men",
    "no_of_style_change", "no_of_workers", "incentive", "wip",
]
SCALED = [*RAW_NUMERIC[:-2], "log_incentive", "log_wip"]
MODEL_KEYS = ("knn", "svr", "tree", "linear")
INPUT_MAXIMUMS = {
    "targeted_productivity": 1.0,
    "smv": 120,
    "over_time": 40000,
    "idle_time": 600,
    "idle_men": 100,
    "no_of_style_change": 5,
    "no_of_workers": 150,
    "incentive": 10000,
    "wip": 50000,
}


def input_ranges():
    return {field: {"min": 0, "max": maximum} for field, maximum in INPUT_MAXIMUMS.items()}


def encode(frame):
    frame = frame.copy()
    frame["log_incentive"] = np.log1p(frame["incentive"])
    frame["log_wip"] = np.log1p(frame["wip"])
    frame = frame.drop(columns=["incentive", "wip"])
    return pd.get_dummies(frame, columns=CATEGORICAL, dtype=int)


def prepare_row(bundle, row, info, *, trace=None):
    if not isinstance(row, dict):
        raise ValueError("Invalid prediction input")

    validated = {}
    for field, options in info["categories"].items():
        if row.get(field) not in options:
            raise ValueError(f"Invalid {field}")
        validated[field] = row[field]
    for field, bounds in input_ranges().items():
        try:
            value = float(row.get(field))
        except (ValueError, TypeError) as exc:
            raise ValueError(f"Invalid {field}") from exc
        if not bounds["min"] <= value <= bounds["max"]:
            raise ValueError(f"Invalid {field}")
        validated[field] = value

    features = encode(pd.DataFrame([validated])).reindex(columns=bundle["columns"], fill_value=0)
    if trace is not None:
        trace["inputs"] = validated
        trace["encoded"] = features.iloc[0].to_dict()
    features[SCALED] = bundle["scaler"].transform(features[SCALED])
    if trace is not None:
        trace["scaled"] = features[SCALED].iloc[0].to_dict()
    return features


def predict(bundle, model, row, info):
    if model not in MODEL_KEYS:
        raise ValueError("Invalid model")
    return float(bundle["models"][model].predict(prepare_row(bundle, row, info))[0])


def predict_all(bundle, row, info, *, trace=None):
    features = prepare_row(bundle, row, info, trace=trace)
    return {key: float(bundle["models"][key].predict(features)[0]) for key in MODEL_KEYS}
