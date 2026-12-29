"""Run trusted local robot drafts through the same interpreter and duel engine as the server."""
import argparse
import json
from pathlib import Path
import secrets
import sys

from duel import duel, Forfeit

ROOT = Path(__file__).resolve().parent
STOCK = {file.stem.lower(): file for file in sorted((ROOT / "bots").glob("*.py"))}


def simulate(draft, opponent, seed):
    """Return a compact result without serializing the animation frames."""
    players = [{"name": path.stem, "source": path.read_text(encoding="utf-8-sig")}
               for path in (draft, opponent)]
    if len(players[0]["source"]) > 12000:
        raise ValueError("Robot source exceeds 12,000 characters.")
    result = {"robot": draft.stem, "opponent": opponent.stem, "seed": seed}
    try:
        match = duel(players, layoutSeed=seed)
    except Forfeit as exc:
        slot, detail = exc.args
        return dict(result, winner=1-slot, reason="Forfeit", error=detail, hp=[None, None])
    return dict(result, winner=match["winner"], reason=match["reason"],
                hp=[robot[4] for robot in match["frames"][-1][0]])


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("draft", type=Path, help="Path to your Python robot")
    parser.add_argument("--vs", type=str.lower, choices=[*STOCK, "all"], default="all")
    parser.add_argument("--seed", type=int, help="First obstacle layout seed")
    parser.add_argument("--rounds", type=int, default=1, help="Fights per opponent")
    parser.add_argument("--json", action="store_true", help="Print machine-readable results")
    args = parser.parse_args()
    if args.rounds < 1:
        parser.error("Choose at least one round.")
    seed = secrets.randbits(32) if args.seed is None else args.seed
    opponents = list(STOCK.values()) if args.vs == "all" else [STOCK[args.vs]]
    results = []
    for n in range(args.rounds):
        for opponent in opponents:
            try:
                r = simulate(args.draft, opponent, seed+n)
            except (OSError, ValueError) as exc:
                parser.error(str(exc))
            results.append(r)
            if not args.json:
                hp = " / ".join("N/A" if x is None else f"{x:g}" for x in r["hp"])
                verdict = "WIN " if r["winner"] == 0 else "LOSS"
                print(f"{verdict}  {args.draft.stem} vs {opponent.stem}  HP {hp}  "
                      f"{r['reason']}  seed {seed+n}", r.get("error", ""))
            if "error" in r and r["winner"] == 1:
                break
        if "error" in results[-1] and results[-1]["winner"] == 1:
            break
    if args.json:
        print(json.dumps(results, allow_nan=False))
    else:
        print(f"{sum(r['winner'] == 0 for r in results)} wins in {len(results)} matches")
    return int(any("error" in r for r in results))


if __name__ == "__main__":
    sys.exit(main())
