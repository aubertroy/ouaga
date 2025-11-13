# GeoServer WFS Queries for Collets Drilling Data

This document provides examples of how to query the PostGIS "collets" drilling/geological survey table using GeoServer WFS service.

## Base Configuration
- **GeoServer URL**: `http://localhost:8080/geoserver` (or via nginx proxy: `/geoserver`)
- **Workspace**: `ouaga`
- **Layer**: `collets`
- **Output Format**: `application/json` (GeoJSON)
- **Geometry Column**: `wkb_geometry`

## Actual Table Structure
Your `collets` table contains drilling/geological survey data with these fields:
- `ogc_fid` - Primary key
- `wkb_geometry` - Spatial geometry (drill hole locations)
- `dataset` - Dataset identifier
- `hole_id` - Drill hole identifier
- `holetype` - Type of drilling
- `max_depth` - Maximum depth drilled
- `utm_east`, `utm_north`, `utm_rl` - UTM coordinates
- `xysurvmethod` - XY survey method
- `depth_cored` - Depth cored
- `validation_geologist` - Validating geologist
- `precollar_depth` - Pre-collar depth
- `prospect` - Prospect/project name
- `date_started`, `date_completed` - Drilling dates
- `drillcompany` - Drilling company
- `coortxt` - Coordinate text
- `polygone` - Polygon reference

## Basic WFS Requests

### 1. Get All Collets (SELECT * FROM collets)
```
/geoserver/wfs?service=WFS&version=2.0.0&request=GetFeature&typeName=ouaga:collets&outputFormat=application/json
```

### 2. Get Layer Capabilities
```
/geoserver/wfs?service=WFS&version=2.0.0&request=GetCapabilities
```

### 3. Describe Feature Type (Table Schema)
```
/geoserver/wfs?service=WFS&version=2.0.0&request=DescribeFeatureType&typeName=ouaga:collets
```

## Filtered Queries (Using CQL_FILTER)

### 4. Get Drill Holes by Hole Type
```
/geoserver/wfs?service=WFS&version=2.0.0&request=GetFeature&typeName=ouaga:collets&outputFormat=application/json&CQL_FILTER=holetype='RC'
```

### 5. Get Drill Holes from Specific Prospect
```
/geoserver/wfs?service=WFS&version=2.0.0&request=GetFeature&typeName=ouaga:collets&outputFormat=application/json&CQL_FILTER=prospect='YourProspectName'
```

### 6. Get Deep Drill Holes (>100m depth)
```
/geoserver/wfs?service=WFS&version=2.0.0&request=GetFeature&typeName=ouaga:collets&outputFormat=application/json&CQL_FILTER=max_depth>100
```

### 7. Get Recent Drilling (Last 6 Months)
```
/geoserver/wfs?service=WFS&version=2.0.0&request=GetFeature&typeName=ouaga:collets&outputFormat=application/json&CQL_FILTER=date_completed>='2024-03-27'
```

### 8. Get Holes with Core Samples
```
/geoserver/wfs?service=WFS&version=2.0.0&request=GetFeature&typeName=ouaga:collets&outputFormat=application/json&CQL_FILTER=depth_cored>0
```

### 9. Get Holes by Drilling Company
```
/geoserver/wfs?service=WFS&version=2.0.0&request=GetFeature&typeName=ouaga:collets&outputFormat=application/json&CQL_FILTER=drillcompany='CompanyName'
```

### 10. Combine Multiple Conditions (Deep RC Holes)
```
/geoserver/wfs?service=WFS&version=2.0.0&request=GetFeature&typeName=ouaga:collets&outputFormat=application/json&CQL_FILTER=holetype='RC' AND max_depth>50
```

### 11. Search by Hole ID Pattern
```
/geoserver/wfs?service=WFS&version=2.0.0&request=GetFeature&typeName=ouaga:collets&outputFormat=application/json&CQL_FILTER=hole_id ILIKE 'DDH%'
```

## Spatial Queries

### 12. Drill Holes Within Bounding Box (Survey Area)
```
/geoserver/wfs?service=WFS&version=2.0.0&request=GetFeature&typeName=ouaga:collets&outputFormat=application/json&CQL_FILTER=BBOX(wkb_geometry,-1.55,12.35,-1.50,12.40)
```

### 13. Drill Holes Within Distance (1km from center point)
```
/geoserver/wfs?service=WFS&version=2.0.0&request=GetFeature&typeName=ouaga:collets&outputFormat=application/json&CQL_FILTER=DWITHIN(wkb_geometry,POINT(-1.5208 12.3714),0.01,degrees)
```

### 14. Drill Holes Near Specific Location (500m radius)
```
/geoserver/wfs?service=WFS&version=2.0.0&request=GetFeature&typeName=ouaga:collets&outputFormat=application/json&CQL_FILTER=DWITHIN(wkb_geometry,POINT(-1.5208 12.3714),500,meters)
```

## Advanced Queries

### 15. Limit Number of Results
```
/geoserver/wfs?service=WFS&version=2.0.0&request=GetFeature&typeName=ouaga:collets&outputFormat=application/json&maxFeatures=10
```

### 16. Sort Results by Completion Date
```
/geoserver/wfs?service=WFS&version=2.0.0&request=GetFeature&typeName=ouaga:collets&outputFormat=application/json&sortBy=date_completed+D
```

### 17. Get Specific Properties Only
```
/geoserver/wfs?service=WFS&version=2.0.0&request=GetFeature&typeName=ouaga:collets&outputFormat=application/json&propertyName=hole_id,holetype,max_depth,wkb_geometry
```

### 18. Complex Query (Deep RC Holes in Specific Prospect, Last 3 Months)
```
/geoserver/wfs?service=WFS&version=2.0.0&request=GetFeature&typeName=ouaga:collets&outputFormat=application/json&CQL_FILTER=holetype='RC' AND max_depth>75 AND prospect='YourProspect' AND date_completed>='2024-06-27'
```

### 19. Drilling Progress Query (Started but Not Completed)
```
/geoserver/wfs?service=WFS&version=2.0.0&request=GetFeature&typeName=ouaga:collets&outputFormat=application/json&CQL_FILTER=date_started IS NOT NULL AND date_completed IS NULL
```

### 20. Quality Control Query (Missing Validation)
```
/geoserver/wfs?service=WFS&version=2.0.0&request=GetFeature&typeName=ouaga:collets&outputFormat=application/json&CQL_FILTER=validation_geologist IS NULL AND date_completed IS NOT NULL
```

## JavaScript Examples for Web Application

### Fetch All Drill Holes
```javascript
async function fetchAllCollets() {
    const url = '/geoserver/wfs?service=WFS&version=2.0.0&request=GetFeature&typeName=ouaga:collets&outputFormat=application/json';
    const response = await fetch(url);
    const geoJson = await response.json();
    return geoJson;
}
```

### Fetch with CQL Filter for Drilling Data
```javascript
async function fetchColletsWithFilter(cqlFilter) {
    const params = new URLSearchParams({
        service: 'WFS',
        version: '2.0.0',
        request: 'GetFeature',
        typeName: 'ouaga:collets',
        outputFormat: 'application/json',
        CQL_FILTER: cqlFilter
    });
    
    const url = `/geoserver/wfs?${params.toString()}`;
    const response = await fetch(url);
    const geoJson = await response.json();
    return geoJson;
}

// Usage examples for drilling data:
// fetchColletsWithFilter("holetype='RC'");
// fetchColletsWithFilter("max_depth>100");
// fetchColletsWithFilter("prospect='YourProspectName'");
// fetchColletsWithFilter("BBOX(wkb_geometry,-1.55,12.35,-1.50,12.40)");
```

### Fetch Drill Holes by Prospect
```javascript
async function fetchByProspect(prospectName) {
    const cqlFilter = `prospect='${prospectName}'`;
    return await fetchColletsWithFilter(cqlFilter);
}

// Usage: fetchByProspect('MainProspect');
```

### Fetch Deep Holes
```javascript
async function fetchDeepHoles(minDepth = 100) {
    const cqlFilter = `max_depth>${minDepth}`;
    return await fetchColletsWithFilter(cqlFilter);
}

// Usage: fetchDeepHoles(150); // Get holes deeper than 150m
```

### Fetch Recent Drilling
```javascript
async function fetchRecentDrilling(daysAgo = 90) {
    const date = new Date();
    date.setDate(date.getDate() - daysAgo);
    const dateString = date.toISOString().split('T')[0];
    const cqlFilter = `date_completed>='${dateString}' OR date_started>='${dateString}'`;
    return await fetchColletsWithFilter(cqlFilter);
}

// Usage: fetchRecentDrilling(30); // Get drilling from last 30 days
```

## Common CQL Filter Operators for Drilling Data

| Operator | Description | Example |
|----------|-------------|---------|
| `=` | Equal | `holetype='RC'` |
| `<>` or `!=` | Not equal | `holetype<>'DD'` |
| `>` | Greater than | `max_depth>100` |
| `>=` | Greater or equal | `max_depth>=50` |
| `<` | Less than | `date_completed<'2024-01-01'` |
| `<=` | Less or equal | `depth_cored<=max_depth` |
| `LIKE` | Pattern match | `hole_id LIKE 'DDH%'` |
| `ILIKE` | Case insensitive pattern | `prospect ILIKE '%gold%'` |
| `IN` | Value in list | `holetype IN ('RC','DD')` |
| `IS NULL` | Null check | `validation_geologist IS NULL` |
| `IS NOT NULL` | Not null check | `date_completed IS NOT NULL` |
| `AND` | Logical AND | `holetype='RC' AND max_depth>100` |
| `OR` | Logical OR | `holetype='RC' OR holetype='DD'` |
| `NOT` | Logical NOT | `NOT validation_geologist IS NULL` |
| `BBOX` | Bounding box | `BBOX(wkb_geometry,-1.55,12.35,-1.50,12.40)` |
| `DWITHIN` | Distance within | `DWITHIN(wkb_geometry,POINT(-1.52 12.37),1000,meters)` |

### Drilling-Specific Query Examples:
- **By hole type**: `holetype='RC'` or `holetype IN ('RC','DD','RAB')`
- **Deep holes**: `max_depth>100`
- **With core samples**: `depth_cored>0`
- **By prospect**: `prospect='MainProspect'`
- **Recent drilling**: `date_completed>='2024-06-01'`
- **Incomplete holes**: `date_started IS NOT NULL AND date_completed IS NULL`
- **Quality control**: `validation_geologist IS NULL AND date_completed IS NOT NULL`

## Response Format Examples

### GeoJSON Response Structure for Drilling Data
```json
{
  "type": "FeatureCollection",
  "features": [
    {
      "type": "Feature",
      "id": "collets.1",
      "geometry": {
        "type": "Point",
        "coordinates": [-1.5208, 12.3714]
      },
      "properties": {
        "ogc_fid": 1,
        "dataset": "drilling_2024",
        "hole_id": "DDH001",
        "holetype": "RC",
        "max_depth": 150.5,
        "utm_east": 123456.78,
        "utm_north": 1365432.10,
        "utm_rl": 285.3,
        "xysurvmethod": "GPS",
        "depth_cored": 120.0,
        "validation_geologist": "J. Smith",
        "precollar_depth": 5.0,
        "prospect": "Gold_Prospect_A",
        "date_started": "2024-08-15",
        "date_completed": "2024-08-18",
        "drillcompany": "Drilling Corp Ltd",
        "coortxt": "UTM Zone 30N",
        "polygone": "POLY_001"
      }
    }
  ],
  "totalFeatures": "unknown",
  "numberMatched": "unknown", 
  "numberReturned": 1,
  "timeStamp": "2024-09-27T14:30:00.000Z"
}
```

## Error Handling

### Common Error Responses
```json
{
  "version": "2.0.0",
  "exceptions": [
    {
      "code": "InvalidParameterValue",
      "text": "Could not parse CQL filter: Invalid filter expression"
    }
  ]
}
```

### JavaScript Error Handling
```javascript
async function safeGeoServerRequest(url) {
    try {
        const response = await fetch(url);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        
        // Check for GeoServer exceptions
        if (data.exceptions && data.exceptions.length > 0) {
            throw new Error(`GeoServer error: ${data.exceptions[0].text}`);
        }
        
        return data;
    } catch (error) {
        console.error('GeoServer request failed:', error);
        throw error;
    }
}
```

## Performance Tips

1. **Use BBOX filters** for spatial queries instead of complex geometry operations
2. **Limit maxFeatures** to avoid loading too much data at once
3. **Select only needed properties** using propertyName parameter (e.g., `propertyName=hole_id,holetype,max_depth,wkb_geometry`)
4. **Use spatial indexes** on your PostGIS table (check with `\d collets` in psql)
5. **Cache results** in your web application when possible
6. **Use appropriate CRS** (coordinate reference system) for your region
7. **Index frequently queried columns** like `holetype`, `prospect`, `date_completed`
8. **Use date ranges** instead of open-ended date queries
9. **Combine filters efficiently** - put most selective filters first
10. **Consider pagination** for large datasets using maxFeatures and startIndex