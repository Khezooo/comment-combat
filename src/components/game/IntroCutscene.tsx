import { useState, useEffect } from 'react';
import pixelworldBg from '@/assets/backgrounds/pixelworld.png';
import portalGif from '@/assets/effects/portal.gif';
import gonWalkSprite from '@/assets/sprites/gon-walk.gif';

interface IntroCutsceneProps {
  onComplete: () => void;
}

export const IntroCutscene = ({ onComplete }: IntroCutsceneProps) => {
  const [phase, setPhase] = useState<'walking' | 'approaching' | 'sucked' | 'done'>('walking');
  const [gonX, setGonX] = useState(-100);
  const [portalScale, setPortalScale] = useState(1);
  const [gonScale, setGonScale] = useState(1);
  const [showText, setShowText] = useState(false);

  // Phase 1: Gon walks from left to center-ish
  useEffect(() => {
    if (phase === 'walking') {
      const walkInterval = setInterval(() => {
        setGonX((prev) => {
          if (prev >= 300) {
            clearInterval(walkInterval);
            setPhase('approaching');
            return prev;
          }
          return prev + 3;
        });
      }, 16);
      return () => clearInterval(walkInterval);
    }
  }, [phase]);

  // Phase 2: Gon notices portal and approaches
  useEffect(() => {
    if (phase === 'approaching') {
      setShowText(true);
      const timer = setTimeout(() => {
        setShowText(false);
        const approachInterval = setInterval(() => {
          setGonX((prev) => {
            if (prev >= 500) {
              clearInterval(approachInterval);
              setPhase('sucked');
              return prev;
            }
            return prev + 2;
          });
        }, 16);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [phase]);

  // Phase 3: Portal sucks Gon in
  useEffect(() => {
    if (phase === 'sucked') {
      const suckInterval = setInterval(() => {
        setGonX((prev) => prev + 8);
        setGonScale((prev) => Math.max(prev - 0.02, 0));
        setPortalScale((prev) => Math.min(prev + 0.01, 1.5));
      }, 16);

      const timer = setTimeout(() => {
        clearInterval(suckInterval);
        setPhase('done');
      }, 1500);

      return () => {
        clearInterval(suckInterval);
        clearTimeout(timer);
      };
    }
  }, [phase]);

  // Phase 4: Transition to game
  useEffect(() => {
    if (phase === 'done') {
      const timer = setTimeout(() => {
        onComplete();
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [phase, onComplete]);

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Pixel world background */}
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{
          backgroundImage: `url(${pixelworldBg})`,
          imageRendering: 'pixelated',
        }}
      />

      {/* Dark overlay for dramatic effect */}
      <div className="absolute inset-0 bg-black/20" />

      {/* Ground level container */}
      <div className="absolute inset-0 flex items-end justify-center pb-16">
        {/* Gon walking */}
        <div
          className="absolute transition-transform duration-100"
          style={{
            left: gonX,
            bottom: '15%',
            transform: `scale(${gonScale})`,
            opacity: gonScale > 0.1 ? 1 : 0,
          }}
        >
          <img
            src={gonWalkSprite}
            alt="Gon walking"
            className="w-32 h-32 object-contain drop-shadow-lg"
            style={{ 
              imageRendering: 'pixelated',
            }}
          />
        </div>

        {/* Portal on the right */}
        <div
          className="absolute right-[20%] bottom-[15%] transition-transform duration-300"
          style={{
            transform: `scale(${portalScale})`,
          }}
        >
          <img
            src={portalGif}
            alt="Portal"
            className="w-48 h-48 object-contain drop-shadow-2xl"
            style={{ imageRendering: 'pixelated' }}
          />
        </div>
      </div>

      {/* Story text */}
      {showText && (
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 z-20 animate-fade-in">
          <div className="bg-card/90 backdrop-blur-sm px-6 py-4 rounded-xl border border-border max-w-md text-center">
            <p className="text-foreground font-medium">
              "What's that strange light...?"
            </p>
          </div>
        </div>
      )}

      {/* Flash effect when sucked */}
      {phase === 'done' && (
        <div className="absolute inset-0 bg-white animate-pulse z-30" />
      )}

      {/* Skip button */}
      <button
        onClick={onComplete}
        className="absolute bottom-8 right-8 z-40 px-4 py-2 bg-card/80 backdrop-blur-sm rounded-lg border border-border text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        Skip →
      </button>
    </div>
  );
};
