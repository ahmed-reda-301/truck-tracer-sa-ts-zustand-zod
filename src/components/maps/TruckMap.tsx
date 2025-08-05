import React, { useState, useCallback, useEffect } from 'react';
import { GoogleMap, LoadScript, Marker, InfoWindow, DirectionsRenderer } from '@react-google-maps/api';
import { Card } from 'primereact/card';
import { Button } from 'primereact/button';
import { Tag } from 'primereact/tag';
import { Avatar } from 'primereact/avatar';
import { Dropdown } from 'primereact/dropdown';
import { useTripStore, useTripSelectors, useTripActions } from '../../store/tripStore';
import { Trip, getTripStatusColor, getTripStatusSeverity } from '../../types/trip';

const mapContainerStyle = {
  width: '100%',
  height: '600px'
};

const center = {
  lat: 24.7136, // Center of Saudi Arabia
  lng: 46.6753
};

const mapOptions = {
  disableDefaultUI: false,
  zoomControl: true,
  streetViewControl: false,
  mapTypeControl: true,
  fullscreenControl: true,
  styles: [
    {
      featureType: 'all',
      elementType: 'geometry.fill',
      stylers: [{ weight: '2.00' }]
    },
    {
      featureType: 'all',
      elementType: 'geometry.stroke',
      stylers: [{ color: '#9c9c9c' }]
    },
    {
      featureType: 'landscape',
      elementType: 'all',
      stylers: [{ color: '#f2f2f2' }]
    },
    {
      featureType: 'poi',
      elementType: 'all',
      stylers: [{ visibility: 'off' }]
    },
    {
      featureType: 'road',
      elementType: 'all',
      stylers: [{ saturation: -100 }, { lightness: 45 }]
    },
    {
      featureType: 'road.highway',
      elementType: 'all',
      stylers: [{ visibility: 'simplified' }]
    },
    {
      featureType: 'transit',
      elementType: 'all',
      stylers: [{ visibility: 'off' }]
    },
    {
      featureType: 'water',
      elementType: 'all',
      stylers: [{ color: '#46bcec' }, { visibility: 'on' }]
    }
  ]
};

interface TruckMapProps {
  selectedTrip?: Trip | null;
  showAllTrips?: boolean;
  height?: string;
}

export const TruckMap: React.FC<TruckMapProps> = ({ 
  selectedTrip, 
  showAllTrips = true,
  height = '600px'
}) => {
  const activeTrips = useTripSelectors.activeTrips();
  const loading = useTripSelectors.loading();
  const { fetchActiveTrips, selectTrip } = useTripActions();
  
  const [selectedMarker, setSelectedMarker] = useState<{
    trip: Trip;
    type: 'origin' | 'destination' | 'current';
    coords: { lat: number; lng: number };
  } | null>(null);
  const [directions, setDirections] = useState<google.maps.DirectionsResult | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>('all');

  useEffect(() => {
    fetchActiveTrips();
  }, [fetchActiveTrips]);

  const tripsToShow = React.useMemo(() => {
    let trips = selectedTrip ? [selectedTrip] : (showAllTrips ? activeTrips : []);
    
    if (filterStatus !== 'all') {
      trips = trips.filter(trip => trip.status === filterStatus);
    }
    
    return trips;
  }, [selectedTrip, showAllTrips, activeTrips, filterStatus]);

  const showDirections = useCallback((trip: Trip) => {
    if (!trip.originCoords || !trip.destinationCoords) return;
    
    const directionsService = new google.maps.DirectionsService();
    
    directionsService.route(
      {
        origin: trip.originCoords,
        destination: trip.destinationCoords,
        travelMode: google.maps.TravelMode.DRIVING,
      },
      (result, status) => {
        if (status === google.maps.DirectionsStatus.OK && result) {
          setDirections(result);
        }
      }
    );
  }, []);

  const clearDirections = () => {
    setDirections(null);
  };

  const getMarkerIcon = (type: 'origin' | 'destination' | 'current', status: Trip['status']) => {
    const baseIcon = {
      scaledSize: new google.maps.Size(32, 32),
      anchor: new google.maps.Point(16, 32)
    };

    switch (type) {
      case 'origin':
        return {
          ...baseIcon,
          url: `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(`
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="12" cy="12" r="10" fill="#10b981" stroke="white" stroke-width="2"/>
              <circle cx="12" cy="12" r="4" fill="white"/>
            </svg>
          `)}`
        };
      
      case 'destination':
        return {
          ...baseIcon,
          url: `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(`
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="12" cy="12" r="10" fill="#ef4444" stroke="white" stroke-width="2"/>
              <path d="M8 12l2 2 4-4" stroke="white" stroke-width="2" fill="none"/>
            </svg>
          `)}`
        };
      
      case 'current':
        const color = getTripStatusColor(status);
        return {
          ...baseIcon,
          url: `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(`
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect width="24" height="24" rx="12" fill="${color}"/>
              <path d="M3 17h2l.4-1.6c.2-.8.9-1.4 1.7-1.4h9.8c.8 0 1.5.6 1.7 1.4L19 17h2v-2c0-.6-.4-1-1-1h-1V9c0-.6-.4-1-1-1H6c-.6 0-1 .4-1 1v5H4c-.6 0-1 .4-1 1v2z" fill="white"/>
              <circle cx="7" cy="19" r="1" fill="white"/>
              <circle cx="17" cy="19" r="1" fill="white"/>
            </svg>
          `)}`
        };
      
      default:
        return {
          ...baseIcon,
          url: `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(`
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="12" cy="12" r="10" fill="#6b7280" stroke="white" stroke-width="2"/>
              <circle cx="12" cy="12" r="4" fill="white"/>
            </svg>
          `)}`
        };
    }
  };

  const statusOptions = [
    { label: 'All Trips', value: 'all' },
    { label: 'Scheduled', value: 'scheduled' },
    { label: 'In Progress', value: 'in-progress' },
    { label: 'Completed', value: 'completed' },
    { label: 'Delayed', value: 'delayed' }
  ];

  const cardHeader = (
    <div className="flex justify-between items-center">
      <div>
        <h3 className="text-lg font-semibold text-gray-900">Trip Tracking Map</h3>
        <p className="text-sm text-gray-600">Real-time truck locations and routes</p>
      </div>
      <div className="flex gap-2">
        <Dropdown
          value={filterStatus}
          options={statusOptions}
          onChange={(e) => setFilterStatus(e.value)}
          className="w-40"
        />
        {directions && (
          <Button
            label="Clear Route"
            icon="pi pi-eye-slash"
            className="p-button-outlined p-button-sm"
            onClick={clearDirections}
          />
        )}
        <Button
          label="Refresh"
          icon="pi pi-refresh"
          className="p-button-outlined p-button-sm"
          onClick={fetchActiveTrips}
          loading={loading}
        />
      </div>
    </div>
  );

  return (
    <Card header={cardHeader} className="shadow-sm">
      <LoadScript googleMapsApiKey={process.env.REACT_APP_GOOGLE_MAPS_API_KEY || ''}>
        <GoogleMap
          mapContainerStyle={{ ...mapContainerStyle, height }}
          center={center}
          zoom={4}
          options={mapOptions}
        >
          {/* Render trip markers */}
          {tripsToShow.map((trip) => (
            <React.Fragment key={trip.id}>
              {/* Origin marker */}
              {trip.originCoords && (
                <Marker
                  position={trip.originCoords}
                  icon={getMarkerIcon('origin', trip.status)}
                  onClick={() => setSelectedMarker({
                    trip,
                    type: 'origin',
                    coords: trip.originCoords!
                  })}
                />
              )}

              {/* Destination marker */}
              {trip.destinationCoords && (
                <Marker
                  position={trip.destinationCoords}
                  icon={getMarkerIcon('destination', trip.status)}
                  onClick={() => setSelectedMarker({
                    trip,
                    type: 'destination',
                    coords: trip.destinationCoords!
                  })}
                />
              )}

              {/* Current location marker for in-progress trips */}
              {trip.status === 'in-progress' && trip.currentLocation && (
                <Marker
                  position={trip.currentLocation}
                  icon={getMarkerIcon('current', trip.status)}
                  onClick={() => setSelectedMarker({
                    trip,
                    type: 'current',
                    coords: trip.currentLocation!
                  })}
                />
              )}
            </React.Fragment>
          ))}

          {/* Info Window */}
          {selectedMarker && (
            <InfoWindow
              position={selectedMarker.coords}
              onCloseClick={() => setSelectedMarker(null)}
            >
              <div className="p-3 min-w-64">
                <div className="flex items-center gap-3 mb-3">
                  <Avatar
                    label={selectedMarker.trip.customerName?.charAt(0).toUpperCase()}
                    className="bg-blue-100 text-blue-700 w-10 h-10"
                  />
                  <div>
                    <h4 className="font-semibold text-gray-900">Trip #{selectedMarker.trip.id.slice(-8)}</h4>
                    <p className="text-sm text-gray-600">{selectedMarker.trip.customerName}</p>
                  </div>
                </div>

                <div className="space-y-2 mb-3">
                  <div className="flex items-center gap-2">
                    <i className="pi pi-map-marker text-green-500"></i>
                    <span className="text-sm">From: {selectedMarker.trip.origin}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <i className="pi pi-flag text-red-500"></i>
                    <span className="text-sm">To: {selectedMarker.trip.destination}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <i className="pi pi-box text-gray-500"></i>
                    <span className="text-sm">Cargo: {selectedMarker.trip.cargoType.replace('-', ' ')}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <i className="pi pi-dollar text-green-500"></i>
                    <span className="text-sm">Price: ${selectedMarker.trip.price.toLocaleString()}</span>
                  </div>
                  {selectedMarker.trip.distance && (
                    <div className="flex items-center gap-2">
                      <i className="pi pi-compass text-blue-500"></i>
                      <span className="text-sm">Distance: {selectedMarker.trip.distance.toFixed(1)} miles</span>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between">
                  <Tag
                    value={selectedMarker.trip.status.replace('-', ' ').toUpperCase()}
                    severity={getTripStatusSeverity(selectedMarker.trip.status)}
                    className="text-xs"
                  />
                  <div className="flex gap-1">
                    <Button
                      label="Show Route"
                      icon="pi pi-directions"
                      className="p-button-text p-button-sm"
                      onClick={() => showDirections(selectedMarker.trip)}
                    />
                    <Button
                      label="Details"
                      icon="pi pi-info"
                      className="p-button-text p-button-sm"
                      onClick={() => selectTrip(selectedMarker.trip)}
                    />
                  </div>
                </div>
              </div>
            </InfoWindow>
          )}

          {/* Directions */}
          {directions && (
            <DirectionsRenderer
              directions={directions}
              options={{
                suppressMarkers: true,
                polylineOptions: {
                  strokeColor: '#3b82f6',
                  strokeWeight: 4,
                  strokeOpacity: 0.8,
                },
              }}
            />
          )}
        </GoogleMap>
      </LoadScript>

      {/* Map Legend */}
      <div className="mt-4 p-4 bg-gray-50 rounded-lg">
        <h4 className="font-medium text-gray-900 mb-3">Map Legend</h4>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-full bg-green-500"></div>
            <span>Origin Point</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-full bg-red-500"></div>
            <span>Destination</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-full bg-blue-500"></div>
            <span>Truck Location</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-1 bg-blue-500"></div>
            <span>Route Path</span>
          </div>
        </div>
        
        <div className="mt-3 pt-3 border-t border-gray-200">
          <p className="text-xs text-gray-600">
            Showing {tripsToShow.length} trip{tripsToShow.length !== 1 ? 's' : ''} 
            {filterStatus !== 'all' && ` with status: ${filterStatus}`}
          </p>
        </div>
      </div>
    </Card>
  );
};