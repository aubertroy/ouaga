#!/usr/bin/env python3
"""
Simple GeoServer data fetcher for the web interface.
This script fetches data from GeoServer and serves it via HTTP to avoid CORS issues.
"""

import urllib.request
import urllib.parse
import json
import sys

def fetch_collets2_data(cql_filter=None, max_features=100):
    """Fetch collets2 data from GeoServer WFS"""
    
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
    if cql_filter:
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

if __name__ == '__main__':
    # Get command line arguments
    cql_filter = sys.argv[1] if len(sys.argv) > 1 else None
    max_features = int(sys.argv[2]) if len(sys.argv) > 2 else 100
    
    # Fetch and return data
    data = fetch_collets2_data(cql_filter, max_features)
    print(json.dumps(data, indent=2))