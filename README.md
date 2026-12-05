<div align="center">

# ♞ Chess Openings

**Learn an opening move by move, and know what to do when it ends.**

[![Live site](https://img.shields.io/badge/Play_it-live_site-2f6f4f?style=for-the-badge)](https://mzbytes.github.io/chess-openings/)

![Openings](https://img.shields.io/badge/openings-10-b58863?style=flat-square)
![Lines](https://img.shields.io/badge/lines-64-b58863?style=flat-square)
![Build](https://img.shields.io/badge/build_step-none-555?style=flat-square)
![JavaScript](https://img.shields.io/badge/vanilla-JavaScript-f7df1e?style=flat-square&logo=javascript&logoColor=black)

<br>

<img src="assets/white.png" width="49%" alt="Scotch Game, Mieses Variation, seen from White's side">
<img src="assets/black.png" width="49%" alt="Caro-Kann Classical Variation, seen from Black's side">

</div>

## ✨ Features

| | |
|---|---|
| 🔄 **Your side of the board** | Pick White or Black and the board turns to match. |
| ➡️ **Next-move arrow** | Green for your move, blue for your opponent's. Switch it off to test yourself. |
| 🖱️ **Play it out** | You make your moves, the replies come automatically, and a wrong move snaps back. |
| 📝 **A reason for every move** | Each move comes with a note on why it is played. |
| 🎯 **Into the middlegame** | Every line ends with your plans, your opponent's plans and the pitfalls. |
| ⌨️ **Easy to navigate** | Step with ◀ ▶ or the arrow keys. The address bar remembers your place. |
| 📱 **Works on phones** | The layout adapts to small screens. |

## ♟️ Openings

🆕 **New openings are added regularly.**

Lines are listed with the most played first. Open a section to see them.

### ⚪ Playing White

<details>
<summary><b>Scotch Game</b> · 13 lines</summary>
<br>

Mieses Variation · Classical Variation · Scotch Four Knights · Malaniuk Variation · Early Queen Variation · Steinitz Variation · Early Knight Trade · Declined: Pawn Defence · Space Advance: King's Indian Setup · Space Advance: Early f5 · Space Advance: Knight g6 Setup · Declined: Lolli Variation · Declined: Counter-Attack

</details>

<details>
<summary><b>London System</b> · 6 lines</summary>
<br>

Classical Setup · Queen b6 Attack · King's Indian Setup · Queen's Indian Setup · Early c5 Exchange · Symmetrical Bishop Setup

</details>

<details>
<summary><b>Jobava London</b> · 5 lines</summary>
<br>

Main Line · Early c5 · Modern Variation · King's Indian Setup · Bishop f5 Setup

</details>

### ⚫ Playing Black

<details>
<summary><b>Caro-Kann Defence</b> · 11 lines</summary>
<br>

Classical Variation · Advance Variation: Short System · Modern Variation · Panov–Botvinnik Attack · Two Knights Attack · Advance Variation: Tal Variation · Exchange Variation · Accelerated Panov Attack · King's Indian Attack · Advance Variation: Van der Wiel Attack · Fantasy Variation

</details>

<details>
<summary><b>Sicilian Defence: Najdorf</b> · 6 lines</summary>
<br>

English Attack · Moscow Variation · Classical Main Line · Opocensky Variation · Adams Attack · Fischer–Sozin Attack

</details>

<details>
<summary><b>Sicilian Defence: Dragon</b> · 4 lines</summary>
<br>

Yugoslav Attack: Main Line · Yugoslav Attack: Quick Castling · Classical Variation · Moscow Variation

</details>

<details>
<summary><b>Sicilian Defence: Sveshnikov</b> · 4 lines</summary>
<br>

Rossolimo Variation · Main Line · Exchange on f6 Line · Early Knight d5 Line

</details>

<details>
<summary><b>Sicilian Defence: Taimanov / Kan</b> · 7 lines</summary>
<br>

Taimanov: English Attack · Taimanov: Classical Variation · Kan: Main Line · Taimanov: Fianchetto Variation · Kan: Classical Variation · Taimanov: Hedgehog Line · Kan: Maróczy Bind

</details>

<details>
<summary><b>Sicilian Defence: Hyper-Accelerated Dragon</b> · 4 lines</summary>
<br>

Alapin Variation · Queen Recapture Line · Maróczy Bind · Modern Variation

</details>

<details>
<summary><b>Sicilian Defence: Anti-Sicilians</b> · 4 lines</summary>
<br>

Closed Sicilian · Alapin Variation · Grand Prix Attack · Smith–Morra Gambit

</details>

## 🚀 Run it locally

It's a static site with no build step, but it has to be served over HTTP:

```bash
python -m http.server 8000
```

Then open <http://localhost:8000>.

## 🧪 Tests

```bash
npm install
npm test
```

The tests check the move-stepping logic and replay every line of every opening, so an illegal move in the data fails the suite.

## ➕ Adding an opening

1. Create `openings/<id>.json`, using the same format as `openings/caro-kann.json`.
2. Add `{ "id", "name", "side", "eco" }` to `openings/index.json`.
3. Run `npm test`, then commit and push.

## 🧱 Built with

[chessground](https://github.com/lichess-org/chessground) for the board and [chess.js](https://github.com/jhlywa/chess.js) for the rules, in plain HTML, CSS and JavaScript.
