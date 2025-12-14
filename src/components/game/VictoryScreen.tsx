import { Level, Player } from '@/types/game';
import { Button } from '@/components/ui/button';
import { Trophy, Star, ArrowRight, Shield } from 'lucide-react';

interface VictoryScreenProps {
  level: Level;
  player: Player;
  xpGained: number;
  onContinue: () => void;
}

export const VictoryScreen = ({ level, player, xpGained, onContinue }: VictoryScreenProps) => {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6">
      <div className="max-w-sm w-full text-center space-y-8">
        {/* Trophy */}
        <div className="relative inline-block">
          <div className="w-32 h-32 rounded-full bg-health/20 flex items-center justify-center victory-glow mx-auto">
            <Trophy className="w-16 h-16 text-health" />
          </div>
          <div className="absolute -top-2 -right-2 text-4xl animate-bounce">🎉</div>
        </div>

        {/* Title */}
        <div className="space-y-2">
          <h1 className="text-3xl font-bold text-health">LEVEL CLEARED!</h1>
          <p className="text-muted-foreground">
            You protected <span className="text-primary font-semibold">{level.author}</span> from toxic comments!
          </p>
        </div>

        {/* Stats */}
        <div className="bg-card rounded-2xl p-6 space-y-4 border border-health/30">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Shield className="w-5 h-5 text-health" />
              <span className="text-muted-foreground">Enemies Defeated</span>
            </div>
            <span className="font-bold text-lg">{level.enemies.length}</span>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Star className="w-5 h-5 text-xp" />
              <span className="text-muted-foreground">XP Gained</span>
            </div>
            <span className="font-bold text-lg text-xp">+{xpGained}</span>
          </div>
          <div className="pt-4 border-t border-border">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Current Level</span>
              <span className="font-bold text-xl text-primary">{player.level}</span>
            </div>
          </div>
        </div>

        {/* Continue Button */}
        <Button 
          onClick={onContinue}
          className="w-full py-6 text-lg gap-2"
          size="lg"
        >
          Continue
          <ArrowRight className="w-5 h-5" />
        </Button>
      </div>
    </div>
  );
};
