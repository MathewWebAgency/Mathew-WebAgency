"""Lokaler Vorschau-Server für die Entwicklung.

    python3 .claude/devserver.py [Adresse] [Port]

Ohne Angaben: alle Netzwerkadressen, Port 4174, also auch vom Handy im
selben WLAN erreichbar. Gegenüber `python3 -m http.server`:

* no-store, damit der Browser nie HTML von heute mit CSS von gestern mischt.
* Genug Platz für viele Verbindungen auf einmal (siehe Server).
* Interne Dateien (.git, .claude, *.md, *.py) antworten mit 404 wie live.
* 404.html als Fehlerseite wie live.
"""

import http.server
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
HOST = sys.argv[1] if len(sys.argv) > 1 else ""
PORT = int(sys.argv[2]) if len(sys.argv) > 2 else 4174
GESPERRT = re.compile(r"(^|/)\.(?!well-known/)|\.(md|py|log|sh|command)$")


class Handler(http.server.SimpleHTTPRequestHandler):
    extensions_map = {
        **http.server.SimpleHTTPRequestHandler.extensions_map,
        ".woff2": "font/woff2",
        ".webp": "image/webp",
        ".webmanifest": "application/manifest+json",
    }

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def end_headers(self):
        self.send_header("Cache-Control", "no-store, must-revalidate")
        super().end_headers()

    def send_head(self):
        pfad = self.path.split("?")[0].split("#")[0].lstrip("/")
        if GESPERRT.search(pfad) or not os.path.exists(self.translate_path(self.path)):
            self.send_response(404)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            datei = open(os.path.join(ROOT, "404.html"), "rb")
            self.send_header("Content-Length", str(os.fstat(datei.fileno()).st_size))
            self.end_headers()
            return datei
        return super().send_head()


class Server(http.server.ThreadingHTTPServer):
    # Standard sind 5 wartende Verbindungen. Ein Seitenaufruf mit 25 Dateien
    # liegt darüber, der Rest wurde abgewiesen und die Seite blieb halb leer.
    request_queue_size = 256
    daemon_threads = True


if __name__ == "__main__":
    server = Server((HOST, PORT), Handler)
    print("Vorschau laeuft auf Port %d" % PORT, flush=True)
    server.serve_forever()
