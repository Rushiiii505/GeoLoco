'use client';

import React from 'react';
import { Compass, Key, RefreshCw, MapPin, Sparkles } from 'lucide-react';
import { NeoButton } from './NeoButton';

interface HeaderProps {
  roundNumber?: number;
  totalRounds?: number;
  totalScore?: number;
  locationName?: string;
  gameStatus?: string;
  onOpenApiKeyModal?: () => void;
  onRestart?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  roundNumber = 1,
  totalRounds = 5,
  totalScore = 0,
  locationName = 'Neighborhood',
  gameStatus = 'landing',
  onOpenApiKeyModal,
  onRestart,
}) => {
  const isPlaying = gameStatus === 'playing' || gameStatus === 'round_summary';

  return (
    <header className="sticky top-0 z-40 w-full px-4 py-3 bg-cream/90 backdrop-blur-md border-b-3 border-deep-black">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        
        {/* Brand / Logo */}
        <div 
          onClick={onRestart}
          className="flex items-center gap-2 cursor-pointer group"
        >
          <div className="w-10 h-10 rounded-full bg-acid-green neo-border flex items-center justify-center shadow-neo-sm group-hover:rotate-12 transition-transform">
            <Compass className="w-6 h-6 text-deep-black" />
          </div>
          <div>
            <h1 className="font-display font-black text-2xl tracking-wider text-deep-black flex items-center gap-1">
              GEO<span className="bg-bubblegum-pink px-2 py-0.5 rounded-full neo-border text-xs transform -rotate-2">LOCO</span>
              <Sparkles className="w-4 h-4 text-acid-green fill-acid-green animate-starburst inline" />
            </h1>
            <p className="text-[10px] font-extrabold uppercase tracking-widest text-neutral-600 -mt-1">
              Neighborhood GeoGuessr
            </p>
          </div>
        </div>

        {/* HUD Controls during gameplay */}
        {isPlaying ? (
          <div className="flex items-center gap-3">
            {/* Round Pill */}
            <div className="px-4 py-1.5 rounded-full bg-white neo-border shadow-neo-sm flex items-center gap-2">
              <span className="text-xs font-bold text-neutral-500 uppercase">Round</span>
              <span className="font-display font-black text-lg text-deep-black">
                {roundNumber}<span className="text-sm font-semibold text-neutral-400">/{totalRounds}</span>
              </span>
            </div>

            {/* Score Pill */}
            <div className="px-4 py-1.5 rounded-full bg-acid-green neo-border shadow-neo-sm flex items-center gap-2">
              <span className="text-xs font-bold text-deep-black/70 uppercase">Score</span>
              <span className="font-display font-black text-lg text-deep-black tracking-tight">
                {totalScore.toLocaleString()} <span className="text-xs">PTS</span>
              </span>
            </div>

            {/* Location Pill */}
            <div className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-bubblegum-pink neo-border shadow-neo-sm text-xs font-black truncate max-w-[200px]">
              <MapPin className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{locationName}</span>
            </div>

            {/* Restart Button */}
            {onRestart && (
              <button
                onClick={onRestart}
                title="Restart Game"
                className="w-9 h-9 rounded-full bg-white neo-border flex items-center justify-center hover:bg-neutral-100 active:translate-y-0.5 shadow-neo-sm"
              >
                <RefreshCw className="w-4 h-4 text-deep-black" />
              </button>
            )}
          </div>
        ) : (
          <div className="flex items-center gap-3">
            {onOpenApiKeyModal && (
              <button
                onClick={onOpenApiKeyModal}
                className="px-3.5 py-1.5 rounded-full bg-white neo-border text-xs font-extrabold flex items-center gap-1.5 shadow-neo-sm hover:bg-neutral-100 transition-all"
              >
                <Key className="w-3.5 h-3.5 text-amber-500" />
                <span>API Config</span>
              </button>
            )}
          </div>
        )}
      </div>
    </header>
  );
};
