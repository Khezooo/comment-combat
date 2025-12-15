import { Enemy } from '@/types/game';
import { useState, useEffect } from 'react';

interface EnemyCardProps {
  enemy: Enemy;
  onAttack: (enemyId: string) => void;
  isPlayerTurn: boolean;
}

const enemyConfig: Record<string, { emoji: string; label: string; bgClass: string }> = {
  troll: { emoji: '🧌', label: 'Troll', bgClass: 'bg-enemy-troll/20 border-enemy-troll' },
  meruem: { emoji: '👑', label: 'Meruem', bgClass: 'bg-enemy-bully/20 border-enemy-bully' },
  shizuku: { emoji: '🧹', label: 'Shizuku', bgClass: 'bg-enemy-spam/20 border-enemy-spam' },
  hisoka: { emoji: '🃏', label: 'Hisoka', bgClass: 'bg-enemy-hate/20 border-enemy-hate' },
};

export const EnemyCard = ({ enemy, onAttack, isPlayerTurn }: EnemyCardProps) => {
  const [isShaking, setIsShaking] = useState(false);
  const [showDamage, setShowDamage] = useState(false);
  const config = enemyConfig[enemy.type];
  const healthPercent = (enemy.health / enemy.maxHealth) * 100;

  useEffect(() => {
    if (enemy.health < enemy.maxHealth && !enemy.defeated) {
      setIsShaking(true);
      setShowDamage(true);
      const timer = setTimeout(() => {
        setIsShaking(false);
        setShowDamage(false);
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [enemy.health]);

  if (enemy.defeated) {
    return (
      <div className="p-4 rounded-xl bg-muted/50 border border-border opacity-50 transition-all duration-500">
        <div className="flex items-start gap-3">
          <div className="text-3xl grayscale">💀</div>
          <div className="flex-1">
            <p className="text-xs text-muted-foreground line-through">{enemy.comment}</p>
            <p className="text-xs text-health mt-1 font-semibold">Defeated!</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <button
      onClick={() => isPlayerTurn && onAttack(enemy.id)}
      disabled={!isPlayerTurn}
      className={`w-full p-4 rounded-xl border-2 transition-all duration-200 text-left
        ${config.bgClass}
        ${isPlayerTurn ? 'hover:scale-[1.02] cursor-pointer hover:shadow-lg' : 'cursor-not-allowed'}
        ${isShaking ? 'shake' : ''}
        ${showDamage ? 'animate-damage' : ''}
      `}
    >
      <div className="flex items-start gap-3">
        <div className={`text-3xl ${isPlayerTurn ? 'animate-float' : ''}`}>
          {config.emoji}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              {config.label}
            </span>
            <span className="text-xs font-mono">
              {enemy.health}/{enemy.maxHealth}
            </span>
          </div>
          <p className="text-sm mb-3 break-words">{enemy.comment}</p>
          
          {/* Health Bar */}
          <div className="h-2 bg-muted rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-destructive to-enemy-hate transition-all duration-300"
              style={{ width: `${healthPercent}%` }}
            />
          </div>
        </div>
      </div>
    </button>
  );
};
