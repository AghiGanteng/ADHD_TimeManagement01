import React, { useState, useEffect, useRef } from "react";
import { Play, RotateCcw, Award, Trophy } from "lucide-react";

export function DinoGame({ onRecordScore }: { onRecordScore?: (score: number, details: string) => void }) {
  const [gameState, setGameState] = useState<"idle" | "playing" | "gameover">("idle");
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(() => {
    return Number(localStorage.getItem("focusflow_dino_highscore") || 0);
  });

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const requestRef = useRef<number | null>(null);

  // Entities state relative values
  const dinoY = useRef(0);
  const dinoVelocity = useRef(0);
  const isJumping = useRef(false);

  // Obstacles state relative values
  const obstacles = useRef<{ x: number; width: number; height: number }[]>([]);
  const gameSpeed = useRef(6);
  const lastObstacleTime = useRef(0);

  // Constants
  const GRAVITY = 0.6;
  const JUMP_FORCE = -12;
  const DINO_WIDTH = 30;
  const DINO_HEIGHT = 40;
  const FLOOR_HEIGHT = 40;

  useEffect(() => {
    if (gameState === "playing") {
      // Start Loop
      lastObstacleTime.current = Date.now();
      obstacles.current = [];
      dinoY.current = 0;
      dinoVelocity.current = 0;
      isJumping.current = false;
      gameSpeed.current = 6;
      setScore(0);

      requestRef.current = requestAnimationFrame(updateGame);
    } else {
      if (requestRef.current) {
        cancelAnimationFrame(requestRef.current);
      }
    }
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [gameState]);

  // Jump trigger handler
  const triggerJump = () => {
    if (!isJumping.current && gameState === "playing") {
      dinoVelocity.current = JUMP_FORCE;
      isJumping.current = true;
    }
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === "Space" || e.code === "ArrowUp") {
        e.preventDefault();
        triggerJump();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [gameState]);

  const updateGame = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Clear Canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // DINO PHYSICS
    dinoVelocity.current += GRAVITY;
    dinoY.current += dinoVelocity.current;

    // Collision limit floor
    const dinoGroundY = canvas.height - FLOOR_HEIGHT - DINO_HEIGHT;
    if (dinoY.current >= dinoGroundY) {
      dinoY.current = dinoGroundY;
      dinoVelocity.current = 0;
      isJumping.current = false;
    }

    // DRAW FLOOR
    ctx.strokeStyle = "#454d66";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, canvas.height - FLOOR_HEIGHT);
    ctx.lineTo(canvas.width, canvas.height - FLOOR_HEIGHT);
    ctx.stroke();

    // DRAW DINO (Teal color, pixel-like outline)
    ctx.fillStyle = "#4fdbc8";
    ctx.fillRect(50, dinoY.current, DINO_WIDTH, DINO_HEIGHT);
    // Draw tiny eye
    ctx.fillStyle = "#0c142c";
    ctx.fillRect(72, dinoY.current + 8, 4, 4);

    // OBSTACLES GENERATION
    const now = Date.now();
    if (now - lastObstacleTime.current > 1200 + Math.random() * 800) {
      const obstacleHeight = 25 + Math.random() * 30;
      obstacles.current.push({
        x: canvas.width,
        width: 15,
        height: obstacleHeight
      });
      lastObstacleTime.current = now;
    }

    // MOVE & DRAW OBSTACLES (Amber cacti)
    ctx.fillStyle = "#ffb95f";
    let crashed = false;

    for (let i = obstacles.current.length - 1; i >= 0; i--) {
      const obs = obstacles.current[i];
      obs.x -= gameSpeed.current;

      // Draw obstacle rect
      ctx.fillRect(obs.x, canvas.height - FLOOR_HEIGHT - obs.height, obs.width, obs.height);

      // Score Increment when passing Dino
      if (obs.x + obs.width < 50 && obs.x + obs.width >= 50 - gameSpeed.current) {
        setScore((prev) => {
          const newScore = prev + 1;
          if (newScore > highScore) {
            setHighScore(newScore);
            localStorage.setItem("focusflow_dino_highscore", String(newScore));
          }
          return newScore;
        });

        // Speedup subtly over time
        gameSpeed.current += 0.2;
      }

      // COLLISION BOX CHECK
      const dinoLeft = 50;
      const dinoRight = 50 + DINO_WIDTH;
      const dinoTop = dinoY.current;
      const dinoBottom = dinoY.current + DINO_HEIGHT;

      const obsLeft = obs.x;
      const obsRight = obs.x + obs.width;
      const obsTop = canvas.height - FLOOR_HEIGHT - obs.height;
      const obsBottom = canvas.height - FLOOR_HEIGHT;

      if (
        dinoRight > obsLeft &&
        dinoLeft < obsRight &&
        dinoBottom > obsTop &&
        dinoTop < obsBottom
      ) {
        crashed = true;
      }

      // Remove offscreen
      if (obs.x < -20) {
        obstacles.current.splice(i, 1);
      }
    }

    if (crashed) {
      setGameState("gameover");
    } else {
      requestRef.current = requestAnimationFrame(updateGame);
    }
  };

  return (
    <div className="w-full max-w-sm mx-auto p-4 md:p-6 bg-surface-container/60 rounded-3xl border border-outline-variant/30 text-center animate-fade-in flex flex-col gap-4">
      <div className="flex justify-between items-center px-1">
        <div>
          <h3 className="text-xl font-bold text-on-surface">Dino Jump</h3>
          <p className="text-xs text-on-surface-variant font-medium">Visual-motor focus coordination</p>
        </div>
        <div className="flex items-center gap-1.5 text-xs font-bold text-orange-200">
          <Award className="w-4 h-4 text-secondary" />
          <span>Record: {highScore}</span>
        </div>
      </div>

      {/* Frame Canvas Container */}
      <div className="relative w-full aspect-[2/1] bg-[#0c142c] rounded-2xl overflow-hidden border border-outline-variant/20 shadow-inner flex flex-col items-center justify-center select-none">
        <canvas
          ref={canvasRef}
          width={360}
          height={180}
          onClick={triggerJump}
          className="w-full h-full cursor-pointer touch-none"
        />

        {/* Score indicator badge inside viewport */}
        <div className="absolute top-3 right-3 text-xs font-mono font-black text-primary bg-[#131b2e]/80 border border-outline-variant/10 px-2.5 py-1 rounded-md shadow-md">
          SCORE: {score}
        </div>

        {/* Start Game overlay */}
        {gameState === "idle" && (
          <div className="absolute inset-0 bg-[#060e20]/80 backdrop-blur-sm flex flex-col items-center justify-center p-4">
            <button
              onClick={() => setGameState("playing")}
              className="w-14 h-14 rounded-full bg-primary hover:bg-primary-container text-on-primary flex items-center justify-center text-lg shadow-lg hover:scale-105 active:scale-95 transition-all cursor-pointer"
            >
              <Play className="w-6 h-6 fill-currentColor ml-0.5" />
            </button>
            <span className="text-xs font-bold text-on-surface mt-3">
              Press <b>SPACE</b> or tap window to Jump rintangan
            </span>
          </div>
        )}

        {/* Game Over overlay */}
        {gameState === "gameover" && (
          <div className="absolute inset-0 bg-[#060e20]/85 backdrop-blur-sm flex flex-col items-center justify-center p-4">
            <span className="text-lg font-black text-error mb-1 tracking-tight">GAME OVER</span>
            <span className="text-xs font-semibold text-on-surface-variant mb-3">You warmed up with score {score}!</span>
            <div className="flex flex-col gap-2 w-full max-w-[180px]">
              <button
                onClick={() => setGameState("playing")}
                className="flex items-center justify-center gap-1.5 px-4.5 py-2 rounded-xl bg-surface-container-high hover:bg-surface-container-highest border border-outline-variant/30 text-xs font-bold text-primary hover:text-white cursor-pointer transition-all"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Retry</span>
              </button>
              {onRecordScore && score > 0 && (
                <button
                  onClick={() => {
                    onRecordScore(score, `Dino Jump (Skor: ${score})`);
                  }}
                  className="flex items-center justify-center gap-1.5 px-4.5 py-2 rounded-xl bg-teal-500/20 border border-teal-500/40 hover:bg-teal-500/35 text-xs font-bold text-teal-300 cursor-pointer transition-all"
                >
                  <Trophy className="w-3.5 h-3.5 text-secondary animate-pulse" />
                  <span>Simpan Skor</span>
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
