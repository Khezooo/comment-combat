import { useState, useCallback } from 'react';
import { Level, Player, GameState } from '@/types/game';
import { initialLevels, initialPlayer } from '@/data/levels';
import { MainMenu } from './MainMenu';
import { IntroCutscene } from './IntroCutscene';
import { FeedScreen } from './FeedScreen';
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
    gamePhase: 'mainMenu',
    battleState: null,
  });

  const [xpGained, setXpGained] = useState(0);

  const handleSelectLevel = useCallback((level: Level) => {
    if (!level.unlocked) {
      toast.error('Complete previous levels first!');
      return;
    }

    const resetLevel = {
      ...level,
      enemies: level.enemies.map((e) => ({
        ...e,
        health: e.maxHealth,
        energy: e.maxEnergy,
        ultimateCharge: 0,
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
        energy: prev.player.maxEnergy,
        ultimateCharge: 0,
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
        newPlayer.maxHealth += 30;
        newPlayer.maxEnergy += 15;
        newPlayer.attackPower += 10;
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
      handleSelectLevel(gameState.currentLevel);
    }
  }, [gameState.currentLevel, handleSelectLevel]);

  const handleExit = useCallback(() => {
    setGameState((prev) => ({
      ...prev,
      currentLevel: null,
      gamePhase: 'feed',
      player: {
        ...prev.player,
        health: prev.player.maxHealth,
        energy: prev.player.maxEnergy,
        ultimateCharge: 0,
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

  const handleStartGame = useCallback(() => {
    setGameState((prev) => ({
      ...prev,
      gamePhase: 'introCutscene',
    }));
  }, []);

  const handleIntroCutsceneComplete = useCallback(() => {
    setGameState((prev) => ({
      ...prev,
      gamePhase: 'feed',
    }));
  }, []);

  switch (gameState.gamePhase) {
    case 'mainMenu':
      return <MainMenu onStart={handleStartGame} />;

    case 'introCutscene':
      return <IntroCutscene onComplete={handleIntroCutsceneComplete} />;

    case 'feed':
      return (
        <FeedScreen
          levels={gameState.levels}
          player={gameState.player}
          onSelectLevel={handleSelectLevel}
        />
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
