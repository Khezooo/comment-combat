import { useState, useCallback } from 'react';
import { Level, Player, GameState } from '@/types/game';
import { initialLevels, initialPlayer } from '@/data/levels';
import { FeedScreen } from './FeedScreen';
import { BattleScreen } from './BattleScreen';
import { VictoryScreen } from './VictoryScreen';
import { DefeatScreen } from './DefeatScreen';
import { toast } from 'sonner';

export const GameContainer = () => {
  const [gameState, setGameState] = useState<GameState>({
    player: { ...initialPlayer },
    levels: initialLevels.map((l) => ({ ...l, enemies: l.enemies.map((e) => ({ ...e })) })),
    currentLevel: null,
    inBattle: false,
    gamePhase: 'feed',
  });

  const [xpGained, setXpGained] = useState(0);

  const selectLevel = useCallback((level: Level) => {
    // Reset enemies for this level
    const resetLevel = {
      ...level,
      enemies: level.enemies.map((e) => ({
        ...e,
        health: e.maxHealth,
        defeated: false,
      })),
    };

    setGameState((prev) => ({
      ...prev,
      currentLevel: resetLevel,
      gamePhase: 'battle',
      player: {
        ...prev.player,
        health: prev.player.maxHealth, // Full heal on level start
      },
    }));
  }, []);

  const handleAttack = useCallback((enemyId: string) => {
    setGameState((prev) => {
      if (!prev.currentLevel) return prev;

      const updatedEnemies = prev.currentLevel.enemies.map((enemy) => {
        if (enemy.id === enemyId && !enemy.defeated) {
          const newHealth = Math.max(0, enemy.health - prev.player.attackPower);
          toast.success(`-${prev.player.attackPower} damage!`, { duration: 800 });
          return {
            ...enemy,
            health: newHealth,
            defeated: newHealth <= 0,
          };
        }
        return enemy;
      });

      // Check if enemy was just defeated
      const attackedEnemy = prev.currentLevel.enemies.find((e) => e.id === enemyId);
      const updatedEnemy = updatedEnemies.find((e) => e.id === enemyId);
      if (attackedEnemy && !attackedEnemy.defeated && updatedEnemy?.defeated) {
        toast.success('Enemy defeated! 💪', { duration: 1000 });
      }

      // Enemy counter-attack
      const activeEnemies = updatedEnemies.filter((e) => !e.defeated);
      let newPlayerHealth = prev.player.health;

      if (activeEnemies.length > 0) {
        const attacker = activeEnemies[Math.floor(Math.random() * activeEnemies.length)];
        newPlayerHealth = Math.max(0, prev.player.health - attacker.damage);
      }

      return {
        ...prev,
        currentLevel: {
          ...prev.currentLevel,
          enemies: updatedEnemies,
        },
        player: {
          ...prev.player,
          health: newPlayerHealth,
        },
      };
    });
  }, []);

  const handleVictory = useCallback(() => {
    setGameState((prev) => {
      if (!prev.currentLevel) return prev;

      // Calculate XP
      const xp = prev.currentLevel.enemies.reduce((sum, e) => sum + e.maxHealth, 0);
      setXpGained(xp);

      let newPlayer = { ...prev.player };
      newPlayer.xp += xp;

      // Level up check
      while (newPlayer.xp >= newPlayer.xpToNext) {
        newPlayer.xp -= newPlayer.xpToNext;
        newPlayer.level += 1;
        newPlayer.maxHealth += 20;
        newPlayer.attackPower += 5;
        newPlayer.xpToNext = Math.floor(newPlayer.xpToNext * 1.5);
        newPlayer.health = newPlayer.maxHealth;
        toast.success(`Level Up! Now level ${newPlayer.level}! 🎉`);
      }

      // Mark level complete and unlock next
      const updatedLevels = prev.levels.map((l, index) => {
        if (l.id === prev.currentLevel?.id) {
          return { ...l, completed: true };
        }
        // Unlock next level
        if (index > 0 && prev.levels[index - 1].id === prev.currentLevel?.id) {
          return { ...l, unlocked: true };
        }
        return l;
      });

      return {
        ...prev,
        player: newPlayer,
        levels: updatedLevels,
        gamePhase: 'victory',
      };
    });
  }, []);

  const handleDefeat = useCallback(() => {
    setGameState((prev) => ({
      ...prev,
      gamePhase: 'defeat',
    }));
  }, []);

  const handleRetry = useCallback(() => {
    if (gameState.currentLevel) {
      selectLevel(gameState.currentLevel);
    }
  }, [gameState.currentLevel, selectLevel]);

  const handleExit = useCallback(() => {
    setGameState((prev) => ({
      ...prev,
      currentLevel: null,
      gamePhase: 'feed',
      player: {
        ...prev.player,
        health: prev.player.maxHealth,
      },
    }));
  }, []);

  const handleContinue = useCallback(() => {
    setGameState((prev) => ({
      ...prev,
      currentLevel: null,
      gamePhase: 'feed',
    }));
  }, []);

  switch (gameState.gamePhase) {
    case 'feed':
      return (
        <FeedScreen
          levels={gameState.levels}
          player={gameState.player}
          onSelectLevel={selectLevel}
        />
      );
    case 'battle':
      return gameState.currentLevel ? (
        <BattleScreen
          level={gameState.currentLevel}
          player={gameState.player}
          onAttack={handleAttack}
          onExit={handleExit}
          onVictory={handleVictory}
          onDefeat={handleDefeat}
        />
      ) : null;
    case 'victory':
      return gameState.currentLevel ? (
        <VictoryScreen
          level={gameState.currentLevel}
          player={gameState.player}
          xpGained={xpGained}
          onContinue={handleContinue}
        />
      ) : null;
    case 'defeat':
      return <DefeatScreen onRetry={handleRetry} onExit={handleExit} />;
    default:
      return null;
  }
};
