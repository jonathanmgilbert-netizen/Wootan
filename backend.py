"""Persistent room storage; the tested Wootan game engine remains authoritative."""
import json
import re
import sqlite3
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent

class GameError(Exception):
    pass

def engine(op, data=None, state=None, token=""):
    args = {"op": op, "data": data or {}, "state": state, "token": token}
    try:
        result = subprocess.run(
            ["node", str(ROOT / "engine.cjs")], input=json.dumps(args),
            capture_output=True, text=True, timeout=12, check=True,
        )
        out = json.loads(result.stdout)
    except FileNotFoundError as exc:
        raise GameError("Node.js is not installed. Install via packages.txt or locally.") from exc
    except (subprocess.SubprocessError, ValueError) as exc:
        raise GameError("Game engine unavailable. Please retry.") from exc
    if "error" in out:
        raise GameError(out["error"])
    return out

class Rooms:
    def __init__(self, path):
        self.path = str(path)
        with self.connect() as db:
            db.execute("PRAGMA journal_mode=WAL")
            db.execute("CREATE TABLE IF NOT EXISTS rooms (code TEXT PRIMARY KEY, state TEXT NOT NULL)")
    def connect(self):
        return sqlite3.connect(self.path, timeout=15, isolation_level=None)
    def request(self, op, data, token):
        if not isinstance(data, dict):
            raise GameError("Invalid request.")
        if op == "create":
            for _ in range(5):
                result = engine(op, data)
                code = result["code"]
                with self.connect() as db:
                    try:
                        db.execute("INSERT INTO rooms VALUES (?, ?)", (code, json.dumps(result["state"])))
                        return {"code": code, "token": result["token"], "state": result["view"]}
                    except sqlite3.IntegrityError:
                        continue
            raise GameError("Unable to create room; retry.")
        code = str(data.get("code", "")).strip().upper()
        if not re.fullmatch(r"[A-Z2-9]{6}", code):
            raise GameError("Enter a six-character room code.")
        if op not in {"join", "state", "action"}:
            raise GameError("Unknown request.")
        with self.connect() as db:
            # Only mutations lock the database; concurrent reads use WAL snapshots.
            if op != "state":
                db.execute("BEGIN IMMEDIATE")
            try:
                row = db.execute("SELECT state FROM rooms WHERE code=?", (code,)).fetchone()
                if row is None:
                    raise GameError("Room not found.")
                result = engine(op, data, json.loads(row[0]), token)
                if op != "state":
                    db.execute("UPDATE rooms SET state=? WHERE code=?", (json.dumps(result["state"]), code))
                    db.execute("COMMIT")
                return {"code": code, "token": result["token"], "state": result["view"]}
            except Exception:
                if db.in_transaction:
                    db.execute("ROLLBACK")
                raise
