import { Button } from '@/components/ui/button';
import { Heart, RotateCcw, Home } from 'lucide-react';

interface DefeatScreenProps {
  onRetry: () => void;
  onExit: () => void;
}

export const DefeatScreen = ({ onRetry, onExit }: DefeatScreenProps) => {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6">
      <div className="max-w-sm w-full text-center space-y-8">
        {/* Broken Heart */}
        <div className="relative inline-block">
          <div className="w-32 h-32 rounded-full bg-destructive/20 flex items-center justify-center enemy-glow mx-auto">
            <Heart className="w-16 h-16 text-destructive" />
          </div>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-4xl">
            💔
          </div>
        </div>

        {/* Title */}
        <div className="space-y-2">
          <h1 className="text-3xl font-bold text-destructive">OVERWHELMED</h1>
          <p className="text-muted-foreground">
            The negativity was too strong this time. But don't give up!
          </p>
        </div>

        {/* Encouragement */}
        <div className="bg-card rounded-2xl p-6 border border-border">
          <p className="text-foreground/80 italic">
            "Remember: every kind word is a shield, every supportive comment is a sword. 
            You're stronger than the trolls!"
          </p>
        </div>

        {/* Buttons */}
        <div className="space-y-3">
          <Button 
            onClick={onRetry}
            className="w-full py-6 text-lg gap-2"
            size="lg"
          >
            <RotateCcw className="w-5 h-5" />
            Try Again
          </Button>
          <Button 
            onClick={onExit}
            variant="outline"
            className="w-full py-6 text-lg gap-2"
            size="lg"
          >
            <Home className="w-5 h-5" />
            Back to Feed
          </Button>
        </div>
      </div>
    </div>
  );
};
