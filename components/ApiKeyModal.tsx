'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Key, CheckCircle2, AlertCircle, ExternalLink, X, ShieldAlert } from 'lucide-react';
import { NeoButton } from './NeoButton';

interface ApiKeyModalProps {
  isOpen: boolean;
  onClose: () => void;
  apiKey: string;
  onSaveKey: (key: string) => void;
}

export const ApiKeyModal: React.FC<ApiKeyModalProps> = ({
  isOpen,
  onClose,
  apiKey,
  onSaveKey,
}) => {
  const [inputKey, setInputKey] = useState(apiKey);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveKey(inputKey.trim());
    setSavedSuccess(true);
    setTimeout(() => {
      setSavedSuccess(false);
      onClose();
    }, 1000);
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-deep-black/60 backdrop-blur-sm">
        <motion.div
          initial={{ scale: 0.9, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: 20 }}
          className="relative w-full max-w-lg bg-cream neo-box-lg rounded-3xl p-6 md:p-8 overflow-hidden"
        >
          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 w-9 h-9 rounded-full bg-bubblegum-pink neo-border flex items-center justify-center shadow-neo-sm hover:rotate-90 transition-transform"
          >
            <X className="w-5 h-5 text-deep-black" />
          </button>

          {/* Modal Header */}
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-full bg-neo-yellow neo-border flex items-center justify-center shadow-neo-sm">
              <Key className="w-6 h-6 text-deep-black" />
            </div>
            <div>
              <h2 className="font-display font-black text-2xl text-deep-black uppercase tracking-wide">
                Google Maps API Setup
              </h2>
              <p className="text-xs font-bold text-neutral-600">
                Connect your key to render real 360° Street Views
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-extrabold uppercase text-deep-black mb-1">
                Google Maps API Key
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={inputKey}
                  onChange={(e) => setInputKey(e.target.value)}
                  placeholder="AIzaSy..."
                  className="w-full px-4 py-3 bg-white neo-border rounded-full font-mono text-sm focus:outline-none focus:ring-2 focus:ring-acid-green shadow-neo-sm"
                />
                {savedSuccess && (
                  <CheckCircle2 className="absolute right-4 top-3.5 w-5 h-5 text-emerald-500" />
                )}
              </div>
            </div>

            {/* Checklist of required Google APIs */}
            <div className="p-4 bg-bubblegum-pink/30 neo-border rounded-2xl space-y-2">
              <h4 className="text-xs font-black uppercase text-deep-black flex items-center gap-1.5">
                <ShieldAlert className="w-4 h-4 text-deep-black" />
                Required Cloud APIs to Enable:
              </h4>
              <ul className="text-xs font-bold space-y-1 text-neutral-800 list-disc list-inside">
                <li><span className="font-black">Maps JavaScript API</span> (interactive maps)</li>
                <li><span className="font-black">Street View Static / Service API</span> (panoramas)</li>
                <li><span className="font-black">Geometry Library</span> (distance calculation)</li>
              </ul>
              <a
                href="https://console.cloud.google.com/google/maps-apis/overview"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-[11px] font-black text-deep-black underline mt-1 hover:text-neutral-700"
              >
                Get API Key from Google Cloud Console <ExternalLink className="w-3 h-3" />
              </a>
            </div>

            <div className="pt-2 flex items-center justify-end gap-3">
              <NeoButton
                type="button"
                variant="white"
                size="sm"
                onClick={onClose}
              >
                Cancel
              </NeoButton>
              <NeoButton
                type="submit"
                variant="acid"
                size="sm"
                icon={savedSuccess ? <CheckCircle2 className="w-4 h-4" /> : null}
              >
                {savedSuccess ? 'Saved!' : 'Save & Explore'}
              </NeoButton>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
