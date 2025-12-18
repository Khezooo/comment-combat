import { Level } from '@/types/game';
import { Lock } from 'lucide-react';

interface StoryBubbleProps {
  level: Level;
  onClick: () => void;
}

export const StoryBubble = ({ level, onClick }: StoryBubbleProps) => {
  const isAccessible = level.unlocked;

  return (
    <button
      onClick={onClick}
      disabled={!isAccessible}
      className={`flex flex-col items-center gap-2 transition-all duration-300 ${
        isAccessible 
          ? 'hover:scale-110 cursor-pointer' 
          : 'opacity-50 cursor-not-allowed'
      }`}
    >
      <div className={`relative ${isAccessible && !level.completed ? 'story-ring' : ''}`}>
        <div
          className={`w-16 h-16 rounded-full flex items-center justify-center text-2xl
            ${level.completed 
              ? 'bg-muted border-2 border-muted-foreground/30' 
              : 'bg-card border-2 border-border'
            }
            ${isAccessible && !level.completed ? 'animate-pulse-glow text-primary' : ''}
          `}
        >
          {!isAccessible ? (
            <Lock className="w-5 h-5 text-muted-foreground" />
          ) : level.icon ? (
            <img src={level.icon} alt={level.author} className="w-full h-full rounded-full object-cover" />
          ) : (
            <span>{level.avatar}</span>
          )}
        </div>
        {level.completed && (
          <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-health rounded-full flex items-center justify-center text-xs">
            ✓
          </div>
        )}
      </div>
      <span className={`text-xs truncate max-w-[80px] ${
        level.completed ? 'text-muted-foreground' : 'text-foreground'
      }`}>
        {level.author}
      </span>
    </button>
  );
};
