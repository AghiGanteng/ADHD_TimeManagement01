import React, { useState, useEffect } from "react";
import { RefreshCw, Play, Volume2, CheckCircle2, Trophy } from "lucide-react";

// Simplified Sudoku with 3 preset boards for robustness
const PRESETS = [
  {
    initial: [
      [5, 3, 0, 0, 7, 0, 0, 0, 0],
      [6, 0, 0, 1, 9, 5, 0, 0, 0],
      [0, 9, 8, 0, 0, 0, 0, 6, 0],
      [8, 0, 0, 0, 6, 0, 0, 0, 3],
      [4, 0, 0, 8, 0, 3, 0, 0, 1],
      [7, 0, 0, 0, 2, 0, 0, 0, 6],
      [0, 6, 0, 0, 0, 0, 2, 8, 0],
      [0, 0, 0, 4, 1, 9, 0, 0, 5],
      [0, 0, 0, 0, 8, 0, 0, 7, 9]
    ],
    solution: [
      [5, 3, 4, 6, 7, 8, 9, 1, 2],
      [6, 7, 2, 1, 9, 5, 3, 4, 8],
      [1, 9, 8, 3, 4, 2, 5, 6, 7],
      [8, 5, 9, 7, 6, 1, 4, 2, 3],
      [4, 2, 6, 8, 5, 3, 7, 9, 1],
      [7, 1, 3, 9, 2, 4, 8, 5, 6],
      [9, 6, 1, 5, 3, 7, 2, 8, 4],
      [2, 8, 7, 4, 1, 9, 6, 3, 5],
      [3, 4, 5, 2, 8, 6, 1, 7, 9]
    ]
  },
  {
    initial: [
      [0, 0, 0, 2, 6, 0, 7, 0, 1],
      [6, 8, 0, 0, 7, 0, 0, 9, 0],
      [1, 9, 0, 0, 0, 4, 5, 0, 0],
      [8, 2, 0, 1, 0, 0, 0, 4, 0],
      [0, 0, 4, 6, 0, 2, 9, 0, 0],
      [0, 5, 0, 0, 0, 3, 0, 2, 8],
      [0, 0, 9, 3, 0, 0, 0, 7, 4],
      [0, 4, 0, 0, 5, 0, 0, 3, 6],
      [7, 0, 3, 0, 1, 8, 0, 0, 0]
    ],
    solution: [
      [4, 3, 5, 2, 6, 9, 7, 8, 1],
      [6, 8, 2, 5, 7, 1, 4, 9, 3],
      [1, 9, 7, 8, 3, 4, 5, 6, 2],
      [8, 2, 6, 1, 9, 5, 3, 4, 7],
      [3, 7, 4, 6, 8, 2, 9, 1, 5],
      [9, 5, 1, 7, 4, 3, 6, 2, 8],
      [5, 1, 9, 3, 2, 6, 8, 7, 4],
      [2, 4, 8, 9, 5, 7, 1, 3, 6],
      [7, 6, 3, 4, 1, 8, 2, 5, 9]
    ]
  },
  {
    initial: [
      [1, 0, 0, 4, 8, 9, 0, 0, 6],
      [7, 3, 0, 0, 0, 0, 0, 4, 0],
      [0, 0, 0, 0, 0, 1, 2, 9, 5],
      [0, 0, 7, 1, 2, 0, 6, 0, 0],
      [5, 0, 0, 7, 0, 3, 0, 0, 8],
      [0, 0, 6, 0, 9, 5, 7, 0, 0],
      [9, 1, 4, 6, 0, 0, 0, 0, 0],
      [0, 2, 0, 0, 0, 0, 0, 3, 7],
      [8, 0, 0, 5, 1, 2, 0, 0, 4]
    ],
    solution: [
      [1, 5, 2, 4, 8, 9, 3, 7, 6],
      [7, 3, 9, 2, 5, 6, 8, 4, 1],
      [4, 6, 8, 3, 7, 1, 2, 9, 5],
      [3, 9, 7, 1, 2, 8, 6, 5, 4],
      [5, 4, 1, 7, 6, 3, 9, 2, 8],
      [2, 8, 6, 4, 9, 5, 7, 1, 3],
      [9, 1, 4, 6, 3, 7, 5, 8, 2],
      [6, 2, 5, 8, 4, 1, 1, 3, 7],
      [8, 7, 3, 5, 1, 2, 9, 6, 4]
    ]
  }
];

export function SudokuGame({ onRecordScore }: { onRecordScore?: (score: number, details: string) => void }) {
  const [presetIndex, setPresetIndex] = useState(0);
  const [grid, setGrid] = useState<number[][]>(() => 
    JSON.parse(JSON.stringify(PRESETS[0].initial))
  );
  const [selectedCell, setSelectedCell] = useState<{ r: number; c: number } | null>(null);
  const [errors, setErrors] = useState<{ [key: string]: boolean }>({});
  const [isWon, setIsWon] = useState(false);

  // Load preset on change
  useEffect(() => {
    setGrid(JSON.parse(JSON.stringify(PRESETS[presetIndex].initial)));
    setSelectedCell(null);
    setErrors({});
    setIsWon(false);
  }, [presetIndex]);

  const handleCellClick = (r: number, c: number) => {
    // Check if cell was interactive initially
    if (PRESETS[presetIndex].initial[r][c] !== 0) return;
    setSelectedCell({ r, c });
  };

  const handleNumberInput = (num: number) => {
    if (!selectedCell) return;
    const { r, c } = selectedCell;

    const newGrid = [...grid.map(row => [...row])];
    newGrid[r][c] = num;
    setGrid(newGrid);

    // Validate if matching preset solution
    const expected = PRESETS[presetIndex].solution[r][c];
    const newErrors = { ...errors };
    const key = `${r}-${c}`;

    if (num !== 0 && num !== expected) {
      newErrors[key] = true;
    } else {
      delete newErrors[key];
    }
    setErrors(newErrors);

    // Check Win Condition
    let won = true;
    for (let row = 0; row < 9; row++) {
      for (let col = 0; col < 9; col++) {
        if (newGrid[row][col] !== PRESETS[presetIndex].solution[row][col]) {
          won = false;
          break;
        }
      }
    }
    if (won) {
      setIsWon(true);
    }
  };

  const handleReset = () => {
    setGrid(JSON.parse(JSON.stringify(PRESETS[presetIndex].initial)));
    setSelectedCell(null);
    setErrors({});
    setIsWon(false);
  };

  const nextPreset = () => {
    setPresetIndex((prev) => (prev + 1) % PRESETS.length);
  };

  return (
    <div className="w-full max-w-lg mx-auto p-4 md:p-6 bg-surface-container/60 rounded-3xl border border-outline-variant/30 text-center animate-fade-in flex flex-col gap-5">
      <div className="flex justify-between items-center px-2">
        <h3 className="text-xl font-bold text-on-surface">Digital Sudoku</h3>
        <div className="flex gap-2">
          <button
            onClick={nextPreset}
            className="p-2.5 rounded-xl bg-surface-lowest border border-outline-variant/30 hover:border-primary/50 text-xs font-semibold text-primary transition-all flex items-center gap-1 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Next Board</span>
          </button>
          <button
            onClick={handleReset}
            className="p-2.5 rounded-xl bg-surface-lowest border border-outline-variant/30 hover:border-error/50 text-xs font-semibold text-on-surface-variant transition-all cursor-pointer"
          >
            Reset
          </button>
        </div>
      </div>

      {isWon && (
        <div className="flex flex-col gap-2 max-w-sm mx-auto w-full">
          <div className="p-4 rounded-2xl bg-primary/10 border border-primary/20 text-primary text-sm font-semibold flex items-center justify-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
            <span>Sudoku Clear! Brain is warmed up. Let's do great things!</span>
          </div>
          {onRecordScore && (
            <button
              onClick={() => {
                const diff = presetIndex === 0 ? "Easy" : presetIndex === 1 ? "Medium" : "Hard";
                const baseScore = presetIndex === 0 ? 300 : presetIndex === 1 ? 600 : 1000;
                onRecordScore(baseScore, `Menyelesaikan Sudoku ${diff} (Board #${presetIndex + 1})`);
              }}
              className="py-2.5 px-4 rounded-xl bg-teal-500/10 border border-teal-500/30 hover:bg-teal-500/25 text-teal-400 font-bold text-xs transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              <Trophy className="w-4 h-4 text-secondary animate-pulse" />
              <span>Simpan Skor ke Leaderboard</span>
            </button>
          )}
        </div>
      )}

      {/* Sudoku Grid */}
      <div className="grid grid-cols-9 gap-1 bg-surface-lowest p-2 rounded-2xl border border-outline-variant/20 shadow-inner max-w-sm mx-auto aspect-square w-full select-none">
        {grid.map((row, rIdx) =>
          row.map((val, cIdx) => {
            const isInitial = PRESETS[presetIndex].initial[rIdx][cIdx] !== 0;
            const isSelected = selectedCell?.r === rIdx && selectedCell?.c === cIdx;
            const hasError = errors[`${rIdx}-${cIdx}`];

            // Border styling to mark 3x3 subdivisions
            let borderClasses = "border-outline-variant/10";
            let rBorder = cIdx === 2 || cIdx === 5 ? "border-r border-r-outline-variant/40" : "";
            let bBorder = rIdx === 2 || rIdx === 5 ? "border-b border-b-outline-variant/40" : "";

            return (
              <div
                key={`${rIdx}-${cIdx}`}
                onClick={() => handleCellClick(rIdx, cIdx)}
                className={`aspect-square flex items-center justify-center text-sm md:text-base font-bold rounded-md transition-all cursor-pointer ${rBorder} ${bBorder} ${
                  isInitial
                    ? "bg-surface-container-high/60 text-on-surface/50"
                    : isSelected
                    ? "bg-primary/20 text-primary ring-2 ring-primary/40"
                    : hasError
                    ? "bg-error/10 text-error animate-pulse"
                    : "bg-surface-container/30 text-on-surface hover:bg-surface-container-high"
                }`}
              >
                {val !== 0 ? val : ""}
              </div>
            );
          })
        )}
      </div>

      {/* Input pad for interactive custom entry */}
      <div className="flex justify-center gap-1.5 md:gap-2 flex-wrap max-w-sm mx-auto w-full px-2">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
          <button
            key={num}
            onClick={() => handleNumberInput(num)}
            className="flex-1 min-w-[32px] h-10 rounded-xl bg-surface-lowest border border-outline-variant/20 hover:border-primary text-on-surface hover:text-primary font-bold text-sm transition-all cursor-pointer flex items-center justify-center"
          >
            {num}
          </button>
        ))}
        <button
          onClick={() => handleNumberInput(0)}
          className="px-4 h-10 rounded-xl bg-surface-lowest border border-outline-variant/20 hover:border-error text-on-surface-variant font-bold text-xs transition-all cursor-pointer flex items-center justify-center"
          title="Clear cell"
        >
          Clear
        </button>
      </div>
    </div>
  );
}
