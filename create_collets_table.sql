-- Example SQL script to create and populate collets table
-- Execute this in your PostgreSQL database with PostGIS extension

-- Create the collets table
CREATE TABLE IF NOT EXISTS collets (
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

-- Create spatial index for better performance
CREATE INDEX IF NOT EXISTS idx_collets_geom ON collets USING GIST (geom);

-- Create additional indexes for common query fields
CREATE INDEX IF NOT EXISTS idx_collets_type ON collets (type);
CREATE INDEX IF NOT EXISTS idx_collets_status ON collets (status);
CREATE INDEX IF NOT EXISTS idx_collets_created_date ON collets (created_date);

-- Insert sample data for Ouagadougou, Burkina Faso
INSERT INTO collets (geom, name, type, status, description, category, contact_person, phone, address) VALUES
-- Central Ouagadougou points
(ST_SetSRID(ST_MakePoint(-1.5208, 12.3714), 4326), 'Point de Collecte Centre', 'water', 'active', 'Point de collecte d''eau au centre-ville', 'infrastructure', 'Jean Ouedraogo', '+226 70 00 00 01', 'Avenue Kwame Nkrumah, Ouagadougou'),
(ST_SetSRID(ST_MakePoint(-1.5308, 12.3814), 4326), 'Station Déchets Gounghin', 'waste', 'active', 'Station de collecte des déchets quartier Gounghin', 'environment', 'Marie Sawadogo', '+226 70 00 00 02', 'Gounghin, Ouagadougou'),
(ST_SetSRID(ST_MakePoint(-1.5108, 12.3614), 4326), 'Centre Data Zogona', 'data', 'active', 'Centre de collecte de données Zogona', 'technology', 'Ibrahim Kone', '+226 70 00 00 03', 'Zogona, Ouagadougou'),

-- North Ouagadougou
(ST_SetSRID(ST_MakePoint(-1.5158, 12.3864), 4326), 'Point Nord Tampouy', 'water', 'active', 'Point de collecte eau quartier Tampouy', 'infrastructure', 'Fatimata Traore', '+226 70 00 00 04', 'Tampouy, Ouagadougou'),
(ST_SetSRID(ST_MakePoint(-1.5058, 12.3914), 4326), 'Collecte Pissy', 'waste', 'maintenance', 'Point de collecte en maintenance', 'environment', 'Paul Zongo', '+226 70 00 00 05', 'Pissy, Ouagadougou'),

-- South Ouagadougou
(ST_SetSRID(ST_MakePoint(-1.5258, 12.3564), 4326), 'Station Sud Kamsaoghin', 'data', 'active', 'Station de collecte données sud', 'technology', 'Aminata Diallo', '+226 70 00 00 06', 'Kamsaoghin, Ouagadougou'),
(ST_SetSRID(ST_MakePoint(-1.5358, 12.3464), 4326), 'Point Eau Samandin', 'water', 'inactive', 'Point temporairement fermé', 'infrastructure', 'Boureima Ouedraogo', '+226 70 00 00 07', 'Samandin, Ouagadougou'),

-- East Ouagadougou
(ST_SetSRID(ST_MakePoint(-1.4908, 12.3764), 4326), 'Centre Est Cissin', 'mixed', 'active', 'Centre multi-collecte Cissin', 'mixed', 'Rasmane Sawadogo', '+226 70 00 00 08', 'Cissin, Ouagadougou'),
(ST_SetSRID(ST_MakePoint(-1.4808, 12.3664), 4326), 'Point Baskuy', 'waste', 'active', 'Collecte déchets Baskuy', 'environment', 'Salimata Kabore', '+226 70 00 00 09', 'Baskuy, Ouagadougou'),

-- West Ouagadougou
(ST_SetSRID(ST_MakePoint(-1.5508, 12.3714), 4326), 'Station Ouest Saaba', 'water', 'active', 'Station eau Saaba', 'infrastructure', 'Moussa Sankara', '+226 70 00 00 10', 'Saaba, Ouagadougou'),
(ST_SetSRID(ST_MakePoint(-1.5608, 12.3814), 4326), 'Point Tanghin', 'data', 'planning', 'Point en cours de planification', 'technology', 'Aicha Compaore', '+226 70 00 00 11', 'Tanghin, Ouagadougou'),

-- Additional rural points around Ouagadougou
(ST_SetSRID(ST_MakePoint(-1.4708, 12.4014), 4326), 'Collecte Rurale Nord', 'agricultural', 'active', 'Point de collecte agricole', 'agriculture', 'Seydou Traore', '+226 70 00 00 12', 'Zone rurale Nord'),
(ST_SetSRID(ST_MakePoint(-1.5708, 12.3314), 4326), 'Station Rurale Sud', 'agricultural', 'active', 'Station collecte produits agricoles', 'agriculture', 'Mariam Nignan', '+226 70 00 00 13', 'Zone rurale Sud'),

-- Health-related collection points
(ST_SetSRID(ST_MakePoint(-1.5208, 12.3914), 4326), 'Collecte Santé CHU-YO', 'health', 'active', 'Point de collecte données santé', 'health', 'Dr. Karim Ouedraogo', '+226 70 00 00 14', 'CHU-Yalgado, Ouagadougou'),
(ST_SetSRID(ST_MakePoint(-1.5408, 12.3614), 4326), 'Centre Santé Secteur 30', 'health', 'active', 'Centre de collecte santé publique', 'health', 'Infirmière Zalissa', '+226 70 00 00 15', 'Secteur 30, Ouagadougou');

-- Update the updated_date trigger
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

-- Add some metadata examples
UPDATE collets SET metadata = jsonb_build_object(
    'region', 'Centre',
    'province', 'Kadiogo',
    'commune', 'Ouagadougou',
    'capacity', CASE 
        WHEN type = 'water' THEN '1000L'
        WHEN type = 'waste' THEN '50kg/day'
        WHEN type = 'data' THEN '1000 records/day'
        ELSE 'variable'
    END,
    'operational_hours', '06:00-18:00',
    'last_maintenance', CURRENT_DATE - INTERVAL '30 days'
) WHERE id IN (1, 2, 3);

-- Create a view for easy querying
CREATE OR REPLACE VIEW collets_with_coordinates AS
SELECT 
    id,
    name,
    type,
    status,
    description,
    category,
    priority,
    contact_person,
    phone,
    email,
    address,
    ST_X(geom) as longitude,
    ST_Y(geom) as latitude,
    created_date,
    updated_date,
    created_by,
    metadata,
    geom
FROM collets;

-- Grant necessary permissions (adjust user as needed)
GRANT SELECT ON collets TO PUBLIC;
GRANT SELECT ON collets_with_coordinates TO PUBLIC;

-- Print summary
SELECT 
    type,
    status,
    COUNT(*) as count
FROM collets 
GROUP BY type, status 
ORDER BY type, status;