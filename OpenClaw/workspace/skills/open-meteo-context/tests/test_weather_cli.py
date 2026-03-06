import importlib.util
import sys
import unittest
from pathlib import Path


MODULE_PATH = Path(__file__).resolve().parents[1] / "scripts" / "weather_cli.py"
SPEC = importlib.util.spec_from_file_location("weather_cli", MODULE_PATH)
assert SPEC and SPEC.loader
module = importlib.util.module_from_spec(SPEC)
sys.modules[SPEC.name] = module
SPEC.loader.exec_module(module)


class WeatherCliTests(unittest.TestCase):
    def test_build_history_url_contains_dates(self) -> None:
        url = module.build_history_url(12.05, 15.05, "2024-10-15", "2024-11-15")
        self.assertIn("archive-api.open-meteo.com", url)
        self.assertIn("start_date=2024-10-15", url)
        self.assertIn("end_date=2024-11-15", url)

    def test_build_forecast_url_contains_coordinates(self) -> None:
        url = module.build_forecast_url(28.1, 37.02)
        self.assertIn("api.open-meteo.com", url)
        self.assertIn("latitude=28.1", url)
        self.assertIn("longitude=37.02", url)


if __name__ == "__main__":
    unittest.main()
