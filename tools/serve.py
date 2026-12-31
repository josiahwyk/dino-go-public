#!/usr/bin/env python3
"""Serves the game on the home Wi-Fi so it can be tried on an iPad: python3 tools/serve.py [folder] [port]

Browsers are told never to keep a copy of the page. It asks for each script and style by a name that
changes when the file does (style.css?v=...), so a copy a browser kept from before can't get mixed in.
/try fills an EMPTY save at this address with some made-up dinosaurs (never one that has any), then opens the game.
"""
import functools
import http.server
import pathlib
import re
import sys

FOLDER = sys.argv[1] if len(sys.argv) > 1 else str(pathlib.Path(__file__).parent.parent / "game")
PORT = int(sys.argv[2]) if len(sys.argv) > 2 else 8140
TRY = b"""<!doctype html><meta charset="utf-8"><title>Dino Go</title><script>
const K = "dinogo.v1", s = JSON.parse(localStorage.getItem(K) || "{}");
if (!Object.keys(s.owned || {}).length) {
  const ids = ["01_triceratops", "02_stegosaurus", "03_brachiosaurus", "04_ankylosaurus", "09_styracosaurus", "17_psittacosaurus",
    "20_minmi", "22_velociraptor", "25_carnotaurus", "30_microraptor", "37_ichthyosaurus", "39_pteranodon"];
  s.owned = Object.fromEntries(ids.map((id, i) => [id, { xp: [13, 7, 0, 30, 2, 0][i % 6], wins: i, caught: 1, t: i + 1 }]));
  localStorage.setItem(K, JSON.stringify(s));
}
location.replace("/");
</script>"""


def fresh_index():
    folder = pathlib.Path(FOLDER)

    def stamp(m):
        file = folder / m[2]
        return f'{m[1]}{m[2]}?v={file.stat().st_mtime_ns}"' if file.exists() else m[0]

    html = (folder / "index.html").read_text(encoding="utf-8")
    return re.sub(r'((?:src|href)=")([^":?]+\.(?:js|css))"', stamp, html).encode()


class Handler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        # a file asked for by version never changes under that name, so it can be kept (a picture must not be
        # fetched again in the middle of a hit)
        keep = "?v=" in self.path
        self.send_header("Cache-Control", "max-age=31536000, immutable" if keep else "no-store")
        super().end_headers()

    def do_GET(self):
        path = self.path.split("?")[0]
        if path == "/try":
            self.page(TRY)
        elif path in ("/", "/index.html"):
            self.page(fresh_index())
        else:
            super().do_GET()

    def page(self, body):
        self.send_response(200)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)


if __name__ == "__main__":
    import socket

    class Server(http.server.ThreadingHTTPServer):
        address_family = socket.AF_INET6

        def server_bind(self):
            self.socket.setsockopt(socket.IPPROTO_IPV6, socket.IPV6_V6ONLY, 0)
            super().server_bind()

    Server(("::", PORT), functools.partial(Handler, directory=FOLDER)).serve_forever()
