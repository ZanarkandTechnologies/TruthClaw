import importlib.util
import sys
import unittest
from pathlib import Path


MODULE_PATH = Path(__file__).resolve().parents[1] / "scripts" / "osm_context_cli.py"
SPEC = importlib.util.spec_from_file_location("osm_context_cli", MODULE_PATH)
assert SPEC and SPEC.loader
module = importlib.util.module_from_spec(SPEC)
sys.modules[SPEC.name] = module
SPEC.loader.exec_module(module)


class OsmContextCliTests(unittest.TestCase):
    def test_parse_bbox(self) -> None:
        self.assertEqual(module.parse_bbox("36.96,28.05,37.08,28.16"), (36.96, 28.05, 37.08, 28.16))

    def test_build_query_contains_bbox(self) -> None:
        query = module.build_query((36.96, 28.05, 37.08, 28.16))
        self.assertIn("28.05,36.96,28.16,37.08", query)
        self.assertIn('way["building"]', query)
        self.assertIn('way["highway"]', query)


if __name__ == "__main__":
    unittest.main()
