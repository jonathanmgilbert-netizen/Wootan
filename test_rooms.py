import tempfile
import unittest
from pathlib import Path
from backend import Rooms, GameError
class TestRooms(unittest.TestCase):
    def test_multiplayer(self):
        with tempfile.TemporaryDirectory() as tmp:
            rooms = Rooms(Path(tmp) / "game.sqlite")
            a = rooms.request("create", {"name":"Jon", "bots":1}, "")
            code, tok = a["code"], a["token"]
            b = rooms.request("join", {"name":"Friend","code":code}, "")
            self.assertEqual(len(b["state"]["p"]),3)
            self.assertEqual(b["state"]["you"],2)
            self.assertIsNone(b["state"]["p"][0]["hand"])
            g = rooms.request("action", {"code":code,"act":"start"}, tok)["state"]
            self.assertEqual(g["phase"],"setup")
            g = rooms.request("action", {"code":code,"act":"outpost","i":g["legal"]["outpost"][0]}, tok)["state"]
            g = rooms.request("action", {"code":code,"act":"trail","i":g["legal"]["trail"][0]}, tok)["state"]
            self.assertEqual(g["turn"],2)
            g2 = rooms.request("state", {"code":code}, b["token"])["state"]
            self.assertEqual(g2["turn"],2)
            self.assertEqual(g2["v"],g["v"])
            with self.assertRaises(GameError):
                rooms.request("state", {"code":code}, "invalid")
            self.assertEqual(Rooms(Path(tmp)/"game.sqlite").request("state",{"code":code},tok)["state"]["turn"],2)
    def test_solo_setup_and_turns(self):
        with tempfile.TemporaryDirectory() as tmp:
            rooms = Rooms(Path(tmp) / "game.sqlite")
            a = rooms.request("create", {"name":"Jon","bots":3}, "")
            code, tok = a["code"],a["token"]
            def act(act, **kw):
                return rooms.request("action", {"code":code,"act":act,**kw},tok)["state"]
            g=act("start")
            for _ in range(2):
                g=act("outpost", i=g["legal"]["outpost"][0])
                g=act("trail", i=g["legal"]["trail"][0])
            self.assertEqual(g["phase"],"play")
            for _ in range(6):
                if g["phase"]!="play": break
                g=act("roll")
                if g.get("stormPending"): g=act("storm", i=next(i for i in range(len(g["tiles"])) if i!=g["storm"]))
                g=act("end")
            self.assertGreaterEqual(g["round"],2)
if __name__ == "__main__": unittest.main()
