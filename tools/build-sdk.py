"""Package the current game engine and stock robots without services, credentials or user data."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED

root = Path(__file__).resolve().parents[1]
with ZipFile(root / "sdk" / "Py-Robots-SDK.zip", "w", ZIP_DEFLATED) as archive:
    for name in ["LICENSE", "battle.py", "robot_lang.py", "duel.py", "pyrobots.py", "game-versions.json"]:
        archive.write(root / name, name)
    for name in ["Arc", "Ghost", "LongBow", "Ram", "Volt", "Warden"]:
        archive.write(root / "bots" / (name + ".py"), "bots/" + name + ".py")
    for name in ["MyBot.py", "README.md"]:
        archive.write(root / "sdk" / name, name)
