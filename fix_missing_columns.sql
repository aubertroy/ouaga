-- Quick fix script to add missing columns to existing collets table
-- Run this if your collets table exists but is missing the 'status' column (and others)

-- Check current table structure first
\d collets;

-- Add missing columns that are commonly used in the web application
ALTER TABLE collets ADD COLUMN IF NOT EXISTS status VARCHAR(50) DEFAULT 'active';
ALTER TABLE collets ADD COLUMN IF NOT EXISTS type VARCHAR(100) DEFAULT 'data';
ALTER TABLE collets ADD COLUMN IF NOT EXISTS description TEXT;
ALTER TABLE collets ADD COLUMN IF NOT EXISTS category VARCHAR(100);
ALTER TABLE collets ADD COLUMN IF NOT EXISTS priority INTEGER DEFAULT 1;
ALTER TABLE collets ADD COLUMN IF NOT EXISTS contact_person VARCHAR(255);
ALTER TABLE collets ADD COLUMN IF NOT EXISTS phone VARCHAR(20);
ALTER TABLE collets ADD COLUMN IF NOT EXISTS email VARCHAR(255);
ALTER TABLE collets ADD COLUMN IF NOT EXISTS address TEXT;
ALTER TABLE collets ADD COLUMN IF NOT EXISTS created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE collets ADD COLUMN IF NOT EXISTS updated_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE collets ADD COLUMN IF NOT EXISTS created_by VARCHAR(100);

-- Update existing rows with default values if they have NULL in the new columns
UPDATE collets SET 
    status = COALESCE(status, 'active'),
    type = COALESCE(type, 'data'),
    priority = COALESCE(priority, 1),
    created_date = COALESCE(created_date, CURRENT_TIMESTAMP),
    updated_date = COALESCE(updated_date, CURRENT_TIMESTAMP)
WHERE status IS NULL OR type IS NULL OR priority IS NULL 
   OR created_date IS NULL OR updated_date IS NULL;

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_collets_status ON collets (status);
CREATE INDEX IF NOT EXISTS idx_collets_type ON collets (type);
CREATE INDEX IF NOT EXISTS idx_collets_created_date ON collets (created_date);

-- Show the updated table structure
\d collets;

-- Show sample data to verify
SELECT id, name, status, type, description FROM collets LIMIT 3;