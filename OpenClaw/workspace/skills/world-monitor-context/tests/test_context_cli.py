import importlib.util
import sys
import unittest
from pathlib import Path


MODULE_PATH = Path(__file__).resolve().parents[1] / "scripts" / "context_cli.py"
SPEC = importlib.util.spec_from_file_location("context_cli", MODULE_PATH)
assert SPEC and SPEC.loader
context_cli = importlib.util.module_from_spec(SPEC)
sys.modules[SPEC.name] = context_cli
SPEC.loader.exec_module(context_cli)


class ContextCliTests(unittest.TestCase):
    def test_country_only_signal_is_not_strong(self) -> None:
        signal = {"matchReasons": ["country"]}
        self.assertFalse(context_cli.is_strong_signal(signal))
        self.assertEqual(context_cli.context_recommendation([signal]), "scheduled_only")

    def test_keyword_signal_triggers_context_refresh(self) -> None:
        signal = {"matchReasons": ["country", "keyword:NEOM"]}
        self.assertTrue(context_cli.is_strong_signal(signal))
        self.assertEqual(context_cli.context_recommendation([signal]), "context_triggered")

    def test_geo_signal_triggers_context_refresh(self) -> None:
        signal = {"matchReasons": ["geo:12.4km"]}
        self.assertTrue(context_cli.is_strong_signal(signal))
        self.assertEqual(context_cli.context_recommendation([signal]), "context_triggered")

    def test_country_only_claim_stays_narrative(self) -> None:
        signal = {"source": "enrichment_signals", "matchReasons": ["country"]}
        claims = context_cli.build_candidate_claims(
            "saudi-line-progress",
            "Saudi Arabia",
            [signal],
        )
        self.assertEqual(len(claims), 1)
        self.assertIn("scheduled_only", claims[0])


if __name__ == "__main__":
    unittest.main()
