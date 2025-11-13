#!/usr/bin/env python3
"""
Simple HTTP server to serve GeoServer data without CORS issues
"""

from http.server import HTTPServer, BaseHTTPRequestHandler
import urllib.request
import urllib.parse
import json
import sys

class GeoServerProxyHandler(BaseHTTPRequestHandler):
    def do_GET(self):
        if self.path.startswith('/api/collets'):
            self.serve_collets_data()
        else:
            # Serve static files
            self.serve_static_file()
    
    def do_OPTIONS(self):
        # Handle CORS preflight
        self.send_response(200)
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        self.end_headers()
    
    def serve_collets_data(self):
        try:
            # Parse query parameters
            from urllib.parse import urlparse, parse_qs
            parsed_url = urlparse(self.path)
            params = parse_qs(parsed_url.query)
            
            # Extract parameters
            cql_filter = params.get('cql_filter', [None])[0]
            max_features = int(params.get('max_features', ['100'])[0])
            
            # Fetch data from GeoServer
            data = self.fetch_collets_data(cql_filter, max_features)
            
            # Send JSON response with CORS headers
            self.send_response(200)
            self.send_header('Content-Type', 'application/json')
            self.send_header('Access-Control-Allow-Origin', '*')
            self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
            self.end_headers()
            
            json_response = json.dumps(data, indent=2)
            self.wfile.write(json_response.encode('utf-8'))
            
        except Exception as e:
            print(f"Error serving collets data: {e}", file=sys.stderr)
            self.send_response(500)
            self.send_header('Content-Type', 'application/json')
            self.send_header('Access-Control-Allow-Origin', '*')
            self.end_headers()
            error_response = json.dumps({"error": str(e)})
            self.wfile.write(error_response.encode('utf-8'))
    
    def fetch_collets_data(self, cql_filter=None, max_features=100):
        """Fetch collets data from GeoServer WFS"""
        
        # Build WFS request parameters
        params = {
            'service': 'WFS',
            'version': '2.0.0',
            'request': 'GetFeature',
            'typeName': 'ouaga:collets',
            'outputFormat': 'application/json',
            'maxFeatures': str(max_features)
        }
        
        # Add CQL filter if provided
        if cql_filter and cql_filter.strip():
            params['CQL_FILTER'] = cql_filter
        
        # Build URL
        base_url = 'http://localhost:8080/geoserver/wfs'
        query_string = urllib.parse.urlencode(params)
        url = f"{base_url}?{query_string}"
        
        try:
            print(f"Fetching: {url}", file=sys.stderr)
            with urllib.request.urlopen(url) as response:
                data = response.read()
                return json.loads(data.decode('utf-8'))
        except Exception as e:
            print(f"Error fetching data: {e}", file=sys.stderr)
            return {"error": str(e)}
    
    def serve_static_file(self):
        # For now, just return 404 for static files
        self.send_response(404)
        self.end_headers()

if __name__ == '__main__':
    server = HTTPServer(('localhost', 8002), GeoServerProxyHandler)
    print("GeoServer API proxy running on http://localhost:8002")
    print("API endpoints:")
    print("  GET /api/collets?cql_filter=FILTER&max_features=N")
    server.serve_forever()