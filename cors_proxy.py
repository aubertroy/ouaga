#!/usr/bin/env python3
"""
Simple CORS proxy server to work around browser CORS restrictions
when accessing GeoServer from the web interface.
"""

from http.server import HTTPServer, BaseHTTPRequestHandler
import urllib.request
import urllib.parse
import json

class CORSProxyHandler(BaseHTTPRequestHandler):
    def do_GET(self):
        # Parse the path to extract the target URL
        if self.path.startswith('/proxy/geoserver'):
            # Remove '/proxy' prefix and construct GeoServer URL
            geoserver_path = self.path[6:]  # Remove '/proxy'
            target_url = f'http://localhost:8080{geoserver_path}'
            
            try:
                # Make request to GeoServer
                with urllib.request.urlopen(target_url) as response:
                    data = response.read()
                    
                # Send response with CORS headers
                self.send_response(200)
                self.send_header('Content-Type', 'application/json')
                self.send_header('Access-Control-Allow-Origin', '*')
                self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
                self.send_header('Access-Control-Allow-Headers', 'Content-Type')
                self.end_headers()
                
                self.wfile.write(data)
                
            except Exception as e:
                print(f"Error proxying request: {e}")
                self.send_response(500)
                self.send_header('Content-Type', 'text/plain')
                self.send_header('Access-Control-Allow-Origin', '*')
                self.end_headers()
                self.wfile.write(f"Proxy error: {e}".encode())
        else:
            # Not a proxy request - return 404
            self.send_response(404)
            self.end_headers()

    def do_OPTIONS(self):
        # Handle CORS preflight
        self.send_response(200)
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        self.end_headers()

if __name__ == '__main__':
    server = HTTPServer(('localhost', 8001), CORSProxyHandler)
    print("CORS Proxy server running on http://localhost:8001")
    print("Proxying GeoServer requests from /proxy/geoserver/* to http://localhost:8080/geoserver/*")
    server.serve_forever()