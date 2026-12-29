# Wootan — Streamlit Edition v1

An original online island strategy game for three or four explorers, including any mix of human and computer opponents.

## Deploy on Streamlit Community Cloud

1. Unzip the downloaded archive. Create a new GitHub repository called **Wootan** (e.g. a public repository so friends can access the deployed app).
2. Upload the **contents** of the extracted folder into the repository root. Keep the component/ folder intact. Include app.py, backend.py, engine.cjs, game.js, requirements.txt, and packages.txt.
3. Sign in to [Streamlit Community Cloud](https://share.streamlit.io/). Select **Create app** and choose an existing app repository.
4. Choose your Wootan repository, branch main, and entrypoint app.py. Choose an available app URL if desired.
5. Deploy. Streamlit installs Python dependencies from requirements.txt and Node.js from packages.txt. Once the app is running, send the URL to friends.

To play: enter your name and choose 0–3 computer opponents. Create a game, copy your room code or invite link, and have friends join from their own devices. The host starts with three or four players.

## Local development

Install Python 3.12+ and Node.js 18+ (Node.js 20 or newer recommended). Run:

```sh
pip install -r requirements.txt
streamlit run app.py
```

The backend tests use Python's standard library and Node.js:
```sh
python test_rooms.py
```

No service keys or external database setup are required. The SQLite database is on the server and all sessions share rooms. It persists across ordinary reruns, but may be reset by Streamlit Community Cloud restarts, rebuilds or redeploys. Keep this in mind for unfinished games. Browser seat credentials are stored locally where browser privacy settings allow.

The first version uses lightweight AI opponents and a custom Streamlit component for the original aerial terrain game board. Automated tests cover shared room creation/joining, setup, seat privacy, synchronization, persistence and solo turns. Hosted browser verification is still required.
