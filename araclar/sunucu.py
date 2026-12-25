# Yerel önizleme: python araclar/sunucu.py -> http://127.0.0.1:8137/
# `python -m http.server` aynı anda gelen isteklerin bir kısmını reddediyor (kuyruğu 5) ve resimler eksik kalıyordu.
import functools, http.server, pathlib
class Sunucu(http.server.ThreadingHTTPServer):
    request_queue_size = 128
kok = pathlib.Path(__file__).resolve().parent.parent
Sunucu(("127.0.0.1", 8137), functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(kok))).serve_forever()
