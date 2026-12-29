# Py-Robots local SDK

Extract the ZIP, open the extracted folder in VS Code and edit MyBot.py.
Use Python 3.12 in the integrated terminal. No packages, account or network required.

    python pyrobots.py MyBot.py --vs Arc --seed 42
    python pyrobots.py MyBot.py --vs all --rounds 8 --seed 42
    python pyrobots.py MyBot.py --vs Volt --json

On Windows you can use py instead of python. In the main project use sdk/MyBot.py.
The HP pair is your robot first, then the opponent. JSON winner 0 means you won.
Each round uses the same layout across opponents, then increments the seed.
Forfeits show the error and unavailable HP. The command exits with status 1 on a forfeit.
The command uses the game interpreter, without the hosted OS sandbox. Only run trusted drafts.
Local matches do not count toward online limits or standings. Upload only your draft to the Workshop.
