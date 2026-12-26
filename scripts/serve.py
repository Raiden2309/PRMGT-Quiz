# Local preview server. Some Windows machines make `python -m http.server` send
# .js files as plain text, which browsers refuse to run, so set the type here.
from http.server import SimpleHTTPRequestHandler, test

SimpleHTTPRequestHandler.extensions_map['.js'] = 'text/javascript'
test(SimpleHTTPRequestHandler, port=8000)
