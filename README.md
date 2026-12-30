# Wootan — Streamlit Edition v2

An original online island strategy game for two to four explorers, including any mix of human and computer opponents.

## Deploy on Streamlit Community Cloud

1. Unzip the downloaded archive. Create a new GitHub repository called **Wootan** (e.g. a public repository so friends can access the deployed app).
2. Upload the **contents** of the extracted folder into the repository root. Keep the component/ folder intact. Include app.py, backend.py, engine.cjs, game.js, requirements.txt, and packages.txt.
3. Sign in to [Streamlit Community Cloud](https://share.streamlit.io/). Select **Create app** and choose an existing app repository.
4. Choose your Wootan repository, branch main, and entrypoint app.py. Choose an available app URL if desired.
5. Deploy. Streamlit installs Python dependencies from requirements.txt and Node.js from packages.txt. Once the app is running, send the URL to friends.

To play: enter your name and choose 0–3 computer opponents. One computer opponent is selected by default for a head-to-head game. Create a game, copy your room code or invite link, and have friends join from their own devices. The host starts with two to four players.

## Local development

Install Python 3.12+ and Node.js 18+ (Node.js 20 or newer recommended). Run:

```sh
pip install -r requirements.txt
streamlit run app.py
```

The backend tests use Python's standard library and Node.js:
```sh
python test_rooms.py
node test_map.cjs
```

## What's new in V2

- Two-, three-, and four-player rooms, including one-on-one vs. AI.
- A larger board with an original compact hexagonal island and randomized supply regions.
- Zoom with +/−, the mouse wheel, or pinch on touchscreens. Drag to pan. Fit resets zoom and pan; Expand board hides the sidebar temporarily.
- Ten shore harbors: five universal 3:1 exchanges; one 2:1 for each of timber, grain, stone, cinder blocks, and cows. Settle either endpoint to access a harbor.
- Illustrated cinder-block and Highland cow supply cards and corresponding board regions. The trading post displays the available exchange ratio.
- V2 uses a new database and seat-storage key. Start a new game instead of attempting to resume a V1 room.

## Updating your existing deployed app

Extract the archive and replace the contents of the existing Wootan GitHub repository with all of the V2 files, including component/wall-cows.jpg. Commit the changes to the deployed branch. Streamlit normally detects the change and reloads the app. No new app URL is necessary. Reboot the app from Streamlit if needed.

No service keys or external database setup are required. The SQLite database is on the server and all sessions share rooms. It persists across ordinary reruns, but may be reset by Streamlit Community Cloud restarts, rebuilds or redeploys. Keep this in mind for unfinished games. Browser seat credentials are stored locally where browser privacy settings allow.

The first version uses lightweight AI opponents and a custom Streamlit component for the original aerial terrain game board. Automated tests cover shared room creation/joining, setup, seat privacy, synchronization, persistence and solo turns. Thirty automated two-player game simulations also checked map layout, all ten ports, and valid exchange rates. Zoom anchoring was mathematically tested. Live hosted browser verification remains required.
