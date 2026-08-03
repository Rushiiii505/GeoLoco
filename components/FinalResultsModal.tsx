'use client';

import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Trophy, RotateCcw, Share2, Sparkles, MapPin, CheckCircle } from 'lucide-react';
import { RoundResult } from '@/lib/types';
import { formatDistance, getPerformanceTitle } from '@/lib/geoAlgorithm';
import { NeoButton } from './NeoButton';

interface FinalResultsModalProps {
  isOpen: boolean;
  results: RoundResult[];
  totalScore: number;
  locationName: string;
  onPlayAgain: () => void;
}

export const FinalResultsModal: React.FC<FinalResultsModalProps> = ({
  isOpen,
  results,
  totalScore,
  locationName,
  onPlayAgain,
}) => {
  useEffect(() => {
    if (isOpen) {
      // Fire Y2K Neo-Pop Confetti
      try {
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#CCFF00', '#FFB2E6', '#111111', '#FFE600', '#00E5FF'],
        });
      } catch (err) {
        console.warn('Confetti error:', err);
      }
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const performance = getPerformanceTitle(totalScore);

  const handleShare = () => {
    const shareText = `🗺️ I scored ${totalScore.toLocaleString()}/25,000 in GeoLoco in ${locationName}! Rank: ${performance.title}. Can you beat me in your neighborhood?`;
    if (navigator.share) {
      navigator.share({ title: 'GeoLoco Score', text: shareText, url: window.location.href }).catch(() => {});
    } else {
      navigator.clipboard.writeText(shareText);
      alert('Score copied to clipboard! Share with friends 🚀');
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-deep-black/80 backdrop-blur-md overflow-y-auto">
        <motion.div
          initial={{ scale: 0.8, opacity: 0, y: 40 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.8, opacity: 0, y: 40 }}
          className="relative w-full max-w-2xl bg-cream neo-box-lg rounded-3xl p-6 md:p-8 overflow-hidden my-8"
        >
          {/* Header Banner */}
          <div className="text-center relative mb-6">
            <Sparkles className="w-8 h-8 text-acid-green absolute top-0 left-6 animate-starburst" />
            <Sparkles className="w-8 h-8 text-bubblegum-pink absolute top-0 right-6 animate-starburst" />
            
            <span className="px-4 py-1 rounded-full bg-bubblegum-pink neo-border text-xs font-black uppercase text-deep-black inline-block mb-2 shadow-neo-sm">
              GAME COMPLETED • 5 ROUNDS
            </span>

            <h2 className="font-display font-black text-3xl md:text-5xl text-deep-black uppercase tracking-tight">
              {performance.title}
            </h2>

            <p className="text-sm font-bold text-neutral-700 italic mt-1 max-w-md mx-auto">
              "{performance.quote}"
            </p>
          </div>

          {/* Total Score Box */}
          <div className="p-6 bg-acid-green neo-border rounded-3xl text-center shadow-neo mb-6">
            <span className="text-xs font-black uppercase tracking-widest text-deep-black/70 flex items-center justify-center gap-1.5">
              <Trophy className="w-4 h-4 text-deep-black" /> FINAL SCOREBOARD
            </span>
            <div className="font-display font-black text-5xl md:text-6xl text-deep-black tracking-tight mt-1">
              {totalScore.toLocaleString()}{' '}
              <span className="text-2xl md:text-3xl font-extrabold text-deep-black/60">/ 25,000</span>
            </div>
            <p className="text-xs font-extrabold text-deep-black/80 mt-1">
              📍 Location: {locationName}
            </p>
          </div>

          {/* Round Breakdown */}
          <div className="mb-6">
            <h4 className="text-xs font-black uppercase text-deep-black tracking-wider mb-3">
              Round Breakdown
            </h4>
            <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
              {results.map((res, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-3 bg-white neo-border rounded-2xl shadow-neo-sm"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-7 h-7 rounded-full bg-bubblegum-pink neo-border flex items-center justify-center font-display font-black text-xs">
                      {res.roundNumber}
                    </span>
                    <div>
                      <div className="text-xs font-extrabold text-deep-black">
                        Round {res.roundNumber}
                      </div>
                      <div className="text-[11px] font-bold text-neutral-500">
                        Off by {formatDistance(res.distanceMeters)}
                      </div>
                    </div>
                  </div>

                  <div className="font-display font-black text-base text-deep-black">
                    +{res.score.toLocaleString()} <span className="text-xs font-bold">PTS</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
            <NeoButton
              variant="white"
              size="md"
              onClick={handleShare}
              icon={<Share2 className="w-4 h-4" />}
            >
              SHARE RESULT
            </NeoButton>
            <NeoButton
              variant="acid"
              size="md"
              onClick={onPlayAgain}
              icon={<RotateCcw className="w-4 h-4" />}
            >
              PLAY AGAIN
            </NeoButton>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
