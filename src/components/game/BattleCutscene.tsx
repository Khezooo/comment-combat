import { useEffect, useState } from 'react';
import { Level } from '@/types/game';
import gonSprite from '@/assets/sprites/gon.png';
import meruemSprite from '@/assets/sprites/meruem.jpeg';
import shizukuSprite from '@/assets/sprites/shizuku.png';
import hisokaSprite from '@/assets/sprites/hisoka.png';

interface BattleCutsceneProps {
  level: Level;
  onComplete: () => void;
}

export const BattleCutscene = ({ level, onComplete }: BattleCutsceneProps) => {
  const [phase, setPhase] = useState<'enter' | 'transform' | 'ready'>('enter');
  const [showPoof, setShowPoof] = useState<string[]>([]);

  const getEnemySprite = (type: string) => {
    switch (type) {
      case 'meruem': return meruemSprite;
      case 'shizuku': return shizukuSprite;
      case 'hisoka': return hisokaSprite;
      default: return null;
    }
  };

  useEffect(() => {
    const timer1 = setTimeout(() => setPhase('transform'), 1500);
    const timer2 = setTimeout(() => {
      // Show poof effects one by one
      level.enemies.forEach((enemy, i) => {
        setTimeout(() => {
          setShowPoof((prev) => [...prev, enemy.id]);
        }, i * 400);
      });
    }, 2000);
    const timer3 = setTimeout(() => setPhase('ready'), 2000 + level.enemies.length * 400 + 500);
    const timer4 = setTimeout(onComplete, 3500 + level.enemies.length * 400);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
      clearTimeout(timer4);
    };
  }, [level.enemies, onComplete]);

  return (
    <div className="fixed inset-0 bg-background z-50 flex items-center justify-center overflow-hidden">
      {/* Background flash */}
      <div className={`absolute inset-0 bg-primary/20 transition-opacity duration-500 ${
        phase === 'transform' ? 'opacity-100' : 'opacity-0'
      }`} />

      {/* Gon entering */}
      <div className={`absolute left-0 transition-all duration-1000 ${
        phase === 'enter' ? 'translate-x-20' : 'translate-x-[30vw]'
      }`}>
        <img src={gonSprite} alt="Gon" className="w-32 h-32 object-contain" />
      </div>

      {/* Comments transforming into enemies */}
      <div className="absolute right-20 flex flex-col gap-4">
        {level.enemies.map((enemy, index) => (
          <div key={enemy.id} className="relative">
            {/* Comment bubble (before transform) */}
            <div className={`transition-all duration-500 ${
              showPoof.includes(enemy.id) ? 'opacity-0 scale-0' : 'opacity-100 scale-100'
            }`}>
              <div className="bg-card border border-border rounded-lg px-4 py-2 max-w-[200px]">
                <p className="text-sm text-destructive">{enemy.comment}</p>
              </div>
            </div>

            {/* Poof effect */}
            {showPoof.includes(enemy.id) && (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="poof-effect animate-scale-in">
                  {['💥', '✨', '💫', '⭐'].map((emoji, i) => (
                    <span
                      key={i}
                      className="absolute text-2xl animate-ping"
                      style={{
                        animationDelay: `${i * 100}ms`,
                        transform: `rotate(${i * 90}deg) translateY(-20px)`,
                      }}
                    >
                      {emoji}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Enemy sprite (after transform) */}
            <div className={`absolute inset-0 flex items-center justify-center transition-all duration-300 ${
              showPoof.includes(enemy.id) ? 'opacity-100 scale-100' : 'opacity-0 scale-0'
            }`} style={{ animationDelay: '200ms' }}>
              {getEnemySprite(enemy.type) ? (
                <img 
                  src={getEnemySprite(enemy.type)!} 
                  alt={enemy.name} 
                  className="w-20 h-20 object-contain"
                />
              ) : (
                <div className="w-16 h-16 bg-enemy-troll rounded-full flex items-center justify-center text-2xl">
                  👹
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Ready text */}
      {phase === 'ready' && (
        <div className="absolute inset-0 flex items-center justify-center">
          <h1 className="text-6xl font-black text-primary animate-scale-in tracking-wider">
            BATTLE START!
          </h1>
        </div>
      )}

      {/* Level info */}
      <div className="absolute top-8 left-1/2 -translate-x-1/2">
        <h2 className="text-2xl font-bold text-foreground">
          Entering: {level.author}'s {level.type}
        </h2>
      </div>
    </div>
  );
};
