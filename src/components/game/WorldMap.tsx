import { useEffect, useRef, useCallback } from 'react';
import { Player, Level } from '@/types/game';
import gonSprite from '@/assets/sprites/gon.png';

interface WorldMapProps {
  player: Player;
  levels: Level[];
  onMove: (position: { x: number; y: number }) => void;
  onEnterLevel: (level: Level) => void;
}

export const WorldMap = ({ player, levels, onMove, onEnterLevel }: WorldMapProps) => {
  const keysPressed = useRef<Set<string>>(new Set());
  const animationFrame = useRef<number>();

  const checkLevelCollision = useCallback((x: number, y: number) => {
    for (const level of levels) {
      if (!level.unlocked) continue;
      const dx = Math.abs(x - level.worldPosition.x);
      const dy = Math.abs(y - level.worldPosition.y);
      if (dx < 60 && dy < 60) {
        return level;
      }
    }
    return null;
  }, [levels]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      if (['w', 'a', 's', 'd', ' '].includes(key)) {
        e.preventDefault();
        keysPressed.current.add(key);
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      keysPressed.current.delete(e.key.toLowerCase());
    };

    const gameLoop = () => {
      let newX = player.position.x;
      let newY = player.position.y;
      const speed = 5;

      if (keysPressed.current.has('w')) newY -= speed;
      if (keysPressed.current.has('s')) newY += speed;
      if (keysPressed.current.has('a')) newX -= speed;
      if (keysPressed.current.has('d')) newX += speed;

      // Clamp to bounds
      newX = Math.max(40, Math.min(760, newX));
      newY = Math.max(40, Math.min(460, newY));

      if (newX !== player.position.x || newY !== player.position.y) {
        onMove({ x: newX, y: newY });
      }

      // Check for level entry with space
      if (keysPressed.current.has(' ')) {
        const level = checkLevelCollision(player.position.x, player.position.y);
        if (level) {
          keysPressed.current.delete(' ');
          onEnterLevel(level);
        }
      }

      animationFrame.current = requestAnimationFrame(gameLoop);
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    animationFrame.current = requestAnimationFrame(gameLoop);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      if (animationFrame.current) cancelAnimationFrame(animationFrame.current);
    };
  }, [player.position, onMove, checkLevelCollision, onEnterLevel]);

  const nearLevel = checkLevelCollision(player.position.x, player.position.y);

  return (
    <div className="relative w-full h-[500px] bg-gradient-to-br from-secondary via-background to-muted rounded-xl overflow-hidden border-2 border-primary/30">
      {/* Background grid pattern */}
      <div className="absolute inset-0 opacity-10">
        <div className="w-full h-full" style={{
          backgroundImage: 'radial-gradient(circle, hsl(var(--primary)) 1px, transparent 1px)',
          backgroundSize: '30px 30px'
        }} />
      </div>

      {/* Level markers */}
      {levels.map((level) => (
        <div
          key={level.id}
          className={`absolute transform -translate-x-1/2 -translate-y-1/2 transition-all duration-300 ${
            level.unlocked ? 'opacity-100' : 'opacity-40 grayscale'
          }`}
          style={{ left: level.worldPosition.x, top: level.worldPosition.y }}
        >
          <div className={`relative ${level.type === 'story' ? 'story-ring' : ''}`}>
            <div className={`w-16 h-16 rounded-full flex items-center justify-center text-2xl
              ${level.completed ? 'bg-health/20 border-2 border-health' : 'bg-card border-2 border-primary'}
              ${level.unlocked && !level.completed ? 'animate-pulse-glow' : ''}
            `}>
              {level.avatar}
            </div>
            {level.completed && (
              <div className="absolute -top-1 -right-1 w-5 h-5 bg-health rounded-full flex items-center justify-center text-xs">
                ✓
              </div>
            )}
          </div>
          <p className="text-xs text-center mt-1 text-muted-foreground">
            {level.author}
          </p>
        </div>
      ))}

      {/* Player character */}
      <div
        className="absolute transform -translate-x-1/2 -translate-y-1/2 transition-all duration-75"
        style={{ left: player.position.x, top: player.position.y }}
      >
        <img
          src={gonSprite}
          alt="Gon"
          className="w-16 h-16 object-contain animate-float"
        />
      </div>

      {/* Instructions */}
      <div className="absolute bottom-4 left-4 bg-card/90 backdrop-blur-sm rounded-lg px-4 py-2 border border-border">
        <p className="text-sm text-muted-foreground">
          <span className="text-primary font-bold">WASD</span> to move • 
          <span className="text-primary font-bold"> SPACE</span> to enter level
        </p>
      </div>

      {/* Level prompt */}
      {nearLevel && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-primary/90 backdrop-blur-sm rounded-lg px-6 py-3 animate-fade-in">
          <p className="text-primary-foreground font-bold text-center">
            Press SPACE to enter "{nearLevel.author}'s {nearLevel.type}"
          </p>
        </div>
      )}

      {/* Player HUD */}
      <div className="absolute top-4 right-4 bg-card/90 backdrop-blur-sm rounded-lg px-4 py-2 border border-border">
        <div className="flex items-center gap-4 text-sm">
          <span>❤️ {player.health}/{player.maxHealth}</span>
          <span>⚡ Lv.{player.level}</span>
          <span>✨ {player.xp}/{player.xpToNext} XP</span>
        </div>
      </div>
    </div>
  );
};
