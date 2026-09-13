# Architecture

Domain logic lives in `js/model.js` and is covered by `tests/test_model.mjs`.
UI state machine in `js/app.js` owns screens, progress counters, scaffold mode, and localStorage persistence.
The ten-frame is always ten distinct slots; fixed seeds in Make Ten cannot be removed.
No network calls at runtime except optional browser speech synthesis voices.
