import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import MarkerClusterGroup from '@/components/MapMarkerCluster.jsx';
import RenderErrorBoundary from '@/components/RenderErrorBoundary.jsx';
import markerIconUrl from 'leaflet/dist/images/marker-icon.png';
import markerRetinaUrl from 'leaflet/dist/images/marker-icon-2x.png';
import markerShadowUrl from 'leaflet/dist/images/marker-shadow.png';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Skeleton } from '@/components/ui/skeleton';
import { AlertCircle, MapPin, Map as MapIcon, SearchX } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import pb from '@/lib/pocketbaseClient.js';

// Create a reliable custom icon to avoid Vite/Leaflet default icon path issues
const customMarkerIcon = new L.Icon({
  iconUrl: markerIconUrl,
  iconRetinaUrl: markerRetinaUrl,
  shadowUrl: markerShadowUrl,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

// Component to handle auto-fitting bounds to markers
function MapBoundsTracker({ locations }) {
  const map = useMap();

  useEffect(() => {
    if (locations && locations.length > 0) {
      const bounds = L.latLngBounds(locations.map(loc => [loc.lat, loc.lng]));
      if (bounds.isValid()) {
        map.fitBounds(bounds, { padding: [50, 50], maxZoom: 10 });
      }
    }
  }, [locations, map]);

  return null;
}

export default function AlgaeDistributionMap({ islandFilter = null }) {
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchLocations();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [islandFilter]);

  const fetchLocations = async () => {
    try {
      setLoading(true);
      setError(null);

      const fetchOpts = {
        sort: '-created',
        $autoCancel: false
      };

      if (islandFilter) {
        const safeIsland = islandFilter.replace(/"/g, '\\"');
        fetchOpts.filter = `island ~ "${safeIsland}" || stateProvince ~ "${safeIsland}"`;
      }

      const records = await pb.collection('algae').getFullList(fetchOpts);
      

      const groups = Object.create(null);


      records.forEach(record => {
        const rawLat = record.decimalLatitude;
        const rawLng = record.decimalLongitude;
        
        const lat = parseFloat(rawLat);
        const lng = parseFloat(rawLng);

        // Validate coordinates: must be numbers and within valid Earth ranges
        if (
          isNaN(lat) || isNaN(lng) || 
          lat < -90 || lat > 90 || 
          lng < -180 || lng > 180
        ) {
          return; // Skip invalid coordinates
        }

        const state = record.stateProvince || 'Unknown State';
        const county = record.county || record.locality || 'Unknown Location';
        const locality = record.locality || 'Unspecified';
        const coordKey = `${lat}-${lng}`;

        if (!groups[coordKey]) {
          groups[coordKey] = {
            id: coordKey,
            lat,
            lng,
            state,
            county,
            locality,
            count: 0,
            species: new Set()
          };
        }
        groups[coordKey].count++;
        if (record.scientificName) {
          groups[coordKey].species.add(record.scientificName);
        }
      });

      const finalLocations = Object.values(groups);

      
      setLocations(finalLocations);
    } catch (err) {
      console.error('Failed to fetch map data:', err);
      setError('Unable to load geographical data. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="w-full h-full min-h-[400px] rounded-2xl overflow-hidden border bg-card flex flex-col items-center justify-center space-y-4 shadow-sm relative">
        <Skeleton className="absolute inset-0 z-0 opacity-50" />
        <div className="z-10 flex flex-col items-center p-6 bg-background/80 backdrop-blur-md rounded-xl shadow-lg border">
          <MapIcon className="w-10 h-10 text-primary mb-4 animate-pulse" />
          <p className="text-lg font-medium text-foreground">Loading interactive map...</p>
          <p className="text-sm text-muted-foreground mt-1">Fetching occurrence records</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <Card className="w-full h-full min-h-[400px] flex items-center justify-center border-destructive/20 bg-destructive/5 shadow-sm">
        <CardContent className="flex flex-col items-center text-center p-8">
          <div className="w-16 h-16 bg-destructive/10 text-destructive rounded-full flex items-center justify-center mb-6">
            <AlertCircle className="w-8 h-8" />
          </div>
          <h3 className="text-2xl font-bold mb-2">Map Unavailable</h3>
          <p className="text-muted-foreground max-w-md mb-6">{error}</p>
          <Button onClick={fetchLocations} variant="outline" className="border-destructive/20 hover:bg-destructive/10">
            Try Again
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (locations.length === 0) {
    return (
      <Card className="w-full h-full min-h-[400px] flex items-center justify-center border-border bg-muted/10 shadow-sm">
        <CardContent className="flex flex-col items-center text-center p-8">
          <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-6">
            <SearchX className="w-8 h-8 text-muted-foreground" />
          </div>
          <h3 className="text-2xl font-bold mb-2">No Locations Found</h3>
          <p className="text-muted-foreground max-w-md mb-6">
            {islandFilter 
              ? `No valid geographical records found for "${islandFilter}".` 
              : "No valid geographical records found in the database."}
          </p>
        </CardContent>
      </Card>
    );
  }

  // Default center (Indonesia)
  const defaultCenter = [-2.5, 113.5];
  const defaultZoom = 5;

  return (
    <div className="w-full h-full min-h-[400px] rounded-2xl overflow-hidden border shadow-lg relative bg-muted/20">
      <RenderErrorBoundary name="peta distribusi">
      <MapContainer 
        center={defaultCenter} 
        zoom={defaultZoom} 
        scrollWheelZoom={false}
        className="w-full h-full absolute inset-0 z-0"
      >
        <MapBoundsTracker locations={locations} />
        
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        <MarkerClusterGroup
          chunkedLoading
          maxClusterRadius={50}
          spiderfyOnMaxZoom={true}
        >
          {locations.map((loc) => (
            <Marker 
              key={loc.id} 
              position={[loc.lat, loc.lng]}
              icon={customMarkerIcon}
            >
              <Popup className="custom-popup">
                <div className="p-1">
                  <div className="flex items-center gap-2 mb-2 pb-2 border-b">
                    <MapPin className="w-4 h-4 text-primary" />
                    <h4 className="font-bold text-foreground leading-none">{loc.county}</h4>
                  </div>
                  <div className="space-y-1.5 text-sm">
                    <p className="text-muted-foreground flex justify-between gap-4">
                      <span className="font-medium">State/Province:</span> 
                      <span className="text-foreground text-right">{loc.state}</span>
                    </p>
                    <p className="text-muted-foreground flex justify-between gap-4">
                      <span className="font-medium">Locality:</span> 
                      <span className="text-foreground text-right line-clamp-2">{loc.locality}</span>
                    </p>
                    <p className="text-muted-foreground flex justify-between gap-4 items-center">
                      <span className="font-medium">Total Records:</span> 
                      <span className="text-primary font-bold bg-primary/10 px-2 py-0.5 rounded-full">{loc.count}</span>
                    </p>
                    {loc.species && loc.species.size > 0 && (
                      <div className="mt-2 pt-2 border-t">
                        <span className="font-medium text-muted-foreground block mb-1">Species present:</span>
                        <div className="max-h-20 overflow-y-auto text-xs text-foreground">
                          {Array.from(loc.species).slice(0, 3).map((sp, i) => (
                            <div key={i} className="truncate italic">{sp}</div>
                          ))}
                          {loc.species.size > 3 && (
                            <div className="text-muted-foreground mt-1">+{loc.species.size - 3} more</div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </Popup>
            </Marker>
          ))}
        </MarkerClusterGroup>
      </MapContainer>
      </RenderErrorBoundary>
    </div>
  );
}