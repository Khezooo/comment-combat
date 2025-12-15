import { useState, useEffect } from 'react';
import { Level, Player, Enemy, PlayerAttack, BattleState } from '@/types/game';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import gonSprite from '@/assets/sprites/gon.png';
import meruemSprite from '@/assets/sprites/meruem.jpeg';
import shizukuSprite from '@/assets/sprites/shizuku.png';
import hisokaSprite from '@/assets/sprites/hisoka.png';
import { toast } from 'sonner';

interface TurnBattleScreenProps {
  level: Level;
  player: Player;
  onVictory: (xpGained: number) => void;
  onDefeat: () => void;
  onExit: () => void;
}

export const TurnBattleScreen = ({ level, player, onVictory, onDefeat, onExit }: TurnBattleScreenProps) => {
  const [enemies, setEnemies] = useState<Enemy[]>(() => 
    level.enemies.map(e => ({ ...e, health: e.maxHealth, defeated: false }))
  );
  const [playerHealth, setPlayerHealth] = useState(player.health);
  const [battleState, setBattleState] = useState<BattleState>({
    turn: 'player',
    currentEnemyIndex: 0,
    selectedAttack: null,
    animatingAttack: null,
    battleLog: ['Battle started! Choose your attack!'],
  });
  const [selectedTarget, setSelectedTarget] = useState<string | null>(null);
  const [isAnimating, setIsAnimating] = useState(false);

  const getEnemySprite = (type: string) => {
    switch (type) {
      case 'meruem': return meruemSprite;
      case 'shizuku': return shizukuSprite;
      case 'hisoka': return hisokaSprite;
      default: return null;
    }
  };

  const addLog = (message: string) => {
    setBattleState(prev => ({
      ...prev,
      battleLog: [...prev.battleLog.slice(-4), message],
    }));
  };

  const handleAttackSelect = (attack: PlayerAttack) => {
    if (isAnimating || battleState.turn !== 'player') return;
    setBattleState(prev => ({ ...prev, selectedAttack: attack }));
  };

  const handleTargetSelect = (enemyId: string) => {
    if (isAnimating || battleState.turn !== 'player' || !battleState.selectedAttack) return;
    const enemy = enemies.find(e => e.id === enemyId);
    if (!enemy || enemy.defeated) return;

    setSelectedTarget(enemyId);
    executePlayerAttack(battleState.selectedAttack, enemyId);
  };

  const executePlayerAttack = (attack: PlayerAttack, targetId: string) => {
    setIsAnimating(true);
    setBattleState(prev => ({ ...prev, animatingAttack: attack.animation }));

    setTimeout(() => {
      const damage = attack.damage + Math.floor(player.attackPower * 0.5);
      setEnemies(prev => prev.map(e => {
        if (e.id === targetId) {
          const newHealth = Math.max(0, e.health - damage);
          return { ...e, health: newHealth, defeated: newHealth <= 0 };
        }
        return e;
      }));

      addLog(`Gon uses ${attack.name}! ${damage} damage!`);
      toast.success(`${attack.name}: -${damage} HP!`, { duration: 1000 });

      setTimeout(() => {
        setBattleState(prev => ({ ...prev, animatingAttack: null, selectedAttack: null }));
        setSelectedTarget(null);
        setIsAnimating(false);

        // Check victory
        const remainingEnemies = enemies.filter(e => e.id !== targetId ? !e.defeated : e.health > damage);
        if (remainingEnemies.length === 0) {
          const xp = level.enemies.reduce((sum, e) => sum + e.maxHealth, 0);
          setTimeout(() => onVictory(xp), 500);
          return;
        }

        // Enemy turn
        setBattleState(prev => ({ ...prev, turn: 'enemy' }));
        executeEnemyTurn();
      }, 500);
    }, 800);
  };

  const executeEnemyTurn = () => {
    const aliveEnemies = enemies.filter(e => !e.defeated && e.health > 0);
    if (aliveEnemies.length === 0) return;

    let delay = 0;
    let totalDamage = 0;

    aliveEnemies.forEach((enemy, index) => {
      setTimeout(() => {
        setIsAnimating(true);
        setBattleState(prev => ({ ...prev, animatingAttack: enemy.attack.animation }));

        setTimeout(() => {
          const damage = enemy.attack.damage;
          totalDamage += damage;
          
          setPlayerHealth(prev => {
            const newHealth = Math.max(0, prev - damage);
            if (newHealth <= 0) {
              setTimeout(() => onDefeat(), 500);
            }
            return newHealth;
          });

          addLog(`${enemy.name} uses ${enemy.attack.name}! ${damage} damage!`);
          toast.error(`${enemy.attack.name}: -${damage} HP!`, { duration: 800 });

          if (index === aliveEnemies.length - 1) {
            setTimeout(() => {
              setBattleState(prev => ({ ...prev, turn: 'player', animatingAttack: null }));
              setIsAnimating(false);
              addLog("Your turn! Choose an attack!");
            }, 500);
          }
        }, 600);
      }, delay);
      delay += 1200;
    });
  };

  const aliveEnemies = enemies.filter(e => !e.defeated);

  return (
    <div className="min-h-screen bg-gradient-to-b from-background via-secondary to-background p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-2xl font-bold text-primary">⚔️ {level.author}'s {level.type}</h1>
          <Button variant="outline" size="sm" onClick={onExit}>Flee</Button>
        </div>

        {/* Battle Arena */}
        <div className="relative bg-card rounded-xl border-2 border-border p-6 mb-4 min-h-[300px]">
          {/* Enemies */}
          <div className="flex justify-end gap-4 mb-8">
            {enemies.map((enemy) => (
              <div
                key={enemy.id}
                onClick={() => handleTargetSelect(enemy.id)}
                className={`relative cursor-pointer transition-all duration-300 ${
                  enemy.defeated ? 'opacity-30 grayscale' : 'hover:scale-105'
                } ${selectedTarget === enemy.id ? 'ring-4 ring-primary rounded-xl' : ''}
                ${battleState.selectedAttack && !enemy.defeated ? 'animate-pulse-glow' : ''}
                ${battleState.animatingAttack === enemy.attack.animation ? 'animate-shake' : ''}`}
              >
                {/* Enemy sprite */}
                <div className="w-24 h-24 flex items-center justify-center">
                  {getEnemySprite(enemy.type) ? (
                    <img src={getEnemySprite(enemy.type)!} alt={enemy.name} className="w-20 h-20 object-contain" />
                  ) : (
                    <div className="w-16 h-16 bg-enemy-troll rounded-full flex items-center justify-center text-3xl">
                      👹
                    </div>
                  )}
                </div>

                {/* Enemy info */}
                <div className="text-center mt-2">
                  <p className="text-sm font-bold text-foreground">{enemy.name}</p>
                  <Progress 
                    value={(enemy.health / enemy.maxHealth) * 100} 
                    className="h-2 mt-1"
                  />
                  <p className="text-xs text-muted-foreground">{enemy.health}/{enemy.maxHealth}</p>
                </div>

                {/* Attack animation effects */}
                {battleState.animatingAttack === enemy.attack.animation && (
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    {enemy.attack.animation === 'tail-swipe' && (
                      <div className="w-full h-1 bg-primary rotate-45 animate-ping" />
                    )}
                    {enemy.attack.animation === 'vacuum-suck' && (
                      <div className="w-16 h-16 border-4 border-accent rounded-full animate-ping" />
                    )}
                    {enemy.attack.animation === 'card-throw' && (
                      <span className="text-4xl animate-bounce">🃏</span>
                    )}
                    {enemy.attack.animation === 'gas-emit' && (
                      <div className="w-20 h-20 bg-enemy-troll/50 rounded-full animate-ping" />
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Player */}
          <div className="absolute bottom-4 left-4 flex items-end gap-4">
            <div className={`transition-transform duration-300 ${
              battleState.animatingAttack?.startsWith('jajanken') ? 'translate-x-8 scale-110' : ''
            }`}>
              <img src={gonSprite} alt="Gon" className="w-28 h-28 object-contain" />
            </div>
            
            {/* Player attack effect */}
            {battleState.animatingAttack?.startsWith('jajanken') && (
              <div className="absolute right-0 top-1/2 -translate-y-1/2">
                {battleState.animatingAttack === 'jajanken-rock' && (
                  <span className="text-5xl animate-ping">👊</span>
                )}
                {battleState.animatingAttack === 'jajanken-paper' && (
                  <span className="text-5xl animate-ping">✋</span>
                )}
                {battleState.animatingAttack === 'jajanken-scissors' && (
                  <span className="text-5xl animate-ping">✌️</span>
                )}
              </div>
            )}
          </div>

          {/* Turn indicator */}
          <div className="absolute top-4 left-1/2 -translate-x-1/2">
            <span className={`px-4 py-2 rounded-full text-sm font-bold ${
              battleState.turn === 'player' ? 'bg-primary text-primary-foreground' : 'bg-destructive text-destructive-foreground'
            }`}>
              {battleState.turn === 'player' ? '🎯 Your Turn' : '⚡ Enemy Turn'}
            </span>
          </div>
        </div>

        {/* Player HUD */}
        <div className="bg-card rounded-xl border-2 border-border p-4 mb-4">
          <div className="flex items-center gap-4">
            <div className="flex-1">
              <div className="flex justify-between mb-1">
                <span className="font-bold">Gon</span>
                <span className="text-sm">{playerHealth}/{player.maxHealth} HP</span>
              </div>
              <Progress value={(playerHealth / player.maxHealth) * 100} className="h-3" />
            </div>
            <div className="text-right">
              <p className="text-sm text-muted-foreground">Level {player.level}</p>
              <p className="text-xs text-xp">ATK: {player.attackPower}</p>
            </div>
          </div>
        </div>

        {/* Attack selection */}
        <div className="bg-card rounded-xl border-2 border-border p-4 mb-4">
          <h3 className="text-lg font-bold mb-3">
            {battleState.selectedAttack 
              ? `Select target for ${battleState.selectedAttack.name}` 
              : 'Choose your attack:'}
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            {player.attacks.map((attack) => (
              <Button
                key={attack.id}
                variant={battleState.selectedAttack?.id === attack.id ? 'default' : 'secondary'}
                className="h-auto py-3 flex flex-col items-center"
                onClick={() => handleAttackSelect(attack)}
                disabled={isAnimating || battleState.turn !== 'player'}
              >
                <span className="font-bold">{attack.name}</span>
                <span className="text-xs opacity-75">{attack.damage + Math.floor(player.attackPower * 0.5)} DMG</span>
              </Button>
            ))}
          </div>
        </div>

        {/* Battle log */}
        <div className="bg-muted rounded-xl p-4 max-h-32 overflow-y-auto">
          {battleState.battleLog.map((log, index) => (
            <p key={index} className={`text-sm ${index === battleState.battleLog.length - 1 ? 'text-foreground font-medium' : 'text-muted-foreground'}`}>
              &gt; {log}
            </p>
          ))}
        </div>
      </div>
    </div>
  );
};
