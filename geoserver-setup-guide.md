# GeoServer Configuration for PostGIS "collets" Table

This guide will help you configure GeoServer to serve your PostGIS "collets" table as a WFS (Web Feature Service).

## Prerequisites

1. **GeoServer Installation**: Ensure GeoServer is installed and running (default: http://localhost:8080/geoserver)
2. **PostGIS Database**: Your PostgreSQL database with PostGIS extension and "collets" table
3. **JDBC Driver**: PostgreSQL JDBC driver in GeoServer's lib directory

## Step 1: Create Workspace

1. Go to GeoServer Admin Panel: http://localhost:8080/geoserver/web
2. Login with admin credentials
3. Navigate to **Data** → **Workspaces** → **Add new workspace**
4. Configure:
   - **Name**: `ouaga` (or your preferred workspace name)
   - **Namespace URI**: `http://ouaga.local/ouaga`
   - **Default**: ☑️ (check this box)

## Step 2: Create PostGIS Data Store

1. Navigate to **Data** → **Stores** → **Add new Store**
2. Select **PostGIS** under Vector Data Sources
3. Configure the data store:
   - **Workspace**: Select `ouaga` (the workspace you created)
   - **Data Source Name**: `postgis_collets`
   - **Description**: `PostGIS connection for collets data`
   - **Enabled**: ☑️

### Connection Parameters:
```
Host: localhost
Port: 5432
Database: your_database_name
Schema: public
User: your_db_username
Password: your_db_password
```

### Advanced Parameters:
- **max connections**: 10
- **min connections**: 1
- **fetch size**: 1000
- **Connection timeout**: 20
- **validate connections**: ☑️

## Step 3: Create Layer from collets Table

1. After saving the data store, you'll see available tables
2. Find `collets` table and click **Publish**
3. Configure the layer:

### Basic Info:
- **Name**: `collets`
- **Title**: `Collets Collection Points`
- **Abstract**: `Collection points data from PostGIS`
- **Enabled**: ☑️
- **Advertised**: ☑️

### Coordinate Reference Systems:
- **Native SRS**: `EPSG:4326` (or your table's actual CRS)
- **Declared SRS**: `EPSG:4326`
- **SRS handling**: `Force declared`

### Bounding Boxes:
Click **Compute from data** for Native Bounding Box
Click **Compute from native bounds** for Lat/Lon Bounding Box

### Feature Type Details:
Ensure all required fields are properly mapped and have correct data types.

## Step 4: Configure WFS Service

1. Navigate to **Services** → **WFS**
2. Configure global WFS settings:
   - **Enable WFS**: ☑️
   - **Service Level**: `COMPLETE`
   - **Maximum number of features**: `1000000`
   - **Canonical GML SchemaLocation**: ☑️ (Recommended)

### About GML SchemaLocation Setting:
- **Canonical GML SchemaLocation**: When checked (☑️), GeoServer uses standard OGC URN format for schema locations
- **GML 2.0**: Uses HTTP URLs like `http://www.opengis.net/gml`
- **GML 3.0+**: Uses URN format like `urn:x-ogc:def:crs:EPSG:4326` (recommended)
- **Recommendation**: Keep this **checked** for standards compliance and better interoperability

## Step 5: Test the Configuration

### Direct GeoServer URLs to test:

1. **GetCapabilities** (list all available layers):
   ```
   http://localhost:8080/geoserver/wfs?service=WFS&version=2.0.0&request=GetCapabilities
   ```

2. **DescribeFeatureType** (get schema for collets):
   ```
   http://localhost:8080/geoserver/wfs?service=WFS&version=2.0.0&request=DescribeFeatureType&typeName=ouaga:collets
   ```

3. **GetFeature** (get all collets data):
   ```
   http://localhost:8080/geoserver/wfs?service=WFS&version=2.0.0&request=GetFeature&typeName=ouaga:collets&outputFormat=application/json
   ```

4. **GetFeature with CQL Filter** (filtered data using actual collets fields):
   ```
   http://localhost:8080/geoserver/wfs?service=WFS&version=2.0.0&request=GetFeature&typeName=ouaga:collets&outputFormat=application/json&CQL_FILTER=hole_id='DDH001'
   ```

### Additional Test URLs for Your Drilling Data:

5. **Filter by Hole Type**:
   ```
   http://localhost:8080/geoserver/wfs?service=WFS&version=2.0.0&request=GetFeature&typeName=ouaga:collets&outputFormat=application/json&CQL_FILTER=holetype='RC'&maxFeatures=50
   ```

6. **Filter by Prospect** (URL encoded properly):
   ```
   http://localhost:8080/geoserver/wfs?service=WFS&version=2.0.0&request=GetFeature&typeName=ouaga:collets&outputFormat=application/json&CQL_FILTER=prospect='Banora'&maxFeatures=50
   ```

7. **Filter by Maximum Depth** (with maxFeatures to prevent timeout):
   ```
   http://localhost:8080/geoserver/wfs?service=WFS&version=2.0.0&request=GetFeature&typeName=ouaga:collets&outputFormat=application/json&CQL_FILTER=max_depth>100&maxFeatures=50
   ```

### URL Encoding Notes:
- **Single quotes in URLs**: Use `%27` for `'`
- **Spaces**: Use `%20` or `+`
- **Special characters**: Always URL encode them
- **Example**: `prospect='Main Prospect'` becomes `prospect=%27Main%20Prospect%27`

## Database Requirements

Your PostGIS `collets` table should have:

### Minimum Required Structure:
```sql
CREATE TABLE collets (
    id SERIAL PRIMARY KEY,
    geom GEOMETRY(POINT, 4326) NOT NULL,
    name VARCHAR(255),
    type VARCHAR(100),
    status VARCHAR(50),
    description TEXT,
    created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create spatial index
CREATE INDEX idx_collets_geom ON collets USING GIST (geom);
```

### Sample Data:
```sql
INSERT INTO collets (geom, name, type, status, description) VALUES
(ST_SetSRID(ST_MakePoint(-1.5208, 12.3714), 4326), 'Collet Point 1', 'water', 'active', 'Water collection point in Ouagadougou'),
(ST_SetSRID(ST_MakePoint(-1.5308, 12.3814), 4326), 'Collet Point 2', 'waste', 'inactive', 'Waste collection point'),
(ST_SetSRID(ST_MakePoint(-1.5108, 12.3614), 4326), 'Collet Point 3', 'data', 'active', 'Data collection point');
```

## Web Application Configuration

Update your web application configuration in the controls panel:
- **GeoServer Base URL**: `/geoserver` (proxied through nginx)
- **Workspace**: `ouaga`
- **Layer Name**: `collets`

## Troubleshooting

### Common Issues:

1. **CORS Errors**: Make sure nginx proxy is configured correctly

2. **Authentication Errors**: Ensure GeoServer security allows anonymous access for WFS

3. **No data returned**: Check that the layer is published and the table has data

4. **Geometry errors**: Ensure your geometry column is named `geom` or update the layer configuration

5. **"Illegal property name" Error** (e.g., "Illegal property name: status for feature type ouaga:collets"):
   
   This error means the column doesn't exist in your table or GeoServer layer configuration. To fix:
   
   **Step A: Check your table schema**
   ```sql
   -- Run this in PostgreSQL to see actual columns
   SELECT column_name, data_type 
   FROM information_schema.columns 
   WHERE table_name = 'collets' AND table_schema = 'public'
   ORDER BY ordinal_position;
   ```
   
   **Step B: If columns are missing, add them:**
   ```sql
   -- Add missing columns (adjust as needed)
   ALTER TABLE collets ADD COLUMN IF NOT EXISTS status VARCHAR(50) DEFAULT 'active';
   ALTER TABLE collets ADD COLUMN IF NOT EXISTS type VARCHAR(100);
   ALTER TABLE collets ADD COLUMN IF NOT EXISTS description TEXT;
   -- Add other missing columns as needed
   ```
   
   **Step C: Refresh GeoServer layer**
   - Go to GeoServer Admin → Data → Layers
   - Find your collets layer and click "Edit"
   - Go to "Feature Type Details" tab
   - Click "Reload feature type" to refresh the schema
   - Save the layer
   
   **Step D: Alternative - Use existing column names**
   - Check what columns actually exist in your table
   - Update your CQL filters to use the actual column names
   - For example, if you have `state` instead of `status`, use `state='active'`

6. **Layer not found**: Ensure workspace and layer names match exactly (case-sensitive)

7. **GML Schema Issues**: If you get schema validation errors:
   - **For modern clients**: Keep "Canonical GML SchemaLocation" checked (uses URN format)
   - **For legacy clients**: Uncheck if they require HTTP URL format for GML 2.0
   - **Mixed environments**: Test with both settings to ensure compatibility

8. **URL Encoding Issues**: Common problems with CQL_FILTER parameters:
   - **Double quotes issue**: `%27%27` should be `%27` (single quote)
   - **Missing encoding**: `prospect='Main Prospect'` should be `prospect=%27Main%20Prospect%27`
   - **Common encodings**: 
     - `'` (single quote) → `%27`
     - ` ` (space) → `%20` or `+`
     - `=` → `%3D`
     - `&` → `%26`
   - **Test without encoding first**: Try the query in GeoServer's preview page before using in URLs

9. **CQL Syntax Errors**: "Could not parse CQL filter" errors:
   - **Missing quotes**: `holetype='RC` should be `holetype='RC'` (missing closing quote)
   - **Unmatched quotes**: Ensure all quotes are properly opened and closed
   - **Reserved keywords**: Some field names may need escaping
   - **Test in GeoServer admin**: Use the layer preview page to test CQL filters
   - **Common fixes**:
     - `holetype='RC'` not `holetype='RC`
     - `prospect='Main'` not `prospect=Main`
     - `max_depth>100` not `max_depth=>100`

10. **Large Response Issues**: "Start tag expected, '<' not found" errors:
    - **Problem**: Your query returns too many features and the response gets truncated
    - **Solution**: Always use `maxFeatures` parameter to limit results:
      ```
      &maxFeatures=50  # Good for testing
      &maxFeatures=100 # Good for small areas
      &maxFeatures=500 # Maximum recommended
      ```
    - **Example**: Instead of:
      ```
      CQL_FILTER=max_depth>100
      ```
      Use:
      ```
      CQL_FILTER=max_depth>100&maxFeatures=50
      ```
    - **Why it happens**: GeoServer may run out of memory or hit size limits with large datasets
    - **Browser timeout**: Large responses can cause browser timeouts, making incomplete JSON look like XML parsing errors

11. **maxFeatures Parameter Not Working**:
    - **Problem**: GeoServer ignores `maxFeatures` parameter and returns all features
    - **Diagnosis**: Test with small limit:
      ```bash
      # Should return only 5 features but might return hundreds
      curl "http://localhost:8080/geoserver/wfs?service=WFS&version=2.0.0&request=GetFeature&typeName=ouaga:collets&outputFormat=application/json&CQL_FILTER=max_depth%3E100&maxFeatures=5" | grep -o '"id":"collets\.[0-9]*"' | wc -l
      ```
    - **Root Cause**: GeoServer WFS service has maxFeatures enforcement disabled
    - **Solution**: 
      1. Open GeoServer Admin: `http://localhost:8080/geoserver`
      2. Go to **Services** → **WFS**
      3. Check **"Maximum number of features"** setting
      4. Set reasonable default (e.g., 1000) and ensure it's enforced
      5. Save and restart GeoServer
    - **Workaround**: Use more restrictive filters instead:
      ```
      CQL_FILTER=max_depth>150 AND max_depth<200
      ```

12. **Response Size Best Practices**:
    - **For exploration**: Use `maxFeatures=10-50`
    - **For web apps**: Use `maxFeatures=100-500` with pagination
    - **For large extracts**: Use multiple smaller queries with spatial or attribute filters
    - **Monitor performance**: Large queries can slow down GeoServer for other users

### Quick Diagnostic Commands:

**Check if table exists:**
```bash
psql -d your_database -c "\dt collets"
```

**Check table structure:**
```bash
psql -d your_database -c "\d collets"
```

**Run the troubleshooting script:**
```bash
psql -d your_database -f troubleshoot_collets_schema.sql
```

### Security Configuration:
For production, configure proper security rules in GeoServer:
- Navigate to **Security** → **Data** → **Add new rule**
- Configure access permissions for your workspace and layers

## Performance Optimization

1. **Spatial Indexing**: Ensure all geometry columns have spatial indexes
2. **Connection Pooling**: Configure appropriate connection pool settings
3. **Caching**: Enable tile caching for better performance
4. **Limit Features**: Set reasonable maxFeatures limits in WFS requests

## Next Steps

1. Test the configuration using the provided URLs
2. Use the web application to query your collets data
3. Implement additional CQL filters based on your data structure
4. Consider adding WMS layers for visualization
5. Set up proper security and access controls