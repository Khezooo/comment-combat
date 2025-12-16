import { Level } from '@/types/game';
import { Lock, MessageCircle, Heart, CheckCircle } from 'lucide-react';
import { Card } from '@/components/ui/card';

interface PostCardProps {
  level: Level;
  onClick: () => void;
}

export const PostCard = ({ level, onClick }: PostCardProps) => {
  const isAccessible = level.unlocked;

  return (
    <Card
      onClick={isAccessible ? onClick : undefined}
      className={`overflow-hidden transition-all duration-300 bg-card ${
        isAccessible
          ? 'hover:scale-[1.02] hover:shadow-lg cursor-pointer border-border'
          : 'opacity-50 cursor-not-allowed'
      } ${level.completed ? 'border-health/50' : ''}`}
    >
      {/* Post Header */}
      <div className="flex items-center gap-3 p-3 border-b border-border">
        {level.icon ? (
          <img src={level.icon} alt={level.author} className="w-10 h-10 rounded-full object-cover" />
        ) : (
          <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center text-xl">
            {level.avatar}
          </div>
        )}
        <div className="flex-1">
          <p className="font-semibold text-sm text-foreground">{level.author}</p>
          <p className="text-xs text-muted-foreground">Level {level.id}</p>
        </div>
        {level.completed && (
          <CheckCircle className="w-5 h-5 text-health" />
        )}
        {!isAccessible && (
          <Lock className="w-5 h-5 text-muted-foreground" />
        )}
      </div>

      {/* Post Image Area */}
      <div className="aspect-video bg-secondary flex items-center justify-center relative overflow-hidden">
        {!isAccessible ? (
          <Lock className="w-12 h-12 text-muted-foreground" />
        ) : (
          <>
            {level.image ? (
              <img src={level.image} alt={level.caption} className="w-full h-full object-cover" />
            ) : (
              <div className="text-6xl">{level.avatar}</div>
            )}
            {level.completed && (
              <div className="absolute inset-0 bg-health/10 flex items-center justify-center">
                <div className="bg-health text-primary-foreground px-4 py-2 rounded-full font-bold">
                  CLEARED!
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Post Actions */}
      <div className="p-3 space-y-2">
        <div className="flex gap-4">
          <Heart className="w-6 h-6 text-foreground" />
          <MessageCircle className="w-6 h-6 text-destructive" />
        </div>
        <p className="text-sm text-foreground">
          <span className="font-semibold">{level.author}</span>{' '}
          <span className="text-muted-foreground">{level.caption}</span>
        </p>
        <p className="text-xs text-muted-foreground">
          {level.enemies.length} toxic comments • {level.goodComments.length} supportive comments
        </p>
      </div>
    </Card>
  );
};
