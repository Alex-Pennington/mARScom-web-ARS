import json, socket, sys
def call(port, **req):
    s = socket.create_connection(("127.0.0.1", port), timeout=10)
    s.sendall((json.dumps(req) + "\n").encode())
    buf = b""
    while not buf.endswith(b"\n"):
        d = s.recv(65536)
        if not d: break
        buf += d
    s.close()
    return json.loads(buf)
