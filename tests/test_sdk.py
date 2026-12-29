"""Exercise the published SDK in isolation from the game checkout."""
import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest
import zipfile


class TestSDK(unittest.TestCase):
    def test_packaged_duels(self):
        root = Path(__file__).resolve().parents[1]
        with tempfile.TemporaryDirectory() as folder:
            with zipfile.ZipFile(root / "sdk" / "Py-Robots-SDK.zip") as package:
                for name in ["battle.py", "duel.py", "robot_lang.py", "pyrobots.py"]:
                    self.assertEqual(package.read(name).decode().splitlines(),
                                     (root / name).read_text(encoding="utf8").splitlines())
                package.extractall(folder)
            cmd = [sys.executable, "-B", "pyrobots.py", "MyBot.py", "--seed", "42", "--json"]
            games = json.loads(subprocess.check_output(cmd, cwd=folder))
            self.assertEqual({r["opponent"] for r in games},
                             {"Arc", "Ghost", "LongBow", "Ram", "Volt", "Warden"})
            for r in games:
                self.assertIn(r["winner"], [0, 1])
                self.assertEqual(len(r["hp"]), 2)
                self.assertEqual(r["hp"][r["winner"]], max(r["hp"]))
            arc = json.loads(subprocess.check_output(cmd + ["--vs", "arc"], cwd=folder))
            self.assertEqual(arc, [games[0]])
            Path(folder, "MyBot.py").write_text("def think(:")
            bad = subprocess.run(cmd, cwd=folder, capture_output=True)
            self.assertEqual(bad.returncode, 1)
            self.assertEqual(json.loads(bad.stdout)[0]["reason"], "Forfeit")
