import { useState, useEffect } from 'react';
import { Level } from '@/types/game';
import meruemSprite from '@/assets/sprites/meruem.jpeg';
import shizukuSprite from '@/assets/sprites/shizuku.png';
import hisokaSprite from '@/assets/sprites/hisoka.png';

interface BattleCutsceneProps {
  level: Level;
  onComplete: () => void;
}

export const BattleCutscene = ({ level, onComplete }: BattleCutsceneProps) => {
  const [phase, setPhase] = useState<'entering' | 'transforming' | 'ready'>('entering');
  const [transformedEnemies, setTransformedEnemies] = useState<string[]>([]);

  const getEnemySprite = (type: string) => {
    switch (type) {
      case 'hater': return meruemSprite;
      case 'spam': return shizukuSprite;
      case 'troll': return hisokaSprite;
      default: return hisokaSprite;
    }
  };

  useEffect(() => {
    const timer1 = setTimeout(() => {
      setPhase('transforming');
    }, 1200);

    return () => clearTimeout(timer1);
  }, []);

  useEffect(() => {
    if (phase === 'transforming') {
      level.enemies.forEach((enemy, index) => {
        setTimeout(() => {
          setTransformedEnemies(prev => [...prev, enemy.id]);
        }, index * 600);
      });

      const timer = setTimeout(() => {
        setPhase('ready');
        setTimeout(onComplete, 800);
      }, level.enemies.length * 600 + 500);

      return () => clearTimeout(timer);
    }
  }, [phase, level.enemies, onComplete]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-background via-card to-background flex items-center justify-center p-4">
      <div className="max-w-2xl w-full">
        <div className="bg-card rounded-t-xl border border-border p-4 flex items-center gap-3">
          <span className="text-3xl">{level.avatar}</span>
          <div>
            <p className="font-bold text-foreground">{level.author}</p>
            <p className="text-sm text-muted-foreground">{level.caption}</p>
          </div>
        </div>

        <div className="bg-card border-x border-b border-border rounded-b-xl p-4">
          <p className="text-sm font-semibold text-muted-foreground mb-4">💬 Comments</p>

          <div className="space-y-4">
            {level.enemies.map((enemy, index) => {
              const isTransformed = transformedEnemies.includes(enemy.id);

              return (
                <div
                  key={enemy.id}
                  className={`relative transition-all duration-500 ${
                    phase === 'entering' ? 'animate-fade-in' : ''
                  }`}
                  style={{ animationDelay: `${index * 200}ms` }}
                >
                  {isTransformed && (
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
                      <div className="absolute w-32 h-32 rounded-full bg-gradient-to-r from-primary/60 via-accent/60 to-primary/60 animate-ping" />
                      <div className="absolute w-24 h-24 rounded-full bg-primary/40 animate-pulse" />
                      <div className="text-5xl animate-bounce">💥</div>
                    </div>
                  )}

                  <div className={`flex items-start gap-3 p-3 rounded-lg transition-all duration-500 ${
                    isTransformed 
                      ? 'bg-destructive/20 scale-105' 
                      : 'bg-muted'
                  }`}>
                    <div className={`w-12 h-12 rounded-full overflow-hidden flex-shrink-0 transition-all duration-500 ${
                      isTransformed ? 'ring-2 ring-destructive' : ''
                    }`}>
                      {isTransformed ? (
                        <img 
                          src={getEnemySprite(enemy.type)} 
                          alt={enemy.name}
                          className="w-full h-full object-cover animate-scale-in"
                          style={{ mixBlendMode: 'multiply' }}
                        />
                      ) : (
                        <div className="w-full h-full bg-muted-foreground/30 flex items-center justify-center text-xl">
                          💬
                        </div>
                      )}
                    </div>

                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`font-bold text-sm transition-colors duration-500 ${
                          isTransformed ? 'text-destructive' : 'text-foreground'
                        }`}>
                          {isTransformed ? enemy.name : 'anonymous_user'}
                        </span>
                        {isTransformed && (
                          <span className="text-xs px-2 py-0.5 rounded-full bg-destructive/30 text-destructive animate-fade-in">
                            {enemy.type}
                          </span>
                        )}
                      </div>
                      <p className={`text-sm transition-colors duration-500 ${
                        isTransformed ? 'text-destructive/80' : 'text-muted-foreground'
                      }`}>
                        {enemy.comment}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {phase === 'ready' && (
            <div className="mt-6 text-center animate-scale-in">
              <p className="text-2xl font-bold text-primary">⚔️ BATTLE START! ⚔️</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
