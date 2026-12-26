# Local preview server. Some Windows machines make `python -m http.server` send
# .js files as plain text, which browsers refuse to run, so set the type here.
from http.server import SimpleHTTPRequestHandler, test

SimpleHTTPRequestHandler.extensions_map['.js'] = 'text/javascript'
print('Open http://localhost:8000', flush=True)
# 0.0.0.0 also lets 127.0.0.1 and a phone on the same Wi-Fi connect.
test(SimpleHTTPRequestHandler, port=8000, bind='0.0.0.0')
