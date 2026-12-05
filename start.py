"""Cross-platform launcher: python start.py  (needs Python 3 only)"""
import http.server,socketserver,webbrowser,os,threading
os.chdir(os.path.dirname(os.path.abspath(__file__)))
PORT=8000
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
socketserver.TCPServer.allow_reuse_address=True
while True:
    try: srv=socketserver.TCPServer(("",PORT),H);break
    except OSError: PORT+=1
print(f"Arabic Quest running at http://localhost:{PORT}  (Ctrl+C to stop)")
threading.Timer(1,lambda:webbrowser.open(f"http://localhost:{PORT}")).start()
try: srv.serve_forever()
except KeyboardInterrupt: pass
