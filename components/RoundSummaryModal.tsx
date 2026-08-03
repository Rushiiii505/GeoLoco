'use client';

import React, { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Trophy, MapPin, ArrowRight, CheckCircle2 } from 'lucide-react';
import { LatLng, RoundResult } from '@/lib/types';
import { formatDistance } from '@/lib/geoAlgorithm';
import { NeoButton } from './NeoButton';

interface RoundSummaryModalProps {
  isOpen: boolean;
  result: RoundResult | null;
  roundNumber: number;
  totalRounds: number;
  onNextRound: () => void;
  isLoaded: boolean;
}

export const RoundSummaryModal: React.FC<RoundSummaryModalProps> = ({
  isOpen,
  result,
  roundNumber,
  totalRounds,
  onNextRound,
  isLoaded,
}) => {
  const mapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen || !result || !isLoaded || !mapRef.current || typeof google === 'undefined' || !google.maps) {
      return;
    }

    try {
      // Calculate bounds to fit both guess and target pins
      const bounds = new google.maps.LatLngBounds();
      bounds.extend(result.target);
      bounds.extend(result.guess);

      const map = new google.maps.Map(mapRef.current, {
        center: result.target,
        zoom: 14,
        disableDefaultUI: true,
        zoomControl: true,
      });

      // Target Pin (Actual Location - Acid Green)
      new google.maps.Marker({
        position: result.target,
        map: map,
        title: 'Actual Location',
        icon: {
          path: google.maps.SymbolPath.CIRCLE,
          scale: 9,
          fillColor: '#CCFF00',
          fillOpacity: 1,
          strokeWeight: 3,
          strokeColor: '#111111',
        },
      });

      // Guess Pin (User Location - Bubblegum Pink)
      new google.maps.Marker({
        position: result.guess,
        map: map,
        title: 'Your Guess',
        icon: {
          path: google.maps.SymbolPath.BACKWARD_CLOSED_ARROW,
          scale: 8,
          fillColor: '#FFB2E6',
          fillOpacity: 1,
          strokeWeight: 3,
          strokeColor: '#111111',
        },
      });

      // Draw Polyline connecting guess and target
      new google.maps.Polyline({
        path: [result.guess, result.target],
        geodesic: true,
        strokeColor: '#111111',
        strokeOpacity: 0.9,
        strokeWeight: 4,
        map: map,
      });

      // Fit map view to encompass both locations
      map.fitBounds(bounds, { top: 40, bottom: 40, left: 40, right: 40 });
    } catch (err) {
      console.error('Error rendering result map:', err);
    }
  }, [isOpen, result, isLoaded]);

  if (!isOpen || !result) return null;

  const isFinalRound = roundNumber >= totalRounds;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-deep-black/70 backdrop-blur-md">
        <motion.div
          initial={{ scale: 0.85, opacity: 0, y: 30 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.85, opacity: 0, y: 30 }}
          transition={{ type: 'spring', damping: 22, stiffness: 300 }}
          className="relative w-full max-w-xl bg-cream neo-box-lg rounded-3xl p-6 md:p-8 overflow-hidden"
        >
          {/* Decorative Starburst Accents */}
          <Sparkles className="absolute -top-3 -right-3 w-12 h-12 text-acid-green animate-starburst pointer-events-none" />

          {/* Modal Header */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-bubblegum-pink neo-border text-xs font-black uppercase text-deep-black">
                Round {roundNumber} of {totalRounds}
              </span>
              <h2 className="font-display font-black text-2xl text-deep-black uppercase tracking-wide">
                Round Summary
              </h2>
            </div>
          </div>

          {/* Score & Distance Highlights */}
          <div className="grid grid-cols-2 gap-3 mb-4">
            {/* Score Card */}
            <div className="p-4 bg-acid-green neo-border rounded-2xl flex flex-col items-center justify-center text-center shadow-neo-sm">
              <span className="text-xs font-extrabold uppercase text-deep-black/80 flex items-center gap-1">
                <Trophy className="w-3.5 h-3.5" /> Points Earned
              </span>
              <span className="font-display font-black text-3xl md:text-4xl text-deep-black tracking-tight mt-0.5">
                +{result.score.toLocaleString()}
              </span>
              <span className="text-[10px] font-bold text-deep-black/60">Out of 5,000 max</span>
            </div>

            {/* Distance Card */}
            <div className="p-4 bg-white neo-border rounded-2xl flex flex-col items-center justify-center text-center shadow-neo-sm">
              <span className="text-xs font-extrabold uppercase text-neutral-500 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" /> Off By
              </span>
              <span className="font-display font-black text-3xl md:text-4xl text-deep-black tracking-tight mt-0.5">
                {formatDistance(result.distanceMeters)}
              </span>
              <span className="text-[10px] font-bold text-neutral-500">From actual spot</span>
            </div>
          </div>

          {/* Map showing guess line */}
          <div className="relative w-full h-[220px] neo-border rounded-2xl overflow-hidden mb-6 bg-neutral-200">
            <div ref={mapRef} className="w-full h-full" />
            
            {/* Legend Badge */}
            <div className="absolute bottom-2 left-2 z-10 flex items-center gap-2 px-3 py-1 bg-cream/90 backdrop-blur-sm neo-border-2 rounded-full text-[11px] font-black text-deep-black">
              <span className="w-2.5 h-2.5 rounded-full bg-bubblegum-pink border border-black inline-block" /> Guess
              <span className="w-2.5 h-2.5 rounded-full bg-acid-green border border-black inline-block ml-1" /> Actual
            </div>
          </div>

          {/* Action Button */}
          <div className="flex justify-end">
            <NeoButton
              variant="acid"
              size="lg"
              onClick={onNextRound}
              className="w-full"
              icon={isFinalRound ? <Trophy className="w-5 h-5" /> : <ArrowRight className="w-5 h-5" />}
            >
              {isFinalRound ? 'SEE FINAL SCOREBOARD' : 'NEXT ROUND'}
            </NeoButton>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
