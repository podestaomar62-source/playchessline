# PlayChessline ♟️

**An interactive chess training platform built to help players turn opening knowledge, tactical awareness, and game analysis into better decisions over the board.**

[Visit the live website](https://playchessline.vercel.app/)

PlayChessline brings opening preparation, tactical puzzles, coaching, practice against the computer and progress tracking into one browser-based experience. Unlike simply playing more games, it encourages deliberate practice: identify a weakness, repeat the relevant position, and learn why a move works.

## What can you do?

| Feature | What you practise | How it helps your chess |
| --- | --- | --- |
| Opening library | Explore 3,865 opening lines, organised by ECO code and variation. | Understand common positions and enter the middlegame with a plan. |
| Opening trainer | Replay lines from memory, repeat them, and study alternative variations. | Build reliable recall and spend less time deciding familiar opening moves. |
| Puzzles | Solve 5,000 tactical positions, with difficulty information and themes. | Develop pattern recognition, calculation, and awareness of threats. |
| Coaching | Play a coaching game with Stockfish-assisted evaluations and move explanations. | Learn from inaccuracies and understand why stronger alternatives work. |
| Bot practice | Play against the computer, choosing the side and difficulty. | Apply what you have studied against a responsive opponent. |
| Progress | Track lines practised, repetitions, puzzles solved and brilliant moves. | Identify what needs more practice and build a consistent routine. |

## Suggested study routine

1. Spend 10 minutes reviewing and recalling opening lines you actually play.
2. Solve tactical puzzles without guessing; calculate your opponent's best reply first.
3. Play a coaching game and review your mistakes.
4. Repeat the opening or tactical theme that caused the most trouble.

Practice consistently rather than chasing a rating prediction. The platform is a training aid, not a guarantee of Elo improvement; difficulty and rating estimates are approximate.

## Run locally

The current published website is included in `dist/` as a self-contained static build. It runs without accounts, API keys or a backend.

```bash
cd dist
python -m http.server 8080
```

Open http://localhost:8080 in a browser. Hosting over HTTP is required for the engine worker and data files; simply opening the HTML file from disk may not work.

## Technical overview

- JavaScript, HTML and CSS, with Chess.js for legal moves and game logic.
- Stockfish.js 17.1 lite single-threaded WebAssembly engine.
- Browser-local storage for preferences and training progress.
- Responsive layout, theme and sound controls, and optional animated page transitions.

The `dist/` directory is the exact current Vercel-served release. The separately retained `src/` directory contains the original editable source baseline and build configuration; later production-only interface refinements are present in the bundled release but have not yet been merged back into this baseline. If you want to experiment with the baseline, use a copy of the project: from `src/` run `npm ci`, then `node build.cjs`. This regenerates `dist/index.html` for that baseline.

## Data and attribution

- [Lichess opening data](https://github.com/lichess-org/chess-openings) and [puzzle database](https://database.lichess.org/#puzzles) — CC0.
- [Stockfish.js 17.1.0](https://www.npmjs.com/package/stockfish/v/17.1.0) — GPLv3. See `dist/GPL.txt`. The bundled JavaScript and WebAssembly files were verified byte-for-byte against this npm release; corresponding source and build scripts: [upstream source at commit 602fd7e](https://github.com/nmrugg/stockfish.js/tree/602fd7e1a571a2be71f242942db90483731f2a1f).
- [Chess.js](https://github.com/jhlywa/chess.js) — BSD-2-Clause; bundled notice retained in the release.
- Classic chess pieces by Cburnett, via Lichess — [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/).
- [Lucide](https://lucide.dev/) icons and [Inter](https://rsms.me/inter/) typeface (their respective licenses apply).

Third-party assets retain their original licenses. No blanket reuse license for the original PlayChessline application code has been selected yet.
