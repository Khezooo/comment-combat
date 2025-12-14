import { Level, Player } from '@/types/game';
import { StoryBubble } from './StoryBubble';
import { PostCard } from './PostCard';
import { PlayerHUD } from './PlayerHUD';
import { Sparkles, Shield } from 'lucide-react';

interface FeedScreenProps {
  levels: Level[];
  player: Player;
  onSelectLevel: (level: Level) => void;
}

export const FeedScreen = ({ levels, player, onSelectLevel }: FeedScreenProps) => {
  const stories = levels.filter((l) => l.type === 'story');
  const posts = levels.filter((l) => l.type === 'post');
  const completedCount = levels.filter((l) => l.completed).length;

  return (
    <div className="min-h-screen bg-background pb-36">
      {/* Header */}
      <header className="sticky top-0 bg-card/95 backdrop-blur-sm border-b border-border z-40 p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Shield className="w-6 h-6 text-primary" />
            <h1 className="text-xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              Comment Guardian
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
            <StoryBubble
              key={level.id}
              level={level}
              onClick={() => level.unlocked && onSelectLevel(level)}
            />
          ))}
        </div>
      </div>

      {/* Feed Posts */}
      <div className="p-4 space-y-6">
        <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
          Posts Under Attack
        </h2>
        {posts.map((level) => (
          <PostCard
            key={level.id}
            level={level}
            onClick={() => level.unlocked && onSelectLevel(level)}
          />
        ))}
      </div>

      <PlayerHUD player={player} />
    </div>
  );
};
