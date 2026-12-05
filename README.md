# Chess Openings

**Live site:** https://mzbytes.github.io/chess-openings/

A personal trainer for learning chess openings. Pick an opening and one of its
lines, then play through it on an interactive board:

- Choose **White** or **Black** to see the openings for that colour; the board is shown from your side.
- An arrow shows the next move: green for your moves, blue for the opponent's.
- You play your own moves; the opponent replies automatically. A wrong move snaps back.
- Every move has a note explaining why it is played.
- At the end of each line there is a middlegame section: the position overview,
  your plans, the opponent's plans and pitfalls to avoid.
- ◀ ▶ (or the arrow keys) step through the line; the address bar remembers where you are.

## Openings

| Opening | Side | Lines (most played first) |
|---|---|---|
| Scotch Game | White | Mieses Variation, Classical Variation, Scotch Four Knights, Malaniuk Variation, Early Queen Variation, Steinitz Variation, Early Knight Trade, Declined: Pawn Defence, Space Advance: King's Indian Setup, Space Advance: Early f5, Space Advance: Knight g6 Setup, Declined: Lolli Variation, Declined: Counter-Attack |
| London System | White | Classical Setup, Queen b6 Attack, King's Indian Setup, Queen's Indian Setup, Early c5 Exchange, Symmetrical Bishop Setup |
| Jobava London | White | Main Line, Early c5, Modern Variation, King's Indian Setup, Bishop f5 Setup |
| Caro-Kann Defence | Black | Classical Variation, Advance Variation: Short System, Modern Variation, Panov–Botvinnik Attack, Two Knights Attack, Advance Variation: Tal Variation, Exchange Variation, Accelerated Panov Attack, King's Indian Attack, Advance Variation: Van der Wiel Attack, Fantasy Variation |
| Sicilian Defence: Najdorf | Black | English Attack, Moscow Variation, Classical Main Line, Opocensky Variation, Adams Attack, Fischer–Sozin Attack |
| Sicilian Defence: Dragon | Black | Yugoslav Attack: Main Line, Yugoslav Attack: Quick Castling, Classical Variation, Moscow Variation |
| Sicilian Defence: Sveshnikov | Black | Rossolimo Variation, Main Line, Exchange on f6 Line, Early Knight d5 Line |
| Sicilian Defence: Taimanov / Kan | Black | Taimanov: English Attack, Taimanov: Classical Variation, Kan: Main Line, Taimanov: Fianchetto Variation, Kan: Classical Variation, Taimanov: Hedgehog Line, Kan: Maróczy Bind |
| Sicilian Defence: Hyper-Accelerated Dragon | Black | Alapin Variation, Queen Recapture Line, Maróczy Bind, Modern Variation |
| Sicilian Defence: Anti-Sicilians | Black | Closed Sicilian, Alapin Variation, Grand Prix Attack, Smith–Morra Gambit |

## Run it locally

It's a static site with no build step, but it must be served over HTTP:

```
python -m http.server 8000
```

Then open http://localhost:8000.

## Tests

`npm install` once, then `npm test`. The tests check the move-stepping logic and
replay every line of every opening, so an illegal move in the data fails the suite.

## Adding an opening

1. Create `openings/<id>.json` (same format as `openings/caro-kann.json`).
2. Add `{ "id", "name", "side", "eco" }` to `openings/index.json`.
3. Run `npm test`, then commit and push.
