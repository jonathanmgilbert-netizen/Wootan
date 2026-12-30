import os
from pathlib import Path
import streamlit as st
import streamlit.components.v1 as components
from backend import Rooms, GameError
st.set_page_config(page_title="Wootan V3", page_icon="🏝️", layout="wide", initial_sidebar_state="collapsed")
st.markdown("""<style>
.stApp,.stMainBlockContainer{background:#10232e!important}
.stMainBlockContainer{padding:0!important;max-width:100%!important}
[data-testid="stHeader"],[data-testid="stToolbar"],#MainMenu,footer{display:none}
[data-testid="stElementContainer"]{margin:0!important}
iframe{display:block;border:0;width:100%}
</style>""",unsafe_allow_html=True)

root = Path(__file__).resolve().parent
@st.cache_resource
def get_rooms():
    return Rooms(os.environ.get("WOOTAN_DB", str(root / "wootan-v2.sqlite")))

game = components.declare_component("wootan_board", path=str(root / "component"))
if "response" not in st.session_state:
    st.session_state.response = None
if "last_request" not in st.session_state:
    st.session_state.last_request = None

request = game(
    response=st.session_state.response,
    room=st.query_params.get("room", ""),
    key="wootan_game",
    default=None,
)
if isinstance(request, dict) and request.get("id") and request["id"] != st.session_state.last_request:
    rid = request["id"]
    st.session_state.last_request = rid
    try:
        op = request.get("op", "")
        if op == "leave":
            st.query_params.pop("room", None)
            result = {}
        else:
            result = get_rooms().request(op, request.get("data", {}), request.get("token", ""))
            if op in {"create", "join"}:
                st.query_params["room"] = result["code"]
        st.session_state.response = {"id": rid, "result": result}
    except GameError as exc:
        st.session_state.response = {"id": rid, "error": str(exc)}
    except Exception:
        st.session_state.response = {"id": rid, "error": "Game server unavailable. Try again."}
    st.rerun()
