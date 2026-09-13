# Ten Garden — Make Ten

Interactive number lesson for approximately age 6. Static HTML/CSS/JS. No backend, login, analytics, or payments.

## Activities
1. **Build a quantity** — fill a ten-frame to match 0, 3, 5, 8, 10.
2. **Make ten** — complete number bonds including 0+10, 3+7, 5+5, 7+3, 10+0.
3. **Garden stories** — seven addition/subtraction problems within ten with counters.

## Run locally
```bash
# any static server, e.g.
python3 -m http.server 8080 --directory .
# then open http://127.0.0.1:8080
```

Works in current Chrome, Firefox, Safari, Edge. Optional speech synthesis for read-aloud (browser-native).

## Tests
```bash
node tests/test_model.mjs
```

## Architecture
- `js/model.js` — pure domain helpers (complements, clamp, story arithmetic, slot model).
- `js/app.js` — UI state, localStorage progress, feedback/hints, navigation.
- Progress is in-memory / `localStorage` key `ten-garden-v1` only; Reset lesson clears it.

## Limitations
- Speech synthesis quality varies by device; Sound stays off until the learner enables it.
- Subtraction stories show remaining count on the frame after the learner adjusts; adult co-play helps early readers.
