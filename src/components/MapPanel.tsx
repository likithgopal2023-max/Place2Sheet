import React, { useEffect, useState, useCallback } from 'react';
import {
  APIProvider,
  Map as GoogleMap,
  AdvancedMarker,
  Pin,
  InfoWindow,
  useMap,
} from '@vis.gl/react-google-maps';
import {
  MapPin,
  Star,
  Phone,
  Globe,
  ExternalLink,
  Navigation,
  CheckSquare,
  Square,
} from 'lucide-react';
import { PlaceRecord } from '../types';

interface MapPanelProps {
  places: PlaceRecord[];
  selectedPlaceId: string | null;
  onSelectPlace: (placeId: string | null) => void;
  checkedPlaceIds: Record<string, boolean>;
  onToggleCheckPlace: (placeId: string) => void;
  center: { lat: number; lng: number };
  radius: number;
  isDemoMode: boolean;
  mapsApiKey: string;
  onInspectDetails: (place: PlaceRecord) => void;
}

// Helper child component to smoothly pan/fit bounds when places or center change
const MapCameraUpdater: React.FC<{
  center: { lat: number; lng: number };
  places: PlaceRecord[];
  selectedPlaceId: string | null;
}> = ({ center, places, selectedPlaceId }) => {
  const map = useMap();

  useEffect(() => {
    if (!map) return;
    if (selectedPlaceId) {
      const target = places.find((p) => p.id === selectedPlaceId);
      if (target) {
        map.panTo({ lat: target.lat, lng: target.lng });
        return;
      }
    }
    if (places.length > 0) {
      map.panTo({ lat: places[0].lat, lng: places[0].lng });
    } else {
      map.panTo(center);
    }
  }, [map, center, places, selectedPlaceId]);

  return null;
};

export const MapPanel: React.FC<MapPanelProps> = ({
  places,
  selectedPlaceId,
  onSelectPlace,
  checkedPlaceIds,
  onToggleCheckPlace,
  center,
  radius,
  isDemoMode,
  mapsApiKey,
  onInspectDetails,
}) => {
  const selectedPlace = places.find((p) => p.id === selectedPlaceId) || null;
  const canRenderGoogleMap = Boolean(mapsApiKey && mapsApiKey.trim().length > 5);

  const handleMarkerClick = useCallback(
    (placeId: string) => {
      onSelectPlace(placeId);
    },
    [onSelectPlace]
  );

  // When a Google Maps API key is provisioned, render the official @vis.gl/react-google-maps canvas
  if (canRenderGoogleMap) {
    return (
      <div className="relative w-full h-full min-h-[380px] bg-slate-100 dark:bg-slate-900 flex flex-col">
        {/* Top Overlay Status Bar */}
        <div className="absolute top-3 left-3 right-3 z-10 flex items-center justify-between gap-2 pointer-events-none">
          <div className="pointer-events-auto bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-1.5 shadow-sm flex items-center gap-2 text-xs">
            <span className="font-semibold text-slate-900 dark:text-white font-mono tabular-nums">
              {places.length} {places.length === 1 ? 'Place' : 'Places'}
            </span>
            <span aria-hidden="true" className="text-slate-400">·</span>
            <span className="text-slate-600 dark:text-slate-300 font-mono tabular-nums">
              Radius {(radius / 1000).toFixed(1)} km
            </span>
            {isDemoMode && (
              <>
                <span aria-hidden="true" className="text-slate-400">·</span>
                <span className="text-amber-600 dark:text-amber-400 font-medium">
                  Demo Sample Pins
                </span>
              </>
            )}
          </div>
        </div>

        <div className="w-full h-full flex-1 min-h-[380px]">
          <APIProvider apiKey={mapsApiKey}>
            <GoogleMap
              defaultCenter={center}
              defaultZoom={14}
              mapId="DEMO_MAP_ID"
              gestureHandling="greedy"
              internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
              style={{ width: '100%', height: '100%' }}
              onClick={() => onSelectPlace(null)}
            >
              <MapCameraUpdater
                center={center}
                places={places}
                selectedPlaceId={selectedPlaceId}
              />

              {places.map((place) => {
                const isSelected = place.id === selectedPlaceId;
                const isChecked = Boolean(checkedPlaceIds[place.id]);
                return (
                  <AdvancedMarker
                    key={place.id}
                    position={{ lat: place.lat, lng: place.lng }}
                    onClick={() => handleMarkerClick(place.id)}
                    zIndex={isSelected ? 50 : isChecked ? 30 : 10}
                  >
                    <Pin
                      background={isSelected ? '#1d4ed8' : isChecked ? '#059669' : '#dc2626'}
                      borderColor={isSelected ? '#ffffff' : '#991b1b'}
                      glyphColor="#ffffff"
                      scale={isSelected ? 1.2 : 1.0}
                    />
                  </AdvancedMarker>
                );
              })}

              {selectedPlace && (
                <InfoWindow
                  position={{ lat: selectedPlace.lat, lng: selectedPlace.lng }}
                  pixelOffset={[0, -36]}
                  onCloseClick={() => onSelectPlace(null)}
                >
                  <div className="p-1 max-w-[240px] text-slate-900">
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <h4 className="text-xs font-bold leading-snug">
                        {selectedPlace.name}
                      </h4>
                      {selectedPlace.rating !== null && (
                        <span className="inline-flex items-center gap-0.5 text-xs font-mono font-semibold text-amber-600 shrink-0">
                          {selectedPlace.rating.toFixed(1)} ★
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-600 mb-2 leading-relaxed">
                      {selectedPlace.address}
                    </p>
                    <div className="space-y-1 text-[11px] text-slate-700 mb-2.5">
                      {selectedPlace.phone && (
                        <div className="flex items-center gap-1.5">
                          <Phone className="w-3 h-3 text-slate-400 shrink-0" />
                          <span className="font-mono">{selectedPlace.phone}</span>
                        </div>
                      )}
                      {selectedPlace.website && (
                        <div className="flex items-center gap-1.5 truncate">
                          <Globe className="w-3 h-3 text-slate-400 shrink-0" />
                          <a
                            href={selectedPlace.website}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-600 hover:underline truncate"
                          >
                            {selectedPlace.website.replace(/^https?:\/\//, '')}
                          </a>
                        </div>
                      )}
                    </div>
                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200">
                      <button
                        type="button"
                        onClick={() => onInspectDetails(selectedPlace)}
                        className="px-2.5 py-1 text-[11px] font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded cursor-pointer"
                      >
                        View Details
                      </button>
                      {!selectedPlace.isDemo && selectedPlace.googleMapsUri && (
                        <a
                          href={selectedPlace.googleMapsUri}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[11px] font-medium text-blue-600 hover:underline"
                        >
                          <span>Google Maps</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  </div>
                </InfoWindow>
              )}
            </GoogleMap>
          </APIProvider>
        </div>

        {/* Official Google Attribution Footer Bar */}
        <div className="px-3 py-1.5 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
          <span>Map data &amp; Places integration powered by Google</span>
          <span className="font-mono tabular-nums">
            Center: {center.lat.toFixed(4)}, {center.lng.toFixed(4)}
          </span>
        </div>
      </div>
    );
  }

  // Interactive Vector Coordinate Map Canvas Fallback when Demo Mode is used without a Maps JS key
  const lats = places.map((p) => p.lat);
  const lngs = places.map((p) => p.lng);
  const minLat = lats.length > 0 ? Math.min(...lats) - 0.008 : center.lat - 0.02;
  const maxLat = lats.length > 0 ? Math.max(...lats) + 0.008 : center.lat + 0.02;
  const minLng = lngs.length > 0 ? Math.min(...lngs) - 0.008 : center.lng - 0.02;
  const maxLng = lngs.length > 0 ? Math.max(...lngs) + 0.008 : center.lng + 0.02;

  const projectCoord = (lat: number, lng: number) => {
    const x = ((lng - minLng) / Math.max(0.0001, maxLng - minLng)) * 84 + 8;
    const y = (1 - (lat - minLat) / Math.max(0.0001, maxLat - minLat)) * 78 + 11;
    return { x: Math.min(92, Math.max(8, x)), y: Math.min(89, Math.max(11, y)) };
  };

  return (
    <div className="relative w-full h-full min-h-[380px] bg-slate-100 dark:bg-slate-950 flex flex-col overflow-hidden">
      {/* Top Status Overlay */}
      <div className="p-3 bg-white/90 dark:bg-slate-900/90 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs z-10">
        <div className="flex items-center gap-2">
          <Navigation className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
          <span className="font-semibold text-slate-900 dark:text-white">
            Interactive Coordinate Map (Demo Mode)
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums text-slate-500">
            {places.length} markers
          </span>
        </div>
        <span className="text-xs text-slate-500 font-mono tabular-nums">
          Radius: {(radius / 1000).toFixed(1)} km
        </span>
      </div>

      {/* Coordinate Grid Canvas */}
      <div
        className="relative flex-1 w-full min-h-[320px] select-none"
        onClick={() => onSelectPlace(null)}
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(148, 163, 184, 0.18) 1px, transparent 1px), linear-gradient(to bottom, rgba(148, 163, 184, 0.18) 1px, transparent 1px)',
          backgroundSize: '32px 32px',
        }}
      >
        {/* Subtle Search Area Radius Circle */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="w-64 h-64 rounded-full border border-dashed border-blue-500/40 bg-blue-500/5" />
        </div>

        {/* Place Markers */}
        {places.map((place) => {
          const pos = projectCoord(place.lat, place.lng);
          const isSelected = place.id === selectedPlaceId;
          const isChecked = Boolean(checkedPlaceIds[place.id]);
          return (
            <button
              key={place.id}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onSelectPlace(place.id);
              }}
              style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
              className={`absolute -translate-x-1/2 -translate-y-1/2 px-2.5 py-1 rounded-lg text-xs font-mono font-semibold shadow-md transition-transform cursor-pointer flex items-center gap-1 ${
                isSelected
                  ? 'bg-blue-600 text-white scale-110 z-30 ring-2 ring-white'
                  : isChecked
                  ? 'bg-emerald-600 text-white z-20'
                  : 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-300 dark:border-slate-700 hover:scale-105 z-10'
              }`}
            >
              <MapPin className="w-3 h-3 shrink-0" />
              <span className="truncate max-w-[110px] font-sans">{place.name.replace(' (Demo Sample)', '')}</span>
              {place.rating && <span className="tabular-nums">{place.rating.toFixed(1)}★</span>}
            </button>
          );
        })}

        {/* Selected Marker Info Card */}
        {selectedPlace && (
          <div
            onClick={(e) => e.stopPropagation()}
            className="absolute bottom-4 left-4 right-4 sm:left-auto sm:right-4 sm:w-80 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-lg z-40"
          >
            <div className="flex items-start justify-between gap-2 mb-1.5">
              <div>
                <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                  {selectedPlace.name}
                </h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {selectedPlace.category}
                </p>
              </div>
              {selectedPlace.rating !== null && (
                <div className="flex items-center gap-1 text-xs font-mono font-semibold text-amber-600 dark:text-amber-400 shrink-0">
                  <Star className="w-3.5 h-3.5 fill-current" />
                  <span>{selectedPlace.rating.toFixed(1)}</span>
                </div>
              )}
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 mb-3">
              {selectedPlace.address}
            </p>
            <div className="space-y-1 text-xs text-slate-600 dark:text-slate-400 mb-3">
              {selectedPlace.phone && (
                <div className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-slate-400" />
                  <span className="font-mono">{selectedPlace.phone}</span>
                </div>
              )}
              {selectedPlace.website && (
                <div className="flex items-center gap-2 truncate">
                  <Globe className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <a
                    href={selectedPlace.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 dark:text-blue-400 hover:underline truncate"
                  >
                    {selectedPlace.website}
                  </a>
                </div>
              )}
            </div>
            <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={() => onToggleCheckPlace(selectedPlace.id)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:text-blue-600 cursor-pointer"
              >
                {checkedPlaceIds[selectedPlace.id] ? (
                  <CheckSquare className="w-3.5 h-3.5 text-blue-600" />
                ) : (
                  <Square className="w-3.5 h-3.5" />
                )}
                <span>{checkedPlaceIds[selectedPlace.id] ? 'Selected' : 'Select Place'}</span>
              </button>
              <button
                type="button"
                onClick={() => onInspectDetails(selectedPlace)}
                className="px-3 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg cursor-pointer"
              >
                View Details
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="px-3 py-1.5 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-500">
        <span>Place2Sheet Demo Coordinate View · Click any pin to sync with spreadsheet row</span>
        <span className="font-mono tabular-nums">
          {center.lat.toFixed(4)}° N, {center.lng.toFixed(4)}° E
        </span>
      </div>
    </div>
  );
};
