import { useState, useCallback } from 'react';
import { Level, Player, GameState } from '@/types/game';
import { initialLevels, initialPlayer } from '@/data/levels';
import { WorldMap } from './WorldMap';
import { BattleCutscene } from './BattleCutscene';
import { TurnBattleScreen } from './TurnBattleScreen';
import { VictoryScreen } from './VictoryScreen';
import { DefeatScreen } from './DefeatScreen';
import { toast } from 'sonner';

export const GameContainer = () => {
  const [gameState, setGameState] = useState<GameState>({
    player: { ...initialPlayer },
    levels: initialLevels.map((l) => ({ ...l, enemies: l.enemies.map((e) => ({ ...e })) })),
    currentLevel: null,
    inBattle: false,
    gamePhase: 'world',
    battleState: null,
  });

  const [xpGained, setXpGained] = useState(0);

  const handleMove = useCallback((position: { x: number; y: number }) => {
    setGameState((prev) => ({
      ...prev,
      player: {
        ...prev.player,
        position,
      },
    }));
  }, []);

  const handleEnterLevel = useCallback((level: Level) => {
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
      gamePhase: 'cutscene',
    }));
  }, []);

  const handleCutsceneComplete = useCallback(() => {
    setGameState((prev) => ({
      ...prev,
      gamePhase: 'battle',
      player: {
        ...prev.player,
        health: prev.player.maxHealth,
      },
    }));
  }, []);

  const handleVictory = useCallback((xp: number) => {
    setXpGained(xp);

    setGameState((prev) => {
      if (!prev.currentLevel) return prev;

      let newPlayer = { ...prev.player };
      newPlayer.xp += xp;

      while (newPlayer.xp >= newPlayer.xpToNext) {
        newPlayer.xp -= newPlayer.xpToNext;
        newPlayer.level += 1;
        newPlayer.maxHealth += 25;
        newPlayer.attackPower += 8;
        newPlayer.xpToNext = Math.floor(newPlayer.xpToNext * 1.5);
        newPlayer.health = newPlayer.maxHealth;
        toast.success(`Level Up! Now level ${newPlayer.level}! 🎉`);
      }

      const updatedLevels = prev.levels.map((l, index) => {
        if (l.id === prev.currentLevel?.id) {
          return { ...l, completed: true };
        }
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
      handleEnterLevel(gameState.currentLevel);
    }
  }, [gameState.currentLevel, handleEnterLevel]);

  const handleExit = useCallback(() => {
    setGameState((prev) => ({
      ...prev,
      currentLevel: null,
      gamePhase: 'world',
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
      gamePhase: 'world',
    }));
  }, []);

  switch (gameState.gamePhase) {
    case 'world':
      return (
        <div className="min-h-screen bg-background p-4">
          <div className="max-w-4xl mx-auto">
            <h1 className="text-3xl font-black text-center mb-4 text-primary">
              🛡️ Comment Guardian
            </h1>
            <p className="text-center text-muted-foreground mb-6">
              Navigate to a level and press SPACE to enter
            </p>
            <WorldMap
              player={gameState.player}
              levels={gameState.levels}
              onMove={handleMove}
              onEnterLevel={handleEnterLevel}
            />
          </div>
        </div>
      );

    case 'cutscene':
      return gameState.currentLevel ? (
        <BattleCutscene
          level={gameState.currentLevel}
          onComplete={handleCutsceneComplete}
        />
      ) : null;

    case 'battle':
      return gameState.currentLevel ? (
        <TurnBattleScreen
          level={gameState.currentLevel}
          player={gameState.player}
          onVictory={handleVictory}
          onDefeat={handleDefeat}
          onExit={handleExit}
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
