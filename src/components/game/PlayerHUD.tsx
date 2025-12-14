import { Player } from '@/types/game';
import { Heart, Sword, Star } from 'lucide-react';

interface PlayerHUDProps {
  player: Player;
}

export const PlayerHUD = ({ player }: PlayerHUDProps) => {
  const healthPercent = (player.health / player.maxHealth) * 100;
  const xpPercent = (player.xp / player.xpToNext) * 100;

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-card/95 backdrop-blur-sm border-t border-border p-4 z-50">
      <div className="max-w-lg mx-auto space-y-3">
        {/* Health Bar */}
        <div className="flex items-center gap-3">
          <Heart className="w-5 h-5 text-destructive fill-destructive" />
          <div className="flex-1 h-4 bg-muted rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-destructive to-health transition-all duration-300"
              style={{ width: `${healthPercent}%` }}
            />
          </div>
          <span className="text-sm font-mono w-16 text-right">
            {player.health}/{player.maxHealth}
          </span>
        </div>

        {/* XP Bar */}
        <div className="flex items-center gap-3">
          <Star className="w-5 h-5 text-xp fill-xp" />
          <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
            <div
              className="h-full bg-xp transition-all duration-300"
              style={{ width: `${xpPercent}%` }}
            />
          </div>
          <span className="text-xs font-mono w-16 text-right text-muted-foreground">
            {player.xp}/{player.xpToNext}
          </span>
        </div>

        {/* Stats */}
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center gap-2">
            <span className="text-muted-foreground">Level</span>
            <span className="font-bold text-primary">{player.level}</span>
          </div>
          <div className="flex items-center gap-2">
            <Sword className="w-4 h-4 text-primary" />
            <span className="font-bold">{player.attackPower}</span>
            <span className="text-muted-foreground">ATK</span>
          </div>
        </div>
      </div>
    </div>
  );
};
