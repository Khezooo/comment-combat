import { Level, Player, Enemy } from '@/types/game';
import { EnemyCard } from './EnemyCard';
import { GoodCommentCard } from './GoodCommentCard';
import { PlayerHUD } from './PlayerHUD';
import { ArrowLeft, Swords } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useState, useEffect } from 'react';
import { toast } from 'sonner';

interface BattleScreenProps {
  level: Level;
  player: Player;
  onAttack: (enemyId: string) => void;
  onExit: () => void;
  onVictory: () => void;
  onDefeat: () => void;
}

export const BattleScreen = ({
  level,
  player,
  onAttack,
  onExit,
  onVictory,
  onDefeat,
}: BattleScreenProps) => {
  const [isPlayerTurn, setIsPlayerTurn] = useState(true);
  const [battleMessage, setBattleMessage] = useState('Tap an enemy to attack!');

  const activeEnemies = level.enemies.filter((e) => !e.defeated);
  const allDefeated = activeEnemies.length === 0;

  useEffect(() => {
    if (allDefeated) {
      setBattleMessage('All enemies defeated!');
      setTimeout(onVictory, 1000);
      return;
    }

    if (player.health <= 0) {
      setBattleMessage('You were overwhelmed by negativity...');
      setTimeout(onDefeat, 1000);
      return;
    }
  }, [allDefeated, player.health]);

  const handleAttack = (enemyId: string) => {
    if (!isPlayerTurn) return;

    const enemy = level.enemies.find((e) => e.id === enemyId);
    if (!enemy || enemy.defeated) return;

    onAttack(enemyId);
    setIsPlayerTurn(false);
    setBattleMessage(`You struck the ${enemy.type}!`);

    // Enemy counter-attack
    setTimeout(() => {
      if (activeEnemies.length > 0 && player.health > 0) {
        const attackingEnemy = activeEnemies.find(e => e.id !== enemyId && !e.defeated) || 
                               activeEnemies[0];
        if (attackingEnemy && !attackingEnemy.defeated) {
          setBattleMessage(`${attackingEnemy.type} attacks back!`);
          toast.error(`-${attackingEnemy.attack.damage} HP`, { duration: 1000 });
        }
      }
      setIsPlayerTurn(true);
      setBattleMessage('Your turn! Tap an enemy to attack!');
    }, 800);
  };

  return (
    <div className="min-h-screen bg-background pb-32">
      {/* Header */}
      <div className="sticky top-0 bg-card/95 backdrop-blur-sm border-b border-border z-40">
        <div className="flex items-center gap-3 p-4">
          <Button variant="ghost" size="icon" onClick={onExit}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="flex items-center gap-3 flex-1">
            <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center text-xl">
              {level.avatar}
            </div>
            <div>
              <p className="font-semibold text-sm">{level.author}</p>
              <p className="text-xs text-muted-foreground">Comments Section</p>
            </div>
          </div>
          <div className="flex items-center gap-2 px-3 py-1 bg-destructive/20 rounded-full">
            <Swords className="w-4 h-4 text-destructive" />
            <span className="text-sm font-semibold">{activeEnemies.length}</span>
          </div>
        </div>

        {/* Battle Message */}
        <div className="px-4 pb-3">
          <div className={`text-center py-2 px-4 rounded-lg text-sm font-medium
            ${isPlayerTurn ? 'bg-primary/20 text-primary' : 'bg-destructive/20 text-destructive'}
          `}>
            {battleMessage}
          </div>
        </div>
      </div>

      {/* Post Caption */}
      <div className="p-4 border-b border-border">
        <p className="text-sm">
          <span className="font-semibold">{level.author}</span>{' '}
          {level.caption}
        </p>
      </div>

      {/* Comments Section */}
      <div className="p-4 space-y-3">
        {/* Good Comments */}
        {level.goodComments.map((comment) => (
          <GoodCommentCard key={comment.id} comment={comment} />
        ))}

        {/* Enemy Comments */}
        {level.enemies.map((enemy) => (
          <EnemyCard
            key={enemy.id}
            enemy={enemy}
            onAttack={handleAttack}
            isPlayerTurn={isPlayerTurn && !allDefeated}
          />
        ))}
      </div>

      <PlayerHUD player={player} />
    </div>
  );
};
