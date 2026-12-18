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


def input_ranges(ranges):
    """Allowed input range for each number: from the smallest to the largest value in the dataset.

    The models never saw values outside these ranges, so the app does not accept them.
    """
    return {field: {"min": ranges[field]["min"], "max": ranges[field]["max"]} for field in RAW_NUMERIC}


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
    for field, bounds in input_ranges(info["ranges"]).items():
        try:
            value = float(row.get(field))
        except (ValueError, TypeError) as exc:
            raise ValueError(f"Invalid {field}") from exc
        # a tiny tolerance so that 80% typed in the form still counts as 0.8
        if not bounds["min"] - 1e-9 <= value <= bounds["max"] + 1e-9:
            raise ValueError(f"{field} is outside the dataset range")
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
