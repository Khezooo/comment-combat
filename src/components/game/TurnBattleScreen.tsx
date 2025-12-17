import { useState, useEffect } from 'react';
import { Level, Player, Enemy, PlayerAttack, BattleState } from '@/types/game';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import gonFightSprite from '@/assets/sprites/gon-fight.png';
import meruemSprite from '@/assets/sprites/meruem.png';
import shizukuSprite from '@/assets/sprites/shizuku.png';
import hisokaSprite from '@/assets/sprites/hisoka.png';
import auraGif from '@/assets/effects/aura.gif';
import punchGif from '@/assets/effects/punch.gif';
import paperGif from '@/assets/effects/paper.gif';
import { toast } from 'sonner';
import { Zap, Heart, Sparkles } from 'lucide-react';
interface TurnBattleScreenProps {
  level: Level;
  player: Player;
  onVictory: (xpGained: number) => void;
  onDefeat: () => void;
  onExit: () => void;
}
export const TurnBattleScreen = ({
  level,
  player,
  onVictory,
  onDefeat,
  onExit
}: TurnBattleScreenProps) => {
  const [enemies, setEnemies] = useState<Enemy[]>(() => level.enemies.map(e => ({
    ...e,
    health: e.maxHealth,
    energy: e.maxEnergy,
    ultimateCharge: 0,
    defeated: false
  })));
  const [playerHealth, setPlayerHealth] = useState(player.health);
  const [playerEnergy, setPlayerEnergy] = useState(player.maxEnergy);
  const [playerUltCharge, setPlayerUltCharge] = useState(0);
  const [battleState, setBattleState] = useState<BattleState>({
    turn: 'player',
    round: 1,
    currentEnemyIndex: 0,
    selectedAttack: null,
    animatingAttack: null,
    showingUltimateLine: null,
    chargingAttack: false,
    battleLog: ['Battle started! Choose your attack!']
  });
  const [selectedTarget, setSelectedTarget] = useState<string | null>(null);
  const [isAnimating, setIsAnimating] = useState(false);
  const getEnemySprite = (type: string) => {
    switch (type) {
      case 'hater':
        return meruemSprite;
      case 'spam':
        return shizukuSprite;
      case 'troll':
        return hisokaSprite;
      default:
        return hisokaSprite;
    }
  };
  const addLog = (message: string) => {
    setBattleState(prev => ({
      ...prev,
      battleLog: [...prev.battleLog.slice(-4), message]
    }));
  };
  const handleAttackSelect = (attack: PlayerAttack) => {
    if (isAnimating || battleState.turn !== 'player') return;
    if (playerEnergy < attack.energyCost) {
      toast.error('Not enough energy!');
      return;
    }
    setBattleState(prev => ({
      ...prev,
      selectedAttack: attack
    }));
  };
  const handleUltimateSelect = () => {
    if (isAnimating || battleState.turn !== 'player') return;
    if (playerUltCharge < player.ultimate.chargeRounds) {
      toast.error(`Ultimate charges in ${player.ultimate.chargeRounds - playerUltCharge} rounds!`);
      return;
    }
    executeUltimateAttack();
  };
  const handleTargetSelect = (enemyId: string) => {
    if (isAnimating || battleState.turn !== 'player' || !battleState.selectedAttack) return;
    const enemy = enemies.find(e => e.id === enemyId);
    if (!enemy || enemy.defeated) return;
    setSelectedTarget(enemyId);
    executePlayerAttack(battleState.selectedAttack, enemyId);
  };
  const executeUltimateAttack = () => {
    setIsAnimating(true);
    setBattleState(prev => ({
      ...prev,
      showingUltimateLine: player.ultimate.line,
      chargingAttack: true
    }));

    // Show ultimate line
    setTimeout(() => {
      setBattleState(prev => ({
        ...prev,
        animatingAttack: 'ultimate-jajanken',
        showingUltimateLine: null
      }));

      // Deal damage to all enemies
      setTimeout(() => {
        const damage = player.ultimate.damage + player.attackPower;
        setEnemies(prev => prev.map(e => {
          if (!e.defeated) {
            const newHealth = Math.max(0, e.health - damage);
            return {
              ...e,
              health: newHealth,
              defeated: newHealth <= 0
            };
          }
          return e;
        }));
        addLog(`Gon uses ${player.ultimate.name}! ${damage} damage to ALL!`);
        toast.success(`${player.ultimate.name}: -${damage} HP to all enemies!`, {
          duration: 1500
        });
        setPlayerUltCharge(0);
        setTimeout(() => {
          finishPlayerTurn();
        }, 800);
      }, 1500);
    }, 2000);
  };
  const executePlayerAttack = (attack: PlayerAttack, targetId: string) => {
    setIsAnimating(true);
    setPlayerEnergy(prev => prev - attack.energyCost);
    setBattleState(prev => ({
      ...prev,
      chargingAttack: true
    }));

    // Charge up phase
    setTimeout(() => {
      setBattleState(prev => ({
        ...prev,
        animatingAttack: attack.animation,
        chargingAttack: false
      }));

      // Attack lands
      setTimeout(() => {
        const damage = attack.damage + Math.floor(player.attackPower * 0.5);
        setEnemies(prev => prev.map(e => {
          if (e.id === targetId) {
            const newHealth = Math.max(0, e.health - damage);
            return {
              ...e,
              health: newHealth,
              defeated: newHealth <= 0
            };
          }
          return e;
        }));
        addLog(`Gon uses ${attack.name}! ${damage} damage!`);
        toast.success(`${attack.name}: -${damage} HP!`, {
          duration: 1000
        });
        setTimeout(() => {
          finishPlayerTurn();
        }, 500);
      }, 800);
    }, 600);
  };
  const finishPlayerTurn = () => {
    setBattleState(prev => ({
      ...prev,
      animatingAttack: null,
      selectedAttack: null,
      chargingAttack: false
    }));
    setSelectedTarget(null);
    setIsAnimating(false);

    // Increment ultimate charge
    setPlayerUltCharge(prev => Math.min(prev + 1, player.ultimate.chargeRounds));

    // Check victory
    const remainingEnemies = enemies.filter(e => !e.defeated && e.health > 0);

    // Need to check updated state
    setTimeout(() => {
      setEnemies(currentEnemies => {
        const alive = currentEnemies.filter(e => !e.defeated && e.health > 0);
        if (alive.length === 0) {
          const xp = level.enemies.reduce((sum, e) => sum + e.maxHealth, 0);
          setTimeout(() => onVictory(xp), 500);
        } else {
          setBattleState(prev => ({
            ...prev,
            turn: 'enemy'
          }));
          executeEnemyTurn(currentEnemies.filter(e => !e.defeated && e.health > 0));
        }
        return currentEnemies;
      });
    }, 100);
  };
  const executeEnemyTurn = (aliveEnemies: Enemy[]) => {
    if (aliveEnemies.length === 0) return;
    let delay = 0;
    aliveEnemies.forEach((enemy, index) => {
      setTimeout(() => {
        setIsAnimating(true);

        // Check if enemy can use ultimate
        const canUseUlt = enemy.ultimateCharge >= enemy.ultimate.chargeRounds;
        if (canUseUlt) {
          // Show ultimate line
          setBattleState(prev => ({
            ...prev,
            showingUltimateLine: enemy.ultimate.line
          }));
          setTimeout(() => {
            setBattleState(prev => ({
              ...prev,
              animatingAttack: enemy.ultimate.animation,
              showingUltimateLine: null
            }));
            setTimeout(() => {
              const damage = enemy.ultimate.damage;
              setPlayerHealth(prev => {
                const newHealth = Math.max(0, prev - damage);
                if (newHealth <= 0) {
                  setTimeout(() => onDefeat(), 500);
                }
                return newHealth;
              });

              // Reset ultimate charge
              setEnemies(prev => prev.map(e => e.id === enemy.id ? {
                ...e,
                ultimateCharge: 0
              } : e));
              addLog(`${enemy.name} uses ${enemy.ultimate.name}! ${damage} damage!`);
              toast.error(`${enemy.ultimate.name}: -${damage} HP!`, {
                duration: 1200
              });
              if (index === aliveEnemies.length - 1) {
                finishEnemyTurn();
              }
            }, 1200);
          }, 2000);
        } else {
          // Regular attack
          if (enemy.energy >= enemy.attack.energyCost) {
            setBattleState(prev => ({
              ...prev,
              animatingAttack: enemy.attack.animation
            }));
            setTimeout(() => {
              const damage = enemy.attack.damage;
              setPlayerHealth(prev => {
                const newHealth = Math.max(0, prev - damage);
                if (newHealth <= 0) {
                  setTimeout(() => onDefeat(), 500);
                }
                return newHealth;
              });

              // Increment enemy ultimate charge
              setEnemies(prev => prev.map(e => e.id === enemy.id ? {
                ...e,
                energy: e.energy - e.attack.energyCost,
                ultimateCharge: Math.min(e.ultimateCharge + 1, e.ultimate.chargeRounds)
              } : e));
              addLog(`${enemy.name} uses ${enemy.attack.name}! ${damage} damage!`);
              toast.error(`${enemy.attack.name}: -${damage} HP!`, {
                duration: 800
              });
              if (index === aliveEnemies.length - 1) {
                finishEnemyTurn();
              }
            }, 800);
          } else {
            // Skip turn if no energy
            addLog(`${enemy.name} is tired and skips turn!`);
            setEnemies(prev => prev.map(e => e.id === enemy.id ? {
              ...e,
              energy: Math.min(e.energy + 10, e.maxEnergy),
              ultimateCharge: Math.min(e.ultimateCharge + 1, e.ultimate.chargeRounds)
            } : e));
            if (index === aliveEnemies.length - 1) {
              finishEnemyTurn();
            }
          }
        }
      }, delay);
      delay += 1800;
    });
  };
  const finishEnemyTurn = () => {
    setTimeout(() => {
      setBattleState(prev => ({
        ...prev,
        turn: 'player',
        animatingAttack: null,
        round: prev.round + 1
      }));
      setIsAnimating(false);
      // Recover some energy each turn
      setPlayerEnergy(prev => Math.min(prev + 15, player.maxEnergy));
      addLog("Your turn! Choose an attack!");
    }, 500);
  };
  const aliveEnemies = enemies.filter(e => !e.defeated);
  const ultReady = playerUltCharge >= player.ultimate.chargeRounds;
  return <div className="min-h-screen p-4 relative bg-gradient-to-b from-background to-muted">
      {/* Ultimate Line Overlay */}
      {battleState.showingUltimateLine && <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80">
          <div className="text-center animate-scale-in">
            <p className="text-3xl md:text-5xl font-bold text-primary italic animate-pulse">
              {battleState.showingUltimateLine}
            </p>
          </div>
        </div>}

      <div className="max-w-4xl mx-auto">
        {/* Header - Comments Section Style */}
        <div className="flex items-center gap-3 mb-4 p-3 bg-card rounded-xl border border-border">
          <span className="text-2xl">{level.avatar}</span>
          <div>
            <p className="font-bold text-foreground">{level.author}</p>
            <p className="text-sm text-muted-foreground">{level.caption}</p>
          </div>
          <Button variant="ghost" size="sm" className="ml-auto" onClick={onExit}>✕</Button>
        </div>

        {/* Comments Battle Arena */}
        <div className="bg-card rounded-xl border border-border overflow-hidden">
          <div className="p-3 border-b border-border bg-muted/50">
            <p className="text-sm font-semibold text-muted-foreground">💬 Comments Section - Round {battleState.round}</p>
          </div>

          {/* Battle Area - Face to Face Layout */}
          <div className="relative p-6 min-h-[400px]">
            {/* Battle Stage - Gon left, Enemies right */}
            <div className="flex items-center justify-between gap-4 mb-6">
              {/* Gon - Left Side */}
              <div className="flex flex-col items-center">
              <div className={`relative transition-all duration-500 ${battleState.chargingAttack ? 'scale-110 animate-pulse' : ''} ${battleState.animatingAttack?.startsWith('jajanken') || battleState.animatingAttack?.startsWith('ultimate') ? 'translate-x-8' : ''}`}>
                  {/* Aura behind Gon during charging - centered on character */}
                  {(battleState.chargingAttack || battleState.animatingAttack === 'jajanken-rock' || battleState.animatingAttack === 'jajanken-paper') && (
                    <img 
                      src={auraGif} 
                      alt="Aura"
                      className="absolute w-72 h-72 object-contain z-0 opacity-80"
                      style={{ 
                        left: '50%', 
                        top: '50%', 
                        transform: 'translate(-50%, -50%)',
                      }}
                    />
                  )}
                  <img alt="Gon" className="w-56 h-56 object-contain drop-shadow-lg relative z-10" src={gonFightSprite} />
                </div>
                
                {/* Player attack effects */}
                {battleState.animatingAttack && <div className="absolute left-40 top-1/2 -translate-y-1/2 z-20">
                    {battleState.animatingAttack === 'jajanken-rock' && <div className="relative">
                        <span className="text-6xl animate-ping">👊</span>
                        <div className="absolute inset-0 w-16 h-16 bg-primary/30 rounded-full animate-ping" />
                      </div>}
                    {battleState.animatingAttack === 'jajanken-paper' && <div className="flex items-center animate-[slideRight_0.8s_ease-out_forwards]">
                        <img 
                          src={paperGif} 
                          alt="Paper projectile"
                          className="w-24 h-24 object-contain"
                          style={{ transform: 'scaleX(-1)' }}
                        />
                      </div>}
                    {battleState.animatingAttack === 'jajanken-scissors' && <div className="relative">
                        <span className="text-5xl">✌️</span>
                        <div className="absolute -right-4 top-1/2 w-24 h-1 bg-gradient-to-r from-primary to-transparent animate-ping origin-left" />
                      </div>}
                    {battleState.animatingAttack === 'basic-punch' && <span className="text-4xl animate-bounce">💥</span>}
                    {battleState.animatingAttack === 'ultimate-jajanken' && <div className="relative">
                        <span className="text-7xl animate-ping">⚡</span>
                        <div className="absolute inset-0 w-24 h-24 bg-gradient-to-r from-primary via-accent to-primary rounded-full animate-pulse opacity-50" />
                      </div>}
                  </div>}
              </div>

              {/* VS indicator */}
              <div className="text-4xl font-bold text-primary animate-pulse">⚔️</div>

              {/* Enemies - Right Side */}
              <div className="flex items-center gap-3">
                {enemies.map(enemy => <div key={enemy.id} onClick={() => handleTargetSelect(enemy.id)} className={`relative flex flex-col items-center p-3 rounded-xl transition-all duration-300 w-32 ${enemy.defeated ? 'opacity-30 grayscale' : 'hover:scale-105 cursor-pointer'} ${selectedTarget === enemy.id ? 'ring-2 ring-primary bg-primary/10' : 'bg-card/50'}
                    ${battleState.selectedAttack && !enemy.defeated ? 'animate-pulse' : ''}
                    ${battleState.animatingAttack === enemy.attack.animation || battleState.animatingAttack === enemy.ultimate.animation ? 'animate-shake' : ''}`}>
                    {/* Punch effect on enemy when hit by Rock */}
                    {(battleState.animatingAttack === 'jajanken-rock' && selectedTarget === enemy.id) && (
                      <div className="absolute inset-0 z-30 flex items-center justify-center pointer-events-none">
                        <img 
                          src={punchGif} 
                          alt="Punch effect"
                          className="w-32 h-32 object-contain"
                        />
                      </div>
                    )}
                    
                    {/* Enemy sprite */}
                    <div className="w-24 h-24 flex items-center justify-center mb-2">
                      <img src={getEnemySprite(enemy.type)} alt={enemy.name} className="w-full h-full object-contain drop-shadow-lg transform -scale-x-100" style={{
                    filter: enemy.defeated ? 'grayscale(1)' : 'none'
                  }} />
                    </div>

                    <div className="text-center">
                      <span className="font-bold text-xs text-foreground block">{enemy.name}</span>
                      <span className="text-xs px-2 py-0.5 rounded-full bg-destructive/20 text-destructive">
                        {enemy.type}
                      </span>
                    </div>
                      
                    {/* Health & Energy bars */}
                    <div className="w-full mt-2 space-y-1">
                      <div className="flex items-center gap-1">
                        <Heart className="w-3 h-3 text-destructive" />
                        <Progress value={enemy.health / enemy.maxHealth * 100} className="h-2 flex-1" />
                      </div>
                      <div className="flex items-center gap-1 justify-center">
                        <Sparkles className="w-3 h-3 text-accent" />
                        <span className="text-xs">{enemy.ultimateCharge}/{enemy.ultimate.chargeRounds}</span>
                      </div>
                    </div>

                    {/* Attack animations */}
                    {battleState.animatingAttack === enemy.attack.animation && <div className="absolute -left-8 top-1/2 -translate-y-1/2 pointer-events-none z-10">
                        {enemy.type === 'hater' && <div className="w-24 h-2 bg-gradient-to-l from-primary to-transparent -rotate-12 animate-ping origin-right" />}
                        {enemy.type === 'spam' && <div className="relative">
                            <div className="w-12 h-12 border-4 border-accent rounded-full animate-spin" />
                          </div>}
                        {enemy.type === 'troll' && <div className="flex gap-1">
                            {[0, 1, 2].map(i => <span key={i} className="text-xl animate-bounce" style={{
                      animationDelay: `${i * 100}ms`
                    }}>
                                🃏
                              </span>)}
                          </div>}
                      </div>}

                    {/* Ultimate animations */}
                    {battleState.animatingAttack === enemy.ultimate.animation && <div className="absolute inset-0 pointer-events-none flex items-center justify-center rounded-xl overflow-hidden">
                        <div className="w-full h-full bg-gradient-to-r from-primary/50 via-accent/50 to-primary/50 animate-pulse" />
                      </div>}
                  </div>)}
              </div>
            </div>

            {/* Good comments */}
            {level.goodComments.map(gc => <div key={gc.id} className="flex items-start gap-3 p-3 rounded-lg bg-primary/10 mb-3">
                <div className="w-8 h-8 rounded-full bg-primary/30 flex items-center justify-center">✨</div>
                <div>
                  <span className="font-bold text-sm text-primary">{gc.author}</span>
                  <p className="text-sm text-muted-foreground">{gc.comment}</p>
                </div>
              </div>)}

            {/* Turn indicator */}
            <div className="absolute top-4 right-4">
              <span className={`px-4 py-2 rounded-full text-sm font-bold ${battleState.turn === 'player' ? 'bg-primary text-primary-foreground' : 'bg-destructive text-destructive-foreground'}`}>
                {battleState.turn === 'player' ? '🎯 Your Turn' : '⚡ Enemy Turn'}
              </span>
            </div>
          </div>
        </div>

        {/* Player HUD */}
        <div className="bg-card rounded-xl border border-border p-4 my-4">
          <div className="flex items-center gap-4">
            <div className="flex-1 space-y-2">
              <div className="flex justify-between mb-1">
                <span className="font-bold flex items-center gap-2">
                  <Heart className="w-4 h-4 text-destructive" /> Gon
                </span>
                <span className="text-sm">{playerHealth}/{player.maxHealth} HP</span>
              </div>
              <Progress value={playerHealth / player.maxHealth * 100} className="h-3" />
              
              <div className="flex justify-between mb-1">
                <span className="text-sm flex items-center gap-2">
                  <Zap className="w-4 h-4 text-accent" /> Energy
                </span>
                <span className="text-sm">{playerEnergy}/{player.maxEnergy}</span>
              </div>
              <Progress value={playerEnergy / player.maxEnergy * 100} className="h-2 bg-muted [&>div]:bg-accent" />
            </div>
            <div className="text-right">
              <p className="text-sm text-muted-foreground">Level {player.level}</p>
              <p className="text-xs text-primary">ATK: {player.attackPower}</p>
              <div className="flex items-center gap-1 mt-1">
                <Sparkles className={`w-4 h-4 ${ultReady ? 'text-primary animate-pulse' : 'text-muted-foreground'}`} />
                <span className="text-xs">{playerUltCharge}/{player.ultimate.chargeRounds}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Attack selection */}
        <div className="bg-card rounded-xl border border-border p-4 mb-4">
          <h3 className="text-lg font-bold mb-3">
            {battleState.selectedAttack ? `Tap a target for ${battleState.selectedAttack.name}` : 'Choose your attack:'}
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
            {player.attacks.map(attack => <Button key={attack.id} variant={battleState.selectedAttack?.id === attack.id ? 'default' : 'secondary'} className="h-auto py-3 flex flex-col items-center" onClick={() => handleAttackSelect(attack)} disabled={isAnimating || battleState.turn !== 'player' || playerEnergy < attack.energyCost}>
                <span className="font-bold">{attack.name}</span>
                <span className="text-xs opacity-75">{attack.damage + Math.floor(player.attackPower * 0.5)} DMG</span>
                <span className="text-xs text-accent">{attack.energyCost} EN</span>
              </Button>)}
            <Button variant={ultReady ? 'default' : 'outline'} className={`h-auto py-3 flex flex-col items-center ${ultReady ? 'bg-gradient-to-r from-primary to-accent animate-pulse' : ''}`} onClick={handleUltimateSelect} disabled={isAnimating || battleState.turn !== 'player' || !ultReady}>
              <span className="font-bold">ULTIMATE</span>
              <span className="text-xs opacity-75">{player.ultimate.damage + player.attackPower} DMG</span>
              <span className="text-xs">{ultReady ? 'READY!' : `${playerUltCharge}/${player.ultimate.chargeRounds}`}</span>
            </Button>
          </div>
        </div>

        {/* Battle log */}
        <div className="bg-muted rounded-xl p-4 max-h-24 overflow-y-auto">
          {battleState.battleLog.map((log, index) => <p key={index} className={`text-sm ${index === battleState.battleLog.length - 1 ? 'text-foreground font-medium' : 'text-muted-foreground'}`}>
              &gt; {log}
            </p>)}
        </div>
      </div>
    </div>;
};