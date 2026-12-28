"""Preview the site on this computer: python3 tools/preview.py [port]

The live site opens guides.html at /guides. Python's own http.server does not,
so this adds that one rule.
"""
import functools
import http.server
import os
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent


class Pages(http.server.SimpleHTTPRequestHandler):
    def translate_path(self, path):
        full = super().translate_path(path)
        if not os.path.exists(full) and os.path.isfile(full + ".html"):
            return full + ".html"
        return full


if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8000
    print("http://localhost:%d" % port, flush=True)
    http.server.ThreadingHTTPServer(
        ("127.0.0.1", port), functools.partial(Pages, directory=str(ROOT))
    ).serve_forever()
