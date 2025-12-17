import { Button } from '@/components/ui/button';
import { Shield, Sparkles } from 'lucide-react';
import gonWalkSprite from '@/assets/sprites/gon-walk.gif';

interface MainMenuProps {
  onStart: () => void;
}

export const MainMenu = ({ onStart }: MainMenuProps) => {
  return (
    <div className="min-h-screen bg-gradient-to-b from-background via-card to-background flex flex-col items-center justify-center p-8 relative overflow-hidden">
      {/* Background effects */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,hsl(var(--primary)/0.1),transparent_70%)]" />
      
      {/* Floating particles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(15)].map((_, i) => (
          <div
            key={i}
            className="absolute w-2 h-2 bg-primary/30 rounded-full animate-pulse"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 2}s`,
              animationDuration: `${2 + Math.random() * 2}s`,
            }}
          />
        ))}
      </div>

      {/* Title */}
      <div className="z-10 text-center mb-8">
        <div className="flex items-center justify-center gap-3 mb-4">
          <Shield className="w-12 h-12 text-primary animate-pulse" />
          <h1 className="text-5xl md:text-7xl font-bold bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent animate-pulse">
            Nen Guardians
          </h1>
          <Sparkles className="w-12 h-12 text-accent animate-pulse" />
        </div>
        <p className="text-lg text-muted-foreground max-w-md mx-auto">
          Defend social media from toxic comments using the power of Nen!
        </p>
      </div>

      {/* Gon sprite */}
      <div className="z-10 mb-8">
        <img
          src={gonWalkSprite}
          alt="Gon"
          className="w-40 h-40 object-contain drop-shadow-lg"
          style={{ imageRendering: 'pixelated' }}
        />
      </div>

      {/* Start button */}
      <Button
        onClick={onStart}
        size="lg"
        className="z-10 text-xl px-12 py-8 bg-gradient-to-r from-primary to-accent hover:from-primary/80 hover:to-accent/80 transition-all duration-300 shadow-lg hover:shadow-primary/30 hover:scale-105"
      >
        Start Game
      </Button>

      {/* Instructions */}
      <div className="z-10 mt-8 text-center">
        <p className="text-sm text-muted-foreground">
          Press <span className="font-bold text-primary">Start Game</span> to begin your adventure
        </p>
      </div>
    </div>
  );
};
