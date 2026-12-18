"""Threadcast, the Group 12 productivity demo."""

import json
from pathlib import Path

import joblib
import pandas as pd
import streamlit as st
import streamlit.components.v1 as components
from sklearn.model_selection import train_test_split

from model_io import MODEL_KEYS, SCALED, encode, input_ranges, predict, predict_all

ROOT = Path(__file__).resolve().parent

st.set_page_config(page_title="Threadcast | Garment team productivity", page_icon="🧶", layout="wide")


@st.cache_resource
def load_bundle():
    return joblib.load(ROOT / "models" / "models.joblib")


@st.cache_data
def load_info():
    info = json.loads((ROOT / "models" / "metadata.json").read_text(encoding="utf-8"))
    info["input_ranges"] = input_ranges(info["ranges"])
    bundle = load_bundle()
    records = pd.read_csv(ROOT / "static" / "garments_worker_productivity.csv")
    target = records.pop("actual_productivity")
    records["department"] = records["department"].str.strip().replace("sweing", "sewing")
    records["month"] = pd.to_datetime(records.pop("date"), format="%m/%d/%Y").dt.month.astype(str)
    records["team"] = records["team"].astype(str)
    records["wip"] = records["wip"].fillna(0)
    train, test, _, observed = train_test_split(records, target, test_size=0.2, random_state=42)
    info["training_ranges"] = {
        field: {"min": float(train[field].min()), "max": float(train[field].max())}
        for field in info["input_ranges"]
    }
    encoded = encode(test).reindex(columns=bundle["columns"], fill_value=0)
    encoded[SCALED] = bundle["scaler"].transform(encoded[SCALED])
    predictions = {key: bundle["models"][key].predict(encoded).round(5).tolist() for key in MODEL_KEYS}
    info["test"] = {"actual": observed.round(5).tolist(), **predictions}
    examples = [sample["values"] for sample in info["presets"][:2]] + test.iloc[2:4].to_dict("records")
    info["preview"] = [{"values": values, "value": predict(bundle, "knn", values, info)} for values in examples]
    return info


st.html("""
<style>
  header[data-testid="stHeader"], [data-testid="stToolbar"], [data-testid="stDecoration"],
  [data-testid="stStatusWidget"] {
    display: none !important;
  }
  [data-testid="stMainBlockContainer"] { padding: 0; max-width: none; }
  html, body, .stApp, [data-testid="stAppViewContainer"], [data-testid="stMain"] {
    overflow: hidden !important;
  }
  iframe[data-testid="stCustomComponentV1"] {
    position: fixed; inset: 0; z-index: 100;
    border: 0; width: 100vw !important; height: 100dvh !important;
  }
</style>
""")

info = load_info()
component = components.declare_component("threadcast", path=str(ROOT / "frontend"))
request = component(
    info=info, response=st.session_state.get("response"), key="threadcast", default=None
)
model_bundle = load_bundle()

if isinstance(request, dict) and request.get("id") and request["id"] != st.session_state.get("seen_request"):
    response = {"id": request["id"]}
    try:
        model = request.get("model")
        if model not in MODEL_KEYS:
            raise ValueError("Invalid model")
        trace = {}
        response["predictions"] = predict_all(model_bundle, request.get("values"), info, trace=trace)
        response["value"] = response["predictions"][model]
        response["pipeline"] = trace
    except ValueError:
        response["error"] = "inputError"
    st.session_state.response = response
    st.session_state.seen_request = request["id"]
    st.rerun()
