# Murder Mystery Investigation — Case File 071

A front-end detective investigation game built with HTML5, CSS3, vanilla JavaScript and browser LocalStorage.

## Run locally

1. Extract the ZIP.
2. Open the `MurderMystery` folder.
3. Start a local static server from that folder, for example:
   - Python: `python -m http.server 8000`
4. Visit `http://localhost:8000`.

A local server is recommended so relative page navigation and browser storage behave consistently.

## Application pages

1. Home
2. Case Briefing
3. Crime Scene Map
4. Room Exploration (Dining Room, Kitchen, Hallway and Study)
5. Evidence Board
6. Suspects
7. Interrogation
8. Puzzles (Safe Code, Torn Letter, Cipher, CCTV Ordering and Fingerprint Matching)
9. Detective Notebook
10. Inventory
11. Final Accusation
12. Verdict

## Architecture

- `js/case-data.js`: centralized fictional case, room, evidence, suspect and puzzle data.
- `js/evidence.js`: shared investigation state, LocalStorage persistence and event subscriptions.
- `js/room-engine.js`: reusable room exploration interactions.
- `js/modules.js`: Evidence, Suspects, Interrogation, Puzzles, Notebook, Inventory, Accusation and Verdict modules.
- `js/map.js`: map status and progress rendering.

LocalStorage key: `case071_investigation_v1`.

## Scope

The application is intentionally front-end only. It has one fictional case and no backend, database, authentication, external API, multiplayer or AI-generated dialogue.
