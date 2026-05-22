import React, { useState } from "react";
import { RefreshCw, Trophy, Sparkles } from "lucide-react";

export function TicTacToeGame({ onRecordScore }: { onRecordScore?: (score: number, details: string) => void }) {
  const [board, setBoard] = useState<(string | null)[]>(Array(9).fill(null));
  const [isXNext, setIsXNext] = useState(true); // Player = "X", Bot = "O"
  const [winner, setWinner] = useState<string | null>(null);
  const [winningLine, setWinningLine] = useState<number[] | null>(null);

  const winningCombinations = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
    [0, 3, 6], [1, 4, 7], [2, 5, 8], // Columns
    [0, 4, 8], [2, 4, 6]             // Diagonals
  ];

  const checkWinner = (squares: (string | null)[]) => {
    for (let combo of winningCombinations) {
      const [a, b, c] = combo;
      if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
        return { winnerName: squares[a], line: combo };
      }
    }
    return null;
  };

  const minimaxLogics = (squares: (string | null)[], depth: number, isMaximizing: boolean): number => {
    const scoreCheck = checkWinner(squares);
    if (scoreCheck) {
      return scoreCheck.winnerName === "O" ? 10 - depth : depth - 10;
    }
    if (!squares.includes(null)) return 0; // Draw

    if (isMaximizing) {
      let maxEval = -Infinity;
      for (let i = 0; i < 9; i++) {
        if (squares[i] === null) {
          squares[i] = "O";
          const scoreEval = minimaxLogics(squares, depth + 1, false);
          squares[i] = null;
          maxEval = Math.max(maxEval, scoreEval);
        }
      }
      return maxEval;
    } else {
      let minEval = Infinity;
      for (let i = 0; i < 9; i++) {
        if (squares[i] === null) {
          squares[i] = "X";
          const scoreEval = minimaxLogics(squares, depth + 1, true);
          squares[i] = null;
          minEval = Math.min(minEval, scoreEval);
        }
      }
      return minEval;
    }
  };

  const getBestMove = (squares: (string | null)[]): number => {
    let bestScore = -Infinity;
    let move = 0;
    for (let i = 0; i < 9; i++) {
      if (squares[i] === null) {
        squares[i] = "O";
        const score = minimaxLogics(squares, 0, false);
        squares[i] = null;
        if (score > bestScore) {
          bestScore = score;
          move = i;
        }
      }
    }
    return move;
  };

  const handleCellClick = (idx: number) => {
    if (board[idx] || winner || !isXNext) return;

    // Player Moves "X"
    const newBoard = [...board];
    newBoard[idx] = "X";
    setBoard(newBoard);

    const winStatus = checkWinner(newBoard);
    if (winStatus) {
      setWinner(winStatus.winnerName);
      setWinningLine(winStatus.line);
      return;
    }

    if (!newBoard.includes(null)) {
      setWinner("Draw");
      return;
    }

    // Bot Moves "O"
    setIsXNext(false);
    setTimeout(() => {
      const botIdx = getBestMove(newBoard);
      newBoard[botIdx] = "O";
      setBoard(newBoard);

      const botWinStatus = checkWinner(newBoard);
      if (botWinStatus) {
        setWinner(botWinStatus.winnerName);
        setWinningLine(botWinStatus.line);
      } else if (!newBoard.includes(null)) {
        setWinner("Draw");
      }
      setIsXNext(true);
    }, 450);
  };

  const handleReset = () => {
    setBoard(Array(9).fill(null));
    setIsXNext(true);
    setWinner(null);
    setWinningLine(null);
  };

  return (
    <div className="w-full max-w-sm mx-auto p-4 md:p-6 bg-surface-container/60 rounded-3xl border border-outline-variant/30 text-center animate-fade-in flex flex-col gap-5">
      <div className="flex justify-between items-center px-1">
        <div>
          <h3 className="text-xl font-bold text-on-surface">Space Tic-Tac-Toe</h3>
          <p className="text-xs text-on-surface-variant font-medium">Quick focus reflex booster</p>
        </div>
        <button
          onClick={handleReset}
          className="p-2.5 rounded-xl bg-surface-lowest border border-outline-variant/30 hover:border-primary/50 text-xs font-semibold text-primary transition-all flex items-center gap-1 cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Reset</span>
        </button>
      </div>

      {winner && (
        <div className="flex flex-col gap-2 max-w-sm mx-auto w-full">
          <div className="p-4 rounded-2xl bg-primary/10 border border-primary/20 text-primary text-sm font-semibold flex items-center justify-center gap-2">
            {winner === "Draw" ? (
              <span>Cat's Game! It's a neat draw.</span>
            ) : (
              <>
                <Trophy className="w-5 h-5 text-secondary animate-bounce shrink-0" />
                <span>{winner === "X" ? "Victory! You defeated the Unbeatable AI." : "AI wins! Warm up complete, try again!"}</span>
              </>
            )}
          </div>
          {onRecordScore && (
            <button
              onClick={() => {
                const scoreVal = winner === "X" ? 350 : winner === "Draw" ? 100 : 30;
                const detailsMsg = winner === "X" ? "Menang vs AI (Tic-Tac-Toe)" : winner === "Draw" ? "Remis vs AI (Tic-Tac-Toe)" : "Kalah vs AI (Tic-Tac-Toe - Partisipasi)";
                onRecordScore(scoreVal, detailsMsg);
              }}
              className="py-2 px-4 rounded-xl bg-teal-500/10 border border-teal-500/30 hover:bg-teal-500/25 text-teal-400 font-bold text-xs transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              <Trophy className="w-4 h-4 text-secondary animate-pulse" />
              <span>Simpan Skor ke Leaderboard</span>
            </button>
          )}
        </div>
      )}

      {/* Grid Layout */}
      <div className="grid grid-cols-3 gap-2 bg-[#131b2e] p-3 rounded-2xl border border-outline-variant/20 shadow-inner max-w-[280px] mx-auto aspect-square w-full select-none">
        {board.map((cell, idx) => {
          const isWinningCell = winningLine?.includes(idx);
          return (
            <button
              key={idx}
              onClick={() => handleCellClick(idx)}
              className={`rounded-xl flex items-center justify-center text-4xl font-black transition-all ${
                isWinningCell
                  ? "bg-primary text-on-primary shadow-lg shadow-primary/20 animate-pulse"
                  : cell === "X"
                  ? "bg-surface-lowest text-primary"
                  : cell === "O"
                  ? "bg-surface-lowest text-secondary"
                  : "bg-surface-container hover:bg-surface-container-high cursor-pointer"
              }`}
            >
              {cell}
            </button>
          );
        })}
      </div>
    </div>
  );
}
