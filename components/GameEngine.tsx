'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Compass, RotateCcw, Maximize2, Sparkles, AlertCircle, Eye, ShieldCheck } from 'lucide-react';
import { LatLng } from '@/lib/types';
import { NeoButton } from './NeoButton';

interface GameEngineProps {
  targetLocation: LatLng;
  panoId?: string;
  roundNumber: number;
  isLoaded: boolean;
}

export const GameEngine: React.FC<GameEngineProps> = ({
  targetLocation,
  panoId,
  roundNumber,
  isLoaded,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const panoramaRef = useRef<google.maps.StreetViewPanorama | null>(null);
  const [heading, setHeading] = useState<number>(0);
  const [hasError, setHasError] = useState<boolean>(false);
  const [isLoadingPano, setIsLoadingPano] = useState<boolean>(true);

  // Initialize or update Street View Panorama
  useEffect(() => {
    if (!isLoaded || !containerRef.current || typeof google === 'undefined' || !google.maps) {
      return;
    }

    setIsLoadingPano(true);
    setHasError(false);

    try {
      // Options to create a clean, cheat-free Street View experience
      const panoOptions: google.maps.StreetViewPanoramaOptions = {
        position: targetLocation,
        pov: { heading: Math.floor(Math.random() * 360), pitch: 0 },
        zoom: 0,
        addressControl: false, // Hide street names to prevent easy cheating
        showRoadLabels: false, // Hide road labels on pavement
        linksControl: true, // Allow clicking arrows to move down streets
        panControl: false,
        zoomControl: false,
        fullscreenControl: false,
        motionTrackingControl: false,
        enableCloseButton: false,
        clickToGo: true,
      };

      if (panoId) {
        panoOptions.pano = panoId;
      }

      if (!panoramaRef.current) {
        panoramaRef.current = new google.maps.StreetViewPanorama(containerRef.current, panoOptions);
      } else {
        panoramaRef.current.setOptions(panoOptions);
        if (panoId) {
          panoramaRef.current.setPano(panoId);
        } else {
          panoramaRef.current.setPosition(targetLocation);
        }
      }

      // Listen for view angle / heading changes to update the compass
      const povListener = panoramaRef.current.addListener('pov_changed', () => {
        if (panoramaRef.current) {
          const currentPov = panoramaRef.current.getPov();
          setHeading(currentPov.heading);
        }
      });

      // Handle status change
      const statusListener = panoramaRef.current.addListener('status_changed', () => {
        setIsLoadingPano(false);
      });

      setIsLoadingPano(false);

      return () => {
        if (google.maps.event) {
          google.maps.event.removeListener(povListener);
          google.maps.event.removeListener(statusListener);
        }
      };
    } catch (err) {
      console.error('Error rendering Street View panorama:', err);
      setHasError(true);
      setIsLoadingPano(false);
    }
  }, [targetLocation, panoId, isLoaded, roundNumber]);

  // Reset view direction
  const handleResetPOV = () => {
    if (panoramaRef.current) {
      panoramaRef.current.setPov({ heading: 0, pitch: 0 });
    }
  };

  // Toggle fullscreen mode
  const handleToggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  };

  return (
    <div className="relative w-full h-[calc(100vh-68px)] overflow-hidden bg-deep-black">
      
      {/* Street View Container */}
      <div ref={containerRef} className="w-full h-full" />

      {/* Loading Overlay */}
      {isLoadingPano && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-bubblegum-pink/90 backdrop-blur-md">
          <div className="w-16 h-16 rounded-full bg-acid-green neo-border flex items-center justify-center shadow-neo animate-bounce-gentle">
            <Compass className="w-10 h-10 text-deep-black animate-spin-slow" />
          </div>
          <h3 className="mt-4 font-display font-black text-2xl text-deep-black uppercase tracking-wider">
            Dropping into Neighborhood...
          </h3>
          <p className="text-sm font-black text-neutral-800 flex items-center gap-1 mt-1">
            Round {roundNumber} <Sparkles className="w-4 h-4 text-acid-green" />
          </p>
        </div>
      )}

      {/* Error Fallback */}
      {hasError && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-cream p-6 text-center">
          <AlertCircle className="w-16 h-16 text-rose-500 mb-3" />
          <h3 className="font-display font-black text-2xl text-deep-black">
            Panorama Load Warning
          </h3>
          <p className="text-sm font-bold text-neutral-700 max-w-md mt-1">
            Street View data wasn't found at this exact coordinate. Try making a guess based on the neighborhood map preview!
          </p>
        </div>
      )}

      {/* Top Floating Overlay Controls */}
      <div className="absolute top-4 left-4 z-10 flex items-center gap-3">
        {/* Anti-cheat badge */}
        <div className="px-3.5 py-1.5 rounded-full bg-cream/90 backdrop-blur-md neo-border shadow-neo-sm flex items-center gap-1.5 text-xs font-black text-deep-black">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          <span>STREET LABELS HIDDEN</span>
        </div>

        {/* Compass Widget */}
        <div className="px-3 py-1.5 rounded-full bg-acid-green neo-border shadow-neo-sm flex items-center gap-2 text-xs font-black text-deep-black">
          <div 
            className="w-5 h-5 transition-transform duration-75"
            style={{ transform: `rotate(${-heading}deg)` }}
          >
            <Compass className="w-5 h-5 text-deep-black" />
          </div>
          <span>{Math.round(heading)}° N</span>
        </div>
      </div>

      {/* Right Floating Overlay Action Buttons */}
      <div className="absolute top-4 right-4 z-10 flex flex-col gap-2">
        <button
          onClick={handleResetPOV}
          title="Reset Viewpoint"
          className="w-10 h-10 rounded-full bg-white neo-border flex items-center justify-center shadow-neo-sm hover:bg-neutral-100 active:translate-y-0.5"
        >
          <RotateCcw className="w-5 h-5 text-deep-black" />
        </button>

        <button
          onClick={handleToggleFullscreen}
          title="Fullscreen"
          className="w-10 h-10 rounded-full bg-white neo-border flex items-center justify-center shadow-neo-sm hover:bg-neutral-100 active:translate-y-0.5"
        >
          <Maximize2 className="w-5 h-5 text-deep-black" />
        </button>
      </div>

    </div>
  );
};
