'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useJsApiLoader } from '@react-google-maps/api';
import { 
  Navigation, 
  MapPin, 
  Sparkles, 
  Play, 
  Compass, 
  CheckCircle2, 
  Map, 
  Zap, 
  ShieldCheck,
  AlertTriangle,
  LocateFixed
} from 'lucide-react';
import { Header } from '@/components/Header';
import { NeoButton } from '@/components/NeoButton';
import { GameEngine } from '@/components/GameEngine';
import { MapWidget } from '@/components/MapWidget';
import { RoundSummaryModal } from '@/components/RoundSummaryModal';
import { FinalResultsModal } from '@/components/FinalResultsModal';
import { ApiKeyModal } from '@/components/ApiKeyModal';
import { 
  LatLng, 
  RoundTarget, 
  RoundResult, 
  GameStatus, 
  DEMO_PRESETS, 
  PresetLocation 
} from '@/lib/types';
import { 
  generateValidPanoramas, 
  calculateRoundScore 
} from '@/lib/geoAlgorithm';

// Global libraries required by Google Maps loader
const LIBRARIES: ('maps' | 'geometry' | 'places')[] = ['maps', 'geometry'];

// Default Fallback Coordinate: MIT-WPU Campus / Kothrud, Pune, India
const DEFAULT_CENTER: LatLng = { lat: 18.5074, lng: 73.8158 };

export default function Home() {
  // API Key State (from ENV or user custom key input)
  const [apiKey, setApiKey] = useState<string>(
    process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || ''
  );
  const [isApiKeyModalOpen, setIsApiKeyModalOpen] = useState<boolean>(false);

  // Load Google Maps API Script
  const { isLoaded, loadError } = useJsApiLoader({
    googleMapsApiKey: apiKey,
    libraries: LIBRARIES,
  });

  // Game Engine State
  const [gameStatus, setGameStatus] = useState<GameStatus>('landing');
  const [userLocation, setUserLocation] = useState<LatLng>(DEFAULT_CENTER);
  const [locationName, setLocationName] = useState<string>('MIT-WPU / Kothrud, Pune');
  const [selectedPreset, setSelectedPreset] = useState<PresetLocation>(DEMO_PRESETS[0]);
  
  const [rounds, setRounds] = useState<RoundTarget[]>([]);
  const [currentRoundIndex, setCurrentRoundIndex] = useState<number>(0);
  const [roundResults, setRoundResults] = useState<RoundResult[]>([]);
  const [currentRoundResult, setCurrentRoundResult] = useState<RoundResult | null>(null);

  const [loadingProgress, setLoadingProgress] = useState<{ found: number; total: number }>({ found: 0, total: 5 });
  const [locationError, setLocationError] = useState<string | null>(null);
  const [mapLayoutMode, setMapLayoutMode] = useState<'compact' | 'large' | 'split'>('compact');

  // Request HTML5 Geolocation
  const handleRequestLocation = useCallback(() => {
    setGameStatus('locating');
    setLocationError(null);

    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const coords: LatLng = {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          };
          setUserLocation(coords);
          setLocationName('Your Neighborhood');
          startGameWithLocation(coords, 'Your Neighborhood');
        },
        (error) => {
          console.warn('Geolocation permission denied or timed out:', error);
          setLocationError('Location permission denied. Using neighborhood fallback preset!');
          // Fall back to current selected preset (Pune)
          startGameWithLocation(selectedPreset.center, selectedPreset.name);
        },
        { enableHighAccuracy: true, timeout: 8000 }
      );
    } else {
      setLocationError('Geolocation not supported by browser. Using fallback preset!');
      startGameWithLocation(selectedPreset.center, selectedPreset.name);
    }
  }, [selectedPreset]);

  // Start game with specified center coordinate
  const startGameWithLocation = async (center: LatLng, name: string) => {
    setUserLocation(center);
    setLocationName(name);
    setGameStatus('generating');
    setRounds([]);
    setRoundResults([]);
    setCurrentRoundIndex(0);
    setLoadingProgress({ found: 0, total: 5 });

    if (typeof google === 'undefined' || !google.maps) {
      console.warn('Google Maps API not loaded yet.');
      return;
    }

    try {
      const svService = new google.maps.StreetViewService();
      const validTargets = await generateValidPanoramas(
        svService,
        center,
        selectedPreset.radiusKm || 3.0,
        5,
        (found, total) => {
          setLoadingProgress({ found, total });
        }
      );

      setRounds(validTargets);
      setGameStatus('playing');
    } catch (err) {
      console.error('Error generating panoramas:', err);
      // Create fallback round targets
      const fallbackTargets: RoundTarget[] = [1, 2, 3, 4, 5].map((id) => ({
        id,
        location: {
          lat: center.lat + (Math.random() - 0.5) * 0.015,
          lng: center.lng + (Math.random() - 0.5) * 0.015,
        },
        locationName: `Spot #${id}`,
      }));
      setRounds(fallbackTargets);
      setGameStatus('playing');
    }
  };

  // Handle User Guess submission
  const handleMakeGuess = (guessLocation: LatLng) => {
    if (currentRoundIndex >= rounds.length) return;

    const targetLocation = rounds[currentRoundIndex].location;
    const { distanceMeters, score } = calculateRoundScore(guessLocation, targetLocation);

    const result: RoundResult = {
      roundNumber: currentRoundIndex + 1,
      target: targetLocation,
      guess: guessLocation,
      distanceMeters,
      score,
    };

    setCurrentRoundResult(result);
    setRoundResults((prev) => [...prev, result]);
    setGameStatus('round_summary');
  };

  // Advance to next round or end game
  const handleNextRound = () => {
    if (currentRoundIndex + 1 < rounds.length) {
      setCurrentRoundIndex((prev) => prev + 1);
      setCurrentRoundResult(null);
      setGameStatus('playing');
    } else {
      setGameStatus('game_over');
    }
  };

  // Reset & restart game
  const handleRestart = () => {
    setGameStatus('landing');
    setRounds([]);
    setRoundResults([]);
    setCurrentRoundIndex(0);
    setCurrentRoundResult(null);
  };

  const totalScore = roundResults.reduce((acc, r) => acc + r.score, 0);

  return (
    <main className="min-h-screen bg-cream flex flex-col font-sans selection:bg-bubblegum-pink selection:text-deep-black">
      
      {/* Top Header */}
      <Header
        roundNumber={currentRoundIndex + 1}
        totalRounds={rounds.length || 5}
        totalScore={totalScore}
        locationName={locationName}
        gameStatus={gameStatus}
        onOpenApiKeyModal={() => setIsApiKeyModalOpen(true)}
        onRestart={handleRestart}
      />

      {/* LANDING PAGE VIEW */}
      {gameStatus === 'landing' && (
        <div className="flex-1 flex flex-col items-center justify-center relative overflow-hidden">
          
          {/* Pink Grid Background Hero Section */}
          <div className="w-full bg-pink-grid border-b-3 border-deep-black py-16 px-4 relative overflow-hidden flex flex-col items-center justify-center">
            
            {/* Y2K Floating Starburst Icons */}
            <Sparkles className="w-12 h-12 text-acid-green absolute top-8 left-8 md:left-24 animate-starburst pointer-events-none" />
            <Sparkles className="w-10 h-10 text-cream absolute bottom-8 right-8 md:right-24 animate-starburst pointer-events-none" />
            
            <div className="max-w-4xl mx-auto text-center relative z-10">
              
              {/* Badge */}
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-acid-green neo-border shadow-neo mb-6 transform -rotate-1">
                <Compass className="w-4 h-4 text-deep-black animate-spin-slow" />
                <span className="text-xs font-black uppercase text-deep-black tracking-wider">
                  HYPER-LOCAL GEOGUESSR MINI-GAME
                </span>
              </div>

              {/* Title Header */}
              <h1 className="font-display font-black text-5xl md:text-7xl lg:text-8xl text-deep-black tracking-tight leading-none uppercase drop-shadow-[4px_4px_0px_#FFFFFF]">
                DROP INTO <br />
                <span className="bg-cream px-4 py-1 rounded-3xl neo-border inline-block transform rotate-1 mt-2">
                  YOUR HOOD ✨
                </span>
              </h1>

              <p className="mt-6 text-base md:text-xl font-black text-deep-black max-w-2xl mx-auto leading-relaxed bg-cream/90 backdrop-blur-md p-4 rounded-2xl neo-border shadow-neo-sm">
                No random spots in remote deserts! GeoLoco drops you in <span className="underline decoration-acid-green decoration-4">360° Street View panoramas strictly within 2-5km</span> of your current location. Guess your own neighborhood!
              </p>

              {/* CTA Action Buttons */}
              <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
                <NeoButton
                  variant="acid"
                  size="lg"
                  onClick={handleRequestLocation}
                  icon={<LocateFixed className="w-6 h-6 text-deep-black animate-pulse" />}
                  className="animate-pulse-glow"
                >
                  START EXPLORING NEAR ME
                </NeoButton>

                <button
                  onClick={() => startGameWithLocation(selectedPreset.center, selectedPreset.name)}
                  className="px-6 py-4 rounded-full bg-cream neo-border shadow-neo text-sm font-black text-deep-black hover:bg-white active:translate-y-0.5"
                >
                  TRY DEMO LOCATION
                </button>
              </div>

              {locationError && (
                <div className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-neo-yellow neo-border rounded-full text-xs font-extrabold text-deep-black">
                  <AlertTriangle className="w-4 h-4 text-deep-black" />
                  <span>{locationError}</span>
                </div>
              )}
            </div>
          </div>

          {/* Preset Neighborhood Selector Section */}
          <div className="w-full max-w-5xl mx-auto py-12 px-4">
            <div className="text-center mb-8">
              <span className="text-xs font-black uppercase text-neutral-500 tracking-widest">
                PRESET LOCATIONS (PUNE DEMO REGIONS)
              </span>
              <h3 className="font-display font-black text-2xl md:text-3xl text-deep-black uppercase mt-1">
                Choose a Neighborhood to Explore
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {DEMO_PRESETS.map((preset) => {
                const isSelected = selectedPreset.id === preset.id;
                return (
                  <div
                    key={preset.id}
                    onClick={() => setSelectedPreset(preset)}
                    className={`
                      cursor-pointer rounded-3xl p-5 neo-border transition-all duration-200
                      ${isSelected ? 'bg-acid-green shadow-neo-lg scale-105' : 'bg-white shadow-neo hover:bg-neutral-50'}
                    `}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <MapPin className={`w-5 h-5 ${isSelected ? 'text-deep-black' : 'text-neutral-500'}`} />
                      <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-cream neo-border-2">
                        {preset.radiusKm}km Radius
                      </span>
                    </div>
                    <h4 className="font-display font-black text-lg text-deep-black leading-tight">
                      {preset.name}
                    </h4>
                    <p className="text-xs font-bold text-neutral-700 mt-1">
                      {preset.subtitle}
                    </p>
                    <div className="mt-4 pt-3 border-t neo-border-2 border-neutral-300 flex items-center justify-between text-xs font-black text-deep-black">
                      <span>Launch Map</span>
                      <Play className="w-3.5 h-3.5 fill-current" />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Feature Highlights Grid */}
          <div className="w-full bg-cream border-t-3 border-deep-black py-12 px-4">
            <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6">
              
              <div className="p-6 bg-white neo-box rounded-3xl">
                <div className="w-12 h-12 rounded-full bg-bubblegum-pink neo-border flex items-center justify-center mb-4 shadow-neo-sm">
                  <Navigation className="w-6 h-6 text-deep-black" />
                </div>
                <h4 className="font-display font-black text-xl text-deep-black uppercase">
                  HTML5 Geolocation
                </h4>
                <p className="text-xs font-bold text-neutral-600 mt-2 leading-relaxed">
                  Pinpoints your latitude and longitude to construct a customized 2-5km local mini-game around your exact location.
                </p>
              </div>

              <div className="p-6 bg-white neo-box rounded-3xl">
                <div className="w-12 h-12 rounded-full bg-acid-green neo-border flex items-center justify-center mb-4 shadow-neo-sm">
                  <ShieldCheck className="w-6 h-6 text-deep-black" />
                </div>
                <h4 className="font-display font-black text-xl text-deep-black uppercase">
                  Anti-Cheat Panoramas
                </h4>
                <p className="text-xs font-bold text-neutral-600 mt-2 leading-relaxed">
                  Google Street View UI controls and street name labels are hidden so you have to rely purely on visual neighborhood clues!
                </p>
              </div>

              <div className="p-6 bg-white neo-box rounded-3xl">
                <div className="w-12 h-12 rounded-full bg-neo-yellow neo-border flex items-center justify-center mb-4 shadow-neo-sm">
                  <Zap className="w-6 h-6 text-deep-black" />
                </div>
                <h4 className="font-display font-black text-xl text-deep-black uppercase">
                  Precision Scoring
                </h4>
                <p className="text-xs font-bold text-neutral-600 mt-2 leading-relaxed">
                  Uses spherical spherical geometry to calculate exact distance off-target and award up to 5,000 pts per round.
                </p>
              </div>

            </div>
          </div>

        </div>
      )}

      {/* GENERATING / LOADING STATE */}
      {gameStatus === 'generating' && (
        <div className="flex-1 flex flex-col items-center justify-center bg-pink-grid p-6 text-center">
          <div className="bg-cream neo-box-lg rounded-3xl p-8 max-w-md w-full flex flex-col items-center">
            <div className="w-20 h-20 rounded-full bg-acid-green neo-border flex items-center justify-center shadow-neo mb-6 animate-bounce-gentle">
              <Compass className="w-12 h-12 text-deep-black animate-spin-slow" />
            </div>
            
            <h2 className="font-display font-black text-3xl text-deep-black uppercase">
              SCANNING NEIGHBORHOOD
            </h2>
            
            <p className="text-sm font-bold text-neutral-700 mt-2">
              Validating Street View panoramas near <span className="font-black text-deep-black">{locationName}</span>...
            </p>

            {/* Progress Bar */}
            <div className="w-full bg-neutral-200 neo-border rounded-full h-6 mt-6 overflow-hidden relative">
              <div
                className="bg-acid-green h-full transition-all duration-300 ease-out"
                style={{ width: `${(loadingProgress.found / loadingProgress.total) * 100}%` }}
              />
              <span className="absolute inset-0 flex items-center justify-center text-xs font-black text-deep-black">
                {loadingProgress.found} / {loadingProgress.total} Panoramas Locked
              </span>
            </div>
          </div>
        </div>
      )}

      {/* GAMEPLAY VIEW */}
      {(gameStatus === 'playing' || gameStatus === 'round_summary' || gameStatus === 'game_over') && rounds.length > 0 && (
        <div className={`relative flex-1 w-full h-[calc(100vh-68px)] transition-all duration-300 flex ${mapLayoutMode === 'split' ? 'flex-col md:flex-row' : 'flex-col'}`}>
          {/* Main 360 Street View Container */}
          <div className={`relative h-full transition-all duration-300 ${mapLayoutMode === 'split' ? 'w-full md:w-1/2 h-[50vh] md:h-full shrink-0' : 'w-full h-full'}`}>
            <GameEngine
              targetLocation={rounds[currentRoundIndex]?.location || userLocation}
              panoId={rounds[currentRoundIndex]?.panoId}
              roundNumber={currentRoundIndex + 1}
              isLoaded={isLoaded}
            />
          </div>

          {/* Interactive Guess Map Widget */}
          <MapWidget
            center={userLocation}
            isLoaded={isLoaded}
            onMakeGuess={handleMakeGuess}
            disabled={gameStatus !== 'playing'}
            layoutMode={mapLayoutMode}
            onChangeLayoutMode={setMapLayoutMode}
          />

          {/* Round Summary Modal */}
          <RoundSummaryModal
            isOpen={gameStatus === 'round_summary'}
            result={currentRoundResult}
            roundNumber={currentRoundIndex + 1}
            totalRounds={rounds.length}
            onNextRound={handleNextRound}
            isLoaded={isLoaded}
          />

          {/* Final Results Modal */}
          <FinalResultsModal
            isOpen={gameStatus === 'game_over'}
            results={roundResults}
            totalScore={totalScore}
            locationName={locationName}
            onPlayAgain={handleRestart}
          />
        </div>
      )}

      {/* API Key Modal */}
      <ApiKeyModal
        isOpen={isApiKeyModalOpen}
        onClose={() => setIsApiKeyModalOpen(false)}
        apiKey={apiKey}
        onSaveKey={(key) => setApiKey(key)}
      />

    </main>
  );
}
