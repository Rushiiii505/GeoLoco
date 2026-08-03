'use client';

import React, { useEffect, useRef, useState } from 'react';
import { MapPin, Maximize2, Minimize2, Check, HelpCircle, Navigation } from 'lucide-react';
import { LatLng } from '@/lib/types';
import { NeoButton } from './NeoButton';

interface MapWidgetProps {
  center: LatLng;
  isLoaded: boolean;
  onMakeGuess: (guessLocation: LatLng) => void;
  disabled?: boolean;
  layoutMode: 'compact' | 'large' | 'split';
  onChangeLayoutMode: (mode: 'compact' | 'large' | 'split') => void;
}

export const MapWidget: React.FC<MapWidgetProps> = ({
  center,
  isLoaded,
  onMakeGuess,
  disabled = false,
  layoutMode,
  onChangeLayoutMode,
}) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const googleMapObj = useRef<google.maps.Map | null>(null);
  const markerObj = useRef<google.maps.Marker | null>(null);

  const [guessedPin, setGuessedPin] = useState<LatLng | null>(null);

  // Initialize Map Widget
  useEffect(() => {
    if (!isLoaded || !mapRef.current || typeof google === 'undefined' || !google.maps) {
      return;
    }

    try {
      if (!googleMapObj.current) {
        googleMapObj.current = new google.maps.Map(mapRef.current, {
          center: center,
          zoom: 14,
          disableDefaultUI: true,
          zoomControl: true,
          clickableIcons: false,
          gestureHandling: 'greedy',
          styles: [
            {
              featureType: 'poi',
              elementType: 'labels',
              stylers: [{ visibility: 'off' }],
            },
          ],
        });

        // Click on map to place pin
        googleMapObj.current.addListener('click', (e: google.maps.MapMouseEvent) => {
          if (disabled || !e.latLng) return;

          const clickedLocation: LatLng = {
            lat: e.latLng.lat(),
            lng: e.latLng.lng(),
          };

          setGuessedPin(clickedLocation);

          // Update marker position
          if (!markerObj.current) {
            markerObj.current = new google.maps.Marker({
              position: clickedLocation,
              map: googleMapObj.current,
              animation: google.maps.Animation.DROP,
              icon: {
                path: google.maps.SymbolPath.BACKWARD_CLOSED_ARROW,
                scale: 7,
                fillColor: '#FFB2E6',
                fillOpacity: 1,
                strokeWeight: 3,
                strokeColor: '#111111',
              },
            });
          } else {
            markerObj.current.setPosition(clickedLocation);
          }
        });
      } else {
        googleMapObj.current.setCenter(center);
      }
    } catch (err) {
      console.error('Error initializing map widget:', err);
    }
  }, [center, isLoaded, disabled]);

  // Handle map resizing when changing layout modes
  useEffect(() => {
    if (googleMapObj.current) {
      const timer = setTimeout(() => {
        if (googleMapObj.current) {
          google.maps.event.trigger(googleMapObj.current, 'resize');
          if (guessedPin) {
            googleMapObj.current.setCenter(guessedPin);
          } else {
            googleMapObj.current.setCenter(center);
          }
        }
      }, 350);
      return () => clearTimeout(timer);
    }
  }, [layoutMode, center, guessedPin]);

  // Recenter map on user location
  const handleRecenter = () => {
    if (googleMapObj.current) {
      googleMapObj.current.setCenter(center);
      googleMapObj.current.setZoom(14);
    }
  };

  // Submit current guess
  const handleSubmitGuess = () => {
    if (guessedPin) {
      onMakeGuess(guessedPin);
      // Reset local pin state for next round
      if (markerObj.current) {
        markerObj.current.setMap(null);
        markerObj.current = null;
      }
      setGuessedPin(null);
    }
  };

  // Layout mode container styling classes
  const getContainerClasses = () => {
    const base = 'bg-cream flex flex-col justify-between overflow-hidden z-30 transition-all duration-300 ease-out';
    if (layoutMode === 'split') {
      return `${base} w-full md:w-1/2 h-full border-t-3 md:border-t-0 md:border-l-3 border-deep-black rounded-none p-4`;
    }
    if (layoutMode === 'large') {
      return `${base} fixed bottom-6 right-6 w-[92vw] md:w-[500px] h-[380px] neo-box-lg rounded-3xl p-3`;
    }
    return `${base} fixed bottom-6 right-6 w-[280px] md:w-[320px] h-[260px] neo-box-lg rounded-3xl p-3`;
  };

  return (
    <div className={getContainerClasses()}>
      {/* Map Header Controls */}
      <div className="flex items-center justify-between mb-2 shrink-0">
        <div className="flex items-center gap-1.5 px-3 py-1 bg-bubblegum-pink neo-border rounded-full text-xs font-black text-deep-black">
          <MapPin className="w-3.5 h-3.5" />
          <span>{guessedPin ? 'PIN PLACED' : 'CLICK TO PIN'}</span>
        </div>

        {/* Y2K Segmented Size Controller */}
        <div className="flex items-center gap-2">
          <div className="flex bg-neutral-200/80 p-0.5 neo-border-2 rounded-full text-[9px] font-black">
            <button
              type="button"
              onClick={() => onChangeLayoutMode('compact')}
              className={`px-2 py-0.5 rounded-full transition-colors ${layoutMode === 'compact' ? 'bg-acid-green text-deep-black' : 'text-neutral-500 hover:text-deep-black'}`}
            >
              TINY
            </button>
            <button
              type="button"
              onClick={() => onChangeLayoutMode('large')}
              className={`px-2 py-0.5 rounded-full transition-colors ${layoutMode === 'large' ? 'bg-bubblegum-pink text-deep-black' : 'text-neutral-500 hover:text-deep-black'}`}
            >
              BIG
            </button>
            <button
              type="button"
              onClick={() => onChangeLayoutMode('split')}
              className={`px-2 py-0.5 rounded-full transition-colors ${layoutMode === 'split' ? 'bg-neo-cyan text-deep-black' : 'text-neutral-500 hover:text-deep-black'}`}
            >
              SPLIT
            </button>
          </div>

          <button
            type="button"
            onClick={handleRecenter}
            title="Recenter Neighborhood"
            className="w-7 h-7 rounded-full bg-white neo-border flex items-center justify-center hover:bg-neutral-100 shadow-neo-sm text-deep-black transition-transform active:scale-95"
          >
            <Navigation className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Map Container */}
      <div className="relative flex-1 w-full neo-border rounded-2xl overflow-hidden bg-neutral-200">
        <div ref={mapRef} className="w-full h-full" />
        
        {!guessedPin && (
          <div className="absolute top-2 left-2 z-10 px-2.5 py-1 bg-cream/90 backdrop-blur-md border neo-border-2 rounded-full text-[10px] font-black text-deep-black pointer-events-none">
            Tap map to drop guess pin
          </div>
        )}
      </div>

      {/* Guess Submission Action Bar */}
      <div className="mt-2.5 flex items-center justify-between gap-2 shrink-0">
        {guessedPin ? (
          <NeoButton
            variant="acid"
            size="sm"
            onClick={handleSubmitGuess}
            disabled={disabled}
            className="w-full"
            icon={<Check className="w-4 h-4" />}
          >
            MAKE GUESS
          </NeoButton>
        ) : (
          <div className="w-full text-center py-2 bg-neutral-100 neo-border rounded-full text-xs font-bold text-neutral-500">
            Drop pin on map first
          </div>
        )}
      </div>
    </div>
  );
};

