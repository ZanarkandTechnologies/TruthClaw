import importlib.util
import sys
import unittest
from pathlib import Path


MODULE_PATH = Path(__file__).resolve().parents[1] / "scripts" / "geocode_cli.py"
SPEC = importlib.util.spec_from_file_location("geocode_cli", MODULE_PATH)
assert SPEC and SPEC.loader
module = importlib.util.module_from_spec(SPEC)
sys.modules[SPEC.name] = module
SPEC.loader.exec_module(module)


class GeocodeCliTests(unittest.TestCase):
    def test_build_search_url_contains_query(self) -> None:
        url = module.build_search_url("N'Djamena, Chad", 3)
        self.assertIn("search?", url)
        self.assertIn("limit=3", url)
        self.assertIn("q=N%27Djamena%2C+Chad", url)

    def test_build_reverse_url_contains_coordinates(self) -> None:
        url = module.build_reverse_url(28.1, 37.02)
        self.assertIn("reverse?", url)
        self.assertIn("lat=28.1", url)
        self.assertIn("lon=37.02", url)


if __name__ == "__main__":
    unittest.main()
