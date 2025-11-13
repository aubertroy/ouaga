-- Troubleshooting script for collets table schema issues
-- Run this in your PostgreSQL database to diagnose and fix the problem

-- Step 1: Check if collets table exists
SELECT 
    schemaname,
    tablename,
    tableowner
FROM pg_tables 
WHERE tablename = 'collets';

-- Step 2: Check the actual column structure of collets table
SELECT 
    column_name,
    data_type,
    is_nullable,
    column_default,
    character_maximum_length
FROM information_schema.columns 
WHERE table_name = 'collets' 
    AND table_schema = 'public'
ORDER BY ordinal_position;

-- Step 3: Check if geometry column exists and its properties
SELECT 
    f_table_schema,
    f_table_name,
    f_geometry_column,
    coord_dimension,
    srid,
    type
FROM geometry_columns 
WHERE f_table_name = 'collets';

-- Step 4: Check current data in the table (if it exists)
-- Comment out this section if the table doesn't exist yet
/*
SELECT 
    COUNT(*) as total_rows,
    COUNT(DISTINCT CASE WHEN column_exists('collets', 'status') THEN status END) as distinct_status_values,
    MIN(created_at) as oldest_record,
    MAX(created_at) as newest_record
FROM collets;
*/

-- Step 5: Show sample data to understand current structure
-- Comment out if table doesn't exist or has no data
/*
SELECT * FROM collets LIMIT 3;
*/

-- Function to check if column exists (helper function)
CREATE OR REPLACE FUNCTION column_exists(table_name TEXT, column_name TEXT)
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 
        FROM information_schema.columns 
        WHERE table_schema = 'public' 
            AND table_name = $1 
            AND column_name = $2
    );
END;
$$ LANGUAGE plpgsql;

-- Step 6: Check which columns are missing from our expected schema
WITH expected_columns AS (
    SELECT unnest(ARRAY[
        'id', 'geom', 'name', 'type', 'status', 'description', 
        'category', 'priority', 'contact_person', 'phone', 'email', 
        'address', 'created_date', 'updated_date', 'created_by', 'metadata'
    ]) as column_name
),
actual_columns AS (
    SELECT column_name
    FROM information_schema.columns 
    WHERE table_name = 'collets' AND table_schema = 'public'
)
SELECT 
    'Missing columns:' as status,
    string_agg(e.column_name, ', ') as columns
FROM expected_columns e
LEFT JOIN actual_columns a ON e.column_name = a.column_name
WHERE a.column_name IS NULL;

-- Step 7: Alternative - if the table exists but with different column names
-- This will show all actual columns in your collets table
SELECT 
    'Actual columns in collets table:' as info,
    string_agg(column_name, ', ' ORDER BY ordinal_position) as column_list
FROM information_schema.columns 
WHERE table_name = 'collets' AND table_schema = 'public';

-- Step 8: Check indexes on the table
SELECT 
    indexname,
    indexdef
FROM pg_indexes 
WHERE tablename = 'collets' AND schemaname = 'public';

-- Step 9: If the table doesn't exist or needs to be recreated, here's the complete creation script
-- UNCOMMENT THE FOLLOWING SECTION IF YOU NEED TO CREATE THE TABLE

/*
-- Drop table if it exists (BE CAREFUL - THIS WILL DELETE ALL DATA)
-- DROP TABLE IF EXISTS collets CASCADE;

-- Create the collets table with proper schema
CREATE TABLE collets (
    id SERIAL PRIMARY KEY,
    geom GEOMETRY(POINT, 4326) NOT NULL,
    name VARCHAR(255) NOT NULL,
    type VARCHAR(100),
    status VARCHAR(50) DEFAULT 'active',
    description TEXT,
    category VARCHAR(100),
    priority INTEGER DEFAULT 1,
    contact_person VARCHAR(255),
    phone VARCHAR(20),
    email VARCHAR(255),
    address TEXT,
    created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(100),
    metadata JSONB
);

-- Create spatial index
CREATE INDEX idx_collets_geom ON collets USING GIST (geom);

-- Create other useful indexes
CREATE INDEX idx_collets_type ON collets (type);
CREATE INDEX idx_collets_status ON collets (status);
CREATE INDEX idx_collets_created_date ON collets (created_date);

-- Create update trigger
CREATE OR REPLACE FUNCTION update_updated_date_collets()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_date = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_collets_updated_date 
    BEFORE UPDATE ON collets 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_date_collets();

-- Grant permissions
GRANT SELECT ON collets TO PUBLIC;
*/

-- Step 10: If you have an existing table but missing columns, add them:
-- UNCOMMENT NEEDED COLUMNS BELOW:

/*
-- Add missing columns to existing table
ALTER TABLE collets ADD COLUMN IF NOT EXISTS status VARCHAR(50) DEFAULT 'active';
ALTER TABLE collets ADD COLUMN IF NOT EXISTS type VARCHAR(100);
ALTER TABLE collets ADD COLUMN IF NOT EXISTS category VARCHAR(100);
ALTER TABLE collets ADD COLUMN IF NOT EXISTS priority INTEGER DEFAULT 1;
ALTER TABLE collets ADD COLUMN IF NOT EXISTS contact_person VARCHAR(255);
ALTER TABLE collets ADD COLUMN IF NOT EXISTS phone VARCHAR(20);
ALTER TABLE collets ADD COLUMN IF NOT EXISTS email VARCHAR(255);
ALTER TABLE collets ADD COLUMN IF NOT EXISTS address TEXT;
ALTER TABLE collets ADD COLUMN IF NOT EXISTS description TEXT;
ALTER TABLE collets ADD COLUMN IF NOT EXISTS created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE collets ADD COLUMN IF NOT EXISTS updated_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE collets ADD COLUMN IF NOT EXISTS created_by VARCHAR(100);
ALTER TABLE collets ADD COLUMN IF NOT EXISTS metadata JSONB;

-- Create indexes for new columns
CREATE INDEX IF NOT EXISTS idx_collets_type ON collets (type);
CREATE INDEX IF NOT EXISTS idx_collets_status ON collets (status);
CREATE INDEX IF NOT EXISTS idx_collets_created_date ON collets (created_date);
*/