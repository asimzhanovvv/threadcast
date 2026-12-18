"""Checks that the app uses the same models and preprocessing as the Week 3 notebook.

Run from the project folder:
    python -m unittest discover -s tests -v
"""

import json
import math
import unittest
from pathlib import Path

import joblib
import pandas as pd
from sklearn.metrics import mean_absolute_error, r2_score, root_mean_squared_error
from sklearn.model_selection import train_test_split

from model_io import MODEL_KEYS, SCALED, encode, input_ranges, predict_all

ROOT = Path(__file__).resolve().parent.parent


def load_data():
    """Same cleaning as export_models.py and the Week 3 notebook."""
    data = pd.read_csv(ROOT / "static" / "garments_worker_productivity.csv")
    target = data.pop("actual_productivity")
    data["department"] = data["department"].str.strip().replace("sweing", "sewing")
    data["wip"] = data["wip"].fillna(0)
    data["month"] = pd.to_datetime(data.pop("date"), format="%m/%d/%Y").dt.month.astype(str)
    data["team"] = data["team"].astype(str)
    return data, target


class SavedModelsTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.bundle = joblib.load(ROOT / "models" / "models.joblib")
        cls.info = json.loads((ROOT / "models" / "metadata.json").read_text(encoding="utf-8"))
        cls.data, cls.target = load_data()

    def test_bundle_has_scaler_columns_and_four_models(self):
        self.assertEqual(set(self.bundle["models"]), set(MODEL_KEYS))
        self.assertEqual(len(self.bundle["columns"]), 37)
        self.assertEqual(list(self.bundle["scaler"].feature_names_in_), SCALED)

    def test_encoding_gives_the_training_columns(self):
        self.assertEqual(list(encode(self.data).columns), self.bundle["columns"])

    def test_saved_models_match_the_reported_metrics(self):
        # same split as Week 3: 957 rows to train, 240 to test, random_state=42
        _, test, _, observed = train_test_split(
            encode(self.data), self.target, test_size=0.2, random_state=42
        )
        self.assertEqual(len(test), 240)
        test = test.reindex(columns=self.bundle["columns"], fill_value=0)
        test[SCALED] = self.bundle["scaler"].transform(test[SCALED])
        for key in MODEL_KEYS:
            with self.subTest(model=key):
                predicted = self.bundle["models"][key].predict(test)
                reported = self.info["metrics"][key]
                # small tolerance: different scikit-learn/NumPy builds can shift the last digits
                self.assertAlmostEqual(root_mean_squared_error(observed, predicted), reported["rmse"], delta=0.005)
                self.assertAlmostEqual(mean_absolute_error(observed, predicted), reported["mae"], delta=0.005)
                self.assertAlmostEqual(r2_score(observed, predicted), reported["r2"], delta=0.005)

    def test_knn_has_the_lowest_mae(self):
        maes = {key: self.info["metrics"][key]["mae"] for key in MODEL_KEYS}
        self.assertEqual(min(maes, key=maes.get), "knn")


class PredictionInputTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.bundle = joblib.load(ROOT / "models" / "models.joblib")
        cls.info = json.loads((ROOT / "models" / "metadata.json").read_text(encoding="utf-8"))
        cls.example = dict(cls.info["presets"][0]["values"])

    def predict(self, **changes):
        return predict_all(self.bundle, {**self.example, **changes}, self.info)

    def test_example_gives_four_finite_predictions(self):
        predictions = self.predict()
        self.assertEqual(set(predictions), set(MODEL_KEYS))
        for value in predictions.values():
            self.assertTrue(math.isfinite(value))

    def test_every_day_in_the_dataset_is_accepted(self):
        # the Data table can load any of the 1,197 days into the form
        data, _ = load_data()
        for row in data.to_dict("records"):
            predict_all(self.bundle, row, self.info)

    def test_limits_are_the_dataset_minimum_and_maximum(self):
        self.assertEqual(input_ranges(self.info["ranges"]), self.info["ranges"])

    def test_numbers_outside_the_dataset_are_rejected(self):
        for field, bounds in self.info["ranges"].items():
            for value in (bounds["min"] - 1, bounds["max"] + 1):
                with self.subTest(field=field, value=value), self.assertRaises(ValueError):
                    self.predict(**{field: value})

    def test_edges_of_the_range_are_accepted(self):
        for field, bounds in self.info["ranges"].items():
            for value in (bounds["min"], bounds["max"]):
                with self.subTest(field=field, value=value):
                    self.predict(**{field: value})

    def test_unknown_categories_are_rejected(self):
        for field, value in (("day", "Friday"), ("team", "13"), ("department", "cutting"), ("month", "4")):
            with self.subTest(field=field), self.assertRaises(ValueError):
                self.predict(**{field: value})

    def test_text_instead_of_a_number_is_rejected(self):
        with self.assertRaises(ValueError):
            self.predict(smv="abc")


if __name__ == "__main__":
    unittest.main()
