import { Level, Player } from '@/types/game';
import { StoryBubble } from './StoryBubble';
import { PostCard } from './PostCard';
import { PlayerHUD } from './PlayerHUD';
import { Sparkles, Shield } from 'lucide-react';
import { useState, useEffect, useRef, useCallback } from 'react';
import gonWalkDown from '@/assets/sprites/gon-walk-down.gif';
import gonWalkUp from '@/assets/sprites/gon-walk-up.gif';
import gonWalkLeft from '@/assets/sprites/gon-walk-left.gif';
import gonWalkRight from '@/assets/sprites/gon-walk-right.gif';
import gonIdleDown from '@/assets/sprites/gon-idle-down.gif';
import gonIdleUp from '@/assets/sprites/gon-idle-up.gif';
import gonIdleLeft from '@/assets/sprites/gon-idle-left.gif';
import gonIdleRight from '@/assets/sprites/gon-idle-right.gif';

interface FeedScreenProps {
  levels: Level[];
  player: Player;
  onSelectLevel: (level: Level) => void;
}

export const FeedScreen = ({ levels, player, onSelectLevel }: FeedScreenProps) => {
  const stories = levels.filter((l) => l.type === 'story');
  const posts = levels.filter((l) => l.type === 'post');
  const completedCount = levels.filter((l) => l.completed).length;

  const [playerPos, setPlayerPos] = useState({ x: 50, y: 300 });
  const [direction, setDirection] = useState<'up' | 'down' | 'left' | 'right'>('down');
  const [isMoving, setIsMoving] = useState(false);
  const [nearLevel, setNearLevel] = useState<Level | null>(null);
  const keysPressed = useRef<Set<string>>(new Set());
  const containerRef = useRef<HTMLDivElement>(null);

  // Level positions on the feed (relative to container)
  const levelPositions = useRef<Map<number, { x: number; y: number; width: number; height: number }>>(new Map());

  const updateLevelPosition = useCallback((id: number, rect: DOMRect, containerRect: DOMRect) => {
    levelPositions.current.set(id, {
      x: rect.left - containerRect.left,
      y: rect.top - containerRect.top,
      width: rect.width,
      height: rect.height,
    });
  }, []);

  // Check collision with levels
  const checkCollision = useCallback(() => {
    const playerSize = 120;
    for (const level of levels) {
      const pos = levelPositions.current.get(level.id);
      if (!pos) continue;
      
      const isColliding = 
        playerPos.x < pos.x + pos.width &&
        playerPos.x + playerSize > pos.x &&
        playerPos.y < pos.y + pos.height &&
        playerPos.y + playerSize > pos.y;

      if (isColliding && level.unlocked) {
        setNearLevel(level);
        return;
      }
    }
    setNearLevel(null);
  }, [playerPos, levels]);

  useEffect(() => {
    checkCollision();
  }, [playerPos, checkCollision]);

  // Handle WASD movement
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      keysPressed.current.add(e.key.toLowerCase());
      if (e.key === 'Enter' && nearLevel) {
        onSelectLevel(nearLevel);
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      keysPressed.current.delete(e.key.toLowerCase());
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [nearLevel, onSelectLevel]);

  // Game loop for movement
  useEffect(() => {
    const speed = 6;
    let animationId: number;

    const gameLoop = () => {
      const container = containerRef.current;
      if (!container) {
        animationId = requestAnimationFrame(gameLoop);
        return;
      }

      const containerRect = container.getBoundingClientRect();
      const maxX = containerRect.width - 120;
      const maxY = containerRect.height - 120;

      const movingNow = keysPressed.current.size > 0;
      setIsMoving(movingNow);

      setPlayerPos((prev) => {
        let newX = prev.x;
        let newY = prev.y;

        if (keysPressed.current.has('w') || keysPressed.current.has('arrowup')) {
          newY -= speed;
          setDirection('up');
        }
        if (keysPressed.current.has('s') || keysPressed.current.has('arrowdown')) {
          newY += speed;
          setDirection('down');
        }
        if (keysPressed.current.has('a') || keysPressed.current.has('arrowleft')) {
          newX -= speed;
          setDirection('left');
        }
        if (keysPressed.current.has('d') || keysPressed.current.has('arrowright')) {
          newX += speed;
          setDirection('right');
        }

        newX = Math.max(0, Math.min(newX, maxX));
        newY = Math.max(0, Math.min(newY, maxY));

        return { x: newX, y: newY };
      });

      animationId = requestAnimationFrame(gameLoop);
    };

    animationId = requestAnimationFrame(gameLoop);
    return () => cancelAnimationFrame(animationId);
  }, []);

  // Update level positions on mount and resize
  useEffect(() => {
    const updatePositions = () => {
      const container = containerRef.current;
      if (!container) return;
      const containerRect = container.getBoundingClientRect();

      document.querySelectorAll('[data-level-id]').forEach((el) => {
        const id = parseInt(el.getAttribute('data-level-id') || '0');
        const rect = el.getBoundingClientRect();
        updateLevelPosition(id, rect, containerRect);
      });
    };

    updatePositions();
    window.addEventListener('resize', updatePositions);
    const timeout = setTimeout(updatePositions, 100);

    return () => {
      window.removeEventListener('resize', updatePositions);
      clearTimeout(timeout);
    };
  }, [updateLevelPosition, levels]);

  return (
    <div className="min-h-screen bg-background pb-36 relative overflow-hidden" ref={containerRef}>
      {/* Header */}
      <header className="sticky top-0 bg-card/95 backdrop-blur-sm border-b border-border z-40 p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Shield className="w-6 h-6 text-primary" />
            <h1 className="text-xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              Nen Guardians
            </h1>
          </div>
          <div className="flex items-center gap-2 px-3 py-1 bg-primary/20 rounded-full">
            <Sparkles className="w-4 h-4 text-primary" />
            <span className="text-sm font-semibold">{completedCount}/{levels.length}</span>
          </div>
        </div>
      </header>

      {/* Stories Row */}
      <div className="border-b border-border">
        <div className="flex gap-4 p-4 overflow-x-auto scrollbar-hide">
          {stories.map((level) => (
            <div key={level.id} data-level-id={level.id}>
              <StoryBubble
                level={level}
                onClick={() => level.unlocked && onSelectLevel(level)}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Feed Posts */}
      <div className="p-4 space-y-6">
        <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
          Posts Under Attack
        </h2>
        {posts.map((level) => (
          <div key={level.id} data-level-id={level.id}>
            <PostCard
              level={level}
              onClick={() => level.unlocked && onSelectLevel(level)}
            />
          </div>
        ))}
      </div>

      {/* Player Character */}
      <div 
        className="absolute z-50 pointer-events-none"
        style={{ 
          left: playerPos.x, 
          top: playerPos.y,
          width: 120,
          height: 120,
        }}
      >
        <img 
          key={`${direction}-${isMoving}`}
          src={isMoving 
            ? (direction === 'up' ? gonWalkUp : direction === 'down' ? gonWalkDown : direction === 'left' ? gonWalkLeft : gonWalkRight)
            : (direction === 'up' ? gonIdleUp : direction === 'down' ? gonIdleDown : direction === 'left' ? gonIdleLeft : gonIdleRight)
          } 
          alt="Player" 
          className="w-full h-full object-contain drop-shadow-lg"
          style={{ 
            imageRendering: 'pixelated',
          }}
        />
        {nearLevel && (
          <div className="absolute -top-8 left-1/2 -translate-x-1/2 whitespace-nowrap bg-primary text-primary-foreground px-2 py-1 rounded text-xs font-bold animate-bounce">
            Press ENTER
          </div>
        )}
      </div>

      {/* Movement instructions */}
      <div className="fixed bottom-36 left-4 bg-card/90 backdrop-blur-sm rounded-lg px-3 py-2 border border-border z-40">
        <p className="text-xs text-muted-foreground">
          <span className="font-bold text-primary">WASD</span> to move • <span className="font-bold text-primary">ENTER</span> to enter level
        </p>
      </div>

      <PlayerHUD player={player} />
    </div>
  );
};
