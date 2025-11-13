
        // Initialize map without specific center
        // const map = L.map('map');
        
        // Add OpenStreetMap tiles
        // L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        //     attribution: '© OpenStreetMap contributors'
        // }).addTo(map);

        // const map = L.map('map', {
        // center: [11.59, -9.99],
        // zoom: 13,
        // minZoom: 5,
        // maxZoom: 19,
        // zoomControl: true
        // });
        // L.control.scale({ position: 'bottomleft', metric: true, imperial: false }).addTo(map);

        // === Pas de fond cartographique ===
        // Juste un fond blanc plein écran
        // L.rectangle([[-90, -180], [90, 180]], {
        // color: 'white',
        // fillColor: 'white',
        // fillOpacity: 1
        // }).addTo(map);
        

        const map = initBaseMap();
  
         // Met à jour les coordonnées en continu sous le curseur
        map.on('mousemove', function(e) {
            const { lat, lng } = e.latlng;
            document.getElementById('coords').innerHTML = 
                `Lat: ${lat.toFixed(5)}, Lng: ${lng.toFixed(5)}`;
        });
            

        // GeoServer configuration (moved to top to avoid initialization errors)
        const geoServerConfig = {
            // baseUrl: '/api',  // Use local API endpoint
            workspace: 'ouaga',
            layerName: 'collets2',
            outputFormat: 'application/json',
            maxDepth : 1
        };
        
        // Define colors for different collection types
        const typeColors = {
            water: '#3498db',
            waste: '#e74c3c',
            data: '#2ecc71'
        };
        
        // Function to create custom markers
        function createMarker(point) {
            const color = typeColors[point.type] || '#95a5a6';
            const opacity = point.status === 'active' ? 1.0 : 0.6;
            
            return L.circleMarker([point.lat, point.lng], {
                color: '#ffffff',
                fillColor: color,
                fillOpacity: opacity,
                weight: 2,
                radius: 8
            });
        }
        
        // Update sample collection points data for Guinea location
        const collectionPoints = [
            {
                id: 1,
                name: "Point de collecte Léro Centre",
                lat: 10.3967,
                lng: -11.5283,
                type: "water",
                description: "Point de collecte d'eau principal",
                status: "active"
            },
            {
                id: 2,
                name: "Station Léro Nord",
                lat: 10.4100,
                lng: -11.5200,
                type: "waste",
                description: "Collecte des déchets solides",
                status: "active"
            },
            {
                id: 3,
                name: "Centre de données Léro Sud",
                lat: 10.3800,
                lng: -11.5400,
                type: "data",
                description: "Collecte de données environnementales",
                status: "maintenance"
            },
            {
                id: 4,
                name: "Point Léro Est",
                lat: 10.4000,
                lng: -11.5100,
                type: "water",
                description: "Point de collecte d'eau secondaire",
                status: "active"
            },
            {
                id: 5,
                name: "Station Léro Ouest",
                lat: 10.3900,
                lng: -11.5500,
                type: "waste",
                description: "Collecte sélective des déchets",
                status: "inactive"
            }
        ];
        
        // Add markers to map
        let markers = [];
        collectionPoints.forEach(point => {
            const marker = createMarker(point);
            
            // Create popup content
            const popupContent = `
                <div>
                    <h4>${point.name}</h4>
                    <p><strong>Type:</strong> ${point.type}</p>
                    <p><strong>Status:</strong> ${point.status}</p>
                    <p><strong>Description:</strong> ${point.description}</p>
                    <p><strong>Coordinates:</strong> ${point.lat.toFixed(4)}, ${point.lng.toFixed(4)}</p>
                </div>
            `;
            
            marker.bindPopup(popupContent);
            
            // Add click event
            marker.on('click', function() {
                document.getElementById('point-count').innerHTML = `Total Points: ${markers.length}<br><small>Selected: ${point.name}</small>`;
            });
            
            marker.addTo(map);
            markers.push(marker);
        });
        
        // Update total points counter
        document.getElementById('point-count').textContent = `Total Points: ${collectionPoints.length}`;
        
        // Add scale control
        L.control.scale().addTo(map);
        
        // Optional: Add search functionality
        function searchPoints(query) {
            const results = collectionPoints.filter(point => 
                point.name.toLowerCase().includes(query.toLowerCase()) ||
                point.type.toLowerCase().includes(query.toLowerCase())
            );
            
            // Clear existing markers
            markers.forEach(marker => map.removeLayer(marker));
            
            // Add filtered markers
            results.forEach(point => {
                const marker = createMarker(point);
                const popupContent = `
                    <div>
                        <h4>${point.name}</h4>
                        <p><strong>Type:</strong> ${point.type}</p>
                        <p><strong>Status:</strong> ${point.status}</p>
                        <p><strong>Description:</strong> ${point.description}</p>
                    </div>
                `;
                marker.bindPopup(popupContent);
                marker.addTo(map);
            });
        }
        
        // Function to update info panel with status messages
        function updateInfoPanel(message) {
            const pointCountDiv = document.getElementById('point-count');
            if (pointCountDiv) {
                pointCountDiv.innerHTML = `Total Points: ${markers.length}<br><small><strong>Status:</strong> ${message}</small>`;
            }
        }
        
        async function testGeoServerDirect() {
            const base = 'http://localhost:8080/geoserver/wfs';
            const params = new URLSearchParams({
                service: 'WFS',
                version: '2.0.0',
                request: 'GetFeature',
                typeNames: 'ouaga:collets2',
                outputFormat: 'application/json',
                count: '1000',
                srsName: 'EPSG:4326'
            });
            const testUrl = `${base}?${params.toString()}`;

            updateInfoPanel(`
                <b>Testing direct GeoServer WFS...</b><br>
                <small>URL: <a href="${testUrl}" target="_blank">${testUrl}</a></small>
            `);
            console.log('Testing WFS URL:', testUrl);

            let response;
            try {
                response = await fetch(testUrl);
            } catch (e) {
                updateInfoPanel(`❌ Erreur réseau: ${e.message}`);
                return;
            }

            if (!response.ok) {
                updateInfoPanel(`❌ Erreur WFS: ${response.status} ${response.statusText}`);
                return;
            }

            let data;
            try {
                data = await response.json();
            } catch (e) {
                updateInfoPanel(`⚠️ Erreur de décodage JSON: ${e.message}`);
                return;
            }

            console.group('GeoServer WFS Data');
            console.log('Total features reçues:', data.features?.length ?? 0);
            console.log('Structure complète:', data);
            console.groupEnd();

            // Nettoyer les anciens marqueurs
            markers.forEach(m => map.removeLayer(m));
            markers = [];

            let totalFeatures = 0;
            let validFeatures = 0;
            let invalidFeatures = 0;

            if (data.features && data.features.length > 0) {
                totalFeatures = data.features.length;

                // Créer un groupe de clusters
                const clusterGroup = L.markerClusterGroup({
                    spiderfyOnEveryZoom: true,
                    showCoverageOnHover: false,
                    disableClusteringAtZoom: 15,
                    maxClusterRadius: 30
                });

                // Icône personnalisée
                const redDotIcon = L.divIcon({
                    className: 'geoserver-marker',
                    html: '<div class="collet-marker"></div>',
                    iconSize: [8, 8],
                    iconAnchor: [4, 4],
                    popupAnchor: [0, -4]
                });

                data.features.forEach((feature, i) => {
                    const coords = feature.geometry?.coordinates;
                    if (!Array.isArray(coords) || coords.length < 2) {
                        invalidFeatures++;
                        return;
                    }

                    const lon = parseFloat(coords[0]);
                    const lat = parseFloat(coords[1]);
                    if (isNaN(lat) || isNaN(lon)) {
                        invalidFeatures++;
                        return;
                    }
                    validFeatures++;

                    const props = feature.properties || {};
                    const marker = L.marker([lat, lon], { icon: redDotIcon });

                    let popup = `<div class="geoserver-popup">
                        <h4>Collet ID: ${props.id2 || props.id || 'N/A'}</h4>`;
                    for (const k in props) {
                        popup += `<p><strong>${k}:</strong> ${props[k]}</p>`;
                    }
                    popup += '</div>';
                    marker.bindPopup(popup);

                    clusterGroup.addLayer(marker);
                    markers.push(marker);
                });

                map.addLayer(clusterGroup);

                if (markers.length > 0) {
                    const bounds = clusterGroup.getBounds();
                    map.fitBounds(bounds.pad(0.25));
                }
            }

            console.group('Résumé WFS');
            console.log('Total features:', totalFeatures);
            console.log('Valides:', validFeatures);
            console.log('Invalides:', invalidFeatures);
            console.groupEnd();

            updateInfoPanel(`
                ✅ <b>WFS chargé avec clustering</b><br>
                Total: ${totalFeatures} | Valides: ${validFeatures} | Invalides: ${invalidFeatures}<br>
                <small>Les points superposés sont visibles via le spiderfy.</small>
            `);
        }

        function updateConfigFromUI() {
            geoServerConfig.baseUrl = document.getElementById('geoserver-url').value.trim() || '/geoserver';
            geoServerConfig.workspace = document.getElementById('workspace').value.trim() || 'ouaga';
            geoServerConfig.layerName = document.getElementById('layer-name').value.trim() || 'collets2';
        }

        // Function to test what columns are available by querying GeoServer schema
        async function testColumnAvailability() {
            updateConfigFromUI();
            try {
                updateInfoPanel('Fetching available columns from GeoServer...');
                
                // First, get the schema using DescribeFeatureType
                const schemaParams = new URLSearchParams({
                    service: 'WFS',
                    version: '2.0.0',
                    request: 'DescribeFeatureType',
                    typeName: `${geoServerConfig.workspace}:${geoServerConfig.layerName}`,
                    outputFormat: 'application/json',
                    maxDepth: 1000
                });
                console.log ('layerName', geoServerConfig.layerName)
                console.log ('Espace de travail', geoServerConfig.workspace)
                const schemaUrl = `http://localhost:8080/geoserver/wfs?${schemaParams.toString()}`;
                console.log('Schema URL:', schemaUrl);
                
                const schemaResponse = await fetch(schemaUrl);
                
                if (schemaResponse.ok) {
                    const schemaData = await schemaResponse.json();
                    console.log('Schema data:', schemaData);
                    
                    // Extract column information
                    let columns = [];
                    if (schemaData.featureTypes && schemaData.featureTypes[0] && schemaData.featureTypes[0].properties) {
                        columns = schemaData.featureTypes[0].properties.map(prop => ({
                            name: prop.name,
                            type: prop.type,
                            localType: prop.localType
                        }));
                    }
                    
                    // Display column information
                    let columnInfo = `<strong>Available Columns (${columns.length}):</strong><br>`;
                    columns.forEach(col => {
                        columnInfo += `• ${col.name} (${col.localType || col.type})<br>`;
                    });
                    
                    updateInfoPanel(columnInfo);
                    console.log('Available columns:', columns);
                    
                } else {
                    // Fallback: try to get a sample feature to see the structure
                    console.log('Schema request failed, trying sample feature...');
                    
                    const sampleParams = new URLSearchParams({
                        service: 'WFS',
                        version: '2.0.0',
                        request: 'GetFeature',
                        typeName: `${geoServerConfig.workspace}:${geoServerConfig.layerName}`,
                        outputFormat: 'application/json',
                        maxFeatures: '1', 
                        maxDepth: 1
                    });
                    
                    const sampleUrl = `http://localhost:8080/geoserver/wfs?${sampleParams.toString()}`;
                    const sampleResponse = await fetch(sampleUrl);
                    
                    if (sampleResponse.ok) {
                        const sampleData = await sampleResponse.json();
                        
                        if (sampleData.features && sampleData.features[0]) {
                            const properties = Object.keys(sampleData.features[0].properties);
                            let columnInfo = `<strong>Available Columns from sample (${properties.length}):</strong><br>`;
                            properties.forEach(prop => {
                                const value = sampleData.features[0].properties[prop];
                                const type = typeof value;
                                columnInfo += `• ${prop} (${type})<br>`;
                            });
                            
                            updateInfoPanel(columnInfo);
                            console.log('Columns from sample:', properties);
                            console.log('Sample feature:', sampleData.features[0]);
                        } else {
                            updateInfoPanel('No sample data available to determine columns');
                        }
                    } else {
                        updateInfoPanel(`Error: Could not fetch schema or sample data (HTTP ${sampleResponse.status})`);
                    }
                }
                
            } catch (error) {
                console.error('Error testing columns:', error);
                updateInfoPanel(`Error testing columns: ${error.message}`);
            }
        }
