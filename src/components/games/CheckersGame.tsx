import React, { useState, useEffect } from "react";
import { HelpCircle, RefreshCw, Trophy, AlertCircle, Sparkles } from "lucide-react";

// Checkers Board Setup
// 1 = Teal Player (bottom rows), 2 = Amber Bot (top rows), 0 = Empty
// 11 = Teal King, 22 = Amber Bot King
// Red/dark squares only
const INITIAL_BOARD = [
  [0, 2, 0, 2, 0, 2, 0, 2],
  [2, 0, 2, 0, 2, 0, 2, 0],
  [0, 2, 0, 2, 0, 2, 0, 2],
  [0, 0, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 0, 0],
  [1, 0, 1, 0, 1, 0, 1, 0],
  [0, 1, 0, 1, 0, 1, 0, 1],
  [1, 0, 1, 0, 1, 0, 1, 0]
];

interface CellCoord {
  r: number;
  c: number;
}

export function CheckersGame({ onRecordScore }: { onRecordScore?: (score: number, details: string) => void }) {
  const [board, setBoard] = useState<number[][]>(INITIAL_BOARD);
  const [selectedPiece, setSelectedPiece] = useState<CellCoord | null>(null);
  const [turn, setTurn] = useState<"Teal" | "Amber">("Teal"); 
  const [log, setLog] = useState<string>("Your turn (Teal). Move diagonally forward.");
  const [isGameOver, setIsGameOver] = useState(false);
  const [winner, setWinner] = useState<string | null>(null);

  // Helper getters
  const getPieceOwner = (val: number) => {
    if (val === 1 || val === 11) return "Teal";
    if (val === 2 || val === 22) return "Amber";
    return null;
  };

  const isKing = (val: number) => val === 11 || val === 22;

  // Check move legality
  const validateMove = (from: CellCoord, to: CellCoord, boardState: number[][]): { valid: boolean; isJump: boolean } => {
    const val = boardState[from.r][from.c];
    if (val === 0) return { valid: false, isJump: false };

    const owner = getPieceOwner(val);
    const targetVal = boardState[to.r][to.c];
    if (targetVal !== 0) return { valid: false, isJump: false }; // target must be empty

    // Only allow diagonal move
    const dr = to.r - from.r;
    const dc = to.c - from.c;
    const absDr = Math.abs(dr);
    const absDc = Math.abs(dc);

    if (absDr !== absDc) return { valid: false, isJump: false };

    // Check direction (ordinary pieces can only move forward)
    if (!isKing(val)) {
      if (owner === "Teal" && dr > 0) return { valid: false, isJump: false }; // Teal moves UP (negative dr)
      if (owner === "Amber" && dr < 0) return { valid: false, isJump: false }; // Amber moves DOWN (positive dr)
    }

    // Normal move (1 square diagonal)
    if (absDr === 1) {
      return { valid: true, isJump: false };
    }

    // Jump capture move (2 squares diagonal)
    if (absDr === 2) {
      const midR = from.r + dr / 2;
      const midC = from.c + dc / 2;
      const midVal = boardState[midR][midC];
      const midOwner = getPieceOwner(midVal);

      if (midVal !== 0 && midOwner !== owner) {
        return { valid: true, isJump: true };
      }
    }

    return { valid: false, isJump: false };
  };

  const handleCellSelect = (r: number, c: number) => {
    if (isGameOver || turn === "Amber") return;

    const piece = board[r][c];

    if (selectedPiece) {
      // Execute attempt move
      const moveResult = validateMove(selectedPiece, { r, c }, board);
      if (moveResult.valid) {
        const newBoard = board.map(row => [...row]);
        let val = newBoard[selectedPiece.r][selectedPiece.c];

        // Capture mid-piece if jump
        if (moveResult.isJump) {
          const midR = selectedPiece.r + (r - selectedPiece.r) / 2;
          const midC = selectedPiece.c + (c - selectedPiece.c) / 2;
          newBoard[midR][midC] = 0;
        }

        // Become King check
        if (val === 1 && r === 0) {
          val = 11; // Teal King
        }

        newBoard[r][c] = val;
        newBoard[selectedPiece.r][selectedPiece.c] = 0;

        setBoard(newBoard);
        setSelectedPiece(null);

        // Check if game over (win condition)
        if (checkVictoryState(newBoard)) return;

        setTurn("Amber");
        setLog("Amber Bot is calculating its capture jumps...");
      } else {
        // change piece selection or reset
        if (getPieceOwner(piece) === "Teal") {
          setSelectedPiece({ r, c });
        } else {
          setSelectedPiece(null);
        }
      }
    } else {
      if (getPieceOwner(piece) === "Teal") {
        setSelectedPiece({ r, c });
      }
    }
  };

  // BOT AI turn triggered on state changes
  useEffect(() => {
    if (turn === "Amber" && !isGameOver) {
      const timeout = setTimeout(() => {
        makeBotDecision();
      }, 700);
      return () => clearTimeout(timeout);
    }
  }, [turn, isGameOver]);

  const makeBotDecision = () => {
    const jumps: { from: CellCoord; to: CellCoord }[] = [];
    const normalMoves: { from: CellCoord; to: CellCoord }[] = [];

    // Probe board for active pieces and calculate move possibilities
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        if (getPieceOwner(board[r][c]) === "Amber") {
          const from = { r, c };
          
          // Test diagonal coordinates (1 and 2 cells away)
          const offsets = [-2, -1, 1, 2];
          offsets.forEach((dr) => {
            offsets.forEach((dc) => {
              if (Math.abs(dr) === Math.abs(dc)) {
                const to = { r: r + dr, c: c + dc };
                if (to.r >= 0 && to.r < 8 && to.c >= 0 && to.c < 8) {
                  const check = validateMove(from, to, board);
                  if (check.valid) {
                    if (check.isJump) {
                      jumps.push({ from, to });
                    } else {
                      normalMoves.push({ from, to });
                    }
                  }
                }
              }
            });
          });
        }
      }
    }

    const newBoard = board.map(row => [...row]);

    // Priority 1: Mandatory captures/jumps
    if (jumps.length > 0) {
      const move = jumps[Math.floor(Math.random() * jumps.length)];
      let val = newBoard[move.from.r][move.from.c];

      // Eat/Capture inner
      const midR = move.from.r + (move.to.r - move.from.r) / 2;
      const midC = move.from.c + (move.to.c - move.from.c) / 2;
      newBoard[midR][midC] = 0;

      // King promotion
      if (val === 2 && move.to.r === 7) {
        val = 22;
      }

      newBoard[move.to.r][move.to.c] = val;
      newBoard[move.from.r][move.from.c] = 0;

      setBoard(newBoard);
      setTurn("Teal");
      setLog(`Bot jumped & captured from (${move.from.r}, ${move.from.c}) to (${move.to.r}, ${move.to.c})!`);
      checkVictoryState(newBoard);
    } 
    // Priority 2: Simple standard movement
    else if (normalMoves.length > 0) {
      const move = normalMoves[Math.floor(Math.random() * normalMoves.length)];
      let val = newBoard[move.from.r][move.from.c];

      if (val === 2 && move.to.r === 7) {
        val = 22;
      }

      newBoard[move.to.r][move.to.c] = val;
      newBoard[move.from.r][move.from.c] = 0;

      setBoard(newBoard);
      setTurn("Teal");
      setLog(`Bot moved standardly to (${move.to.r + 1}, ${move.to.c + 1}).`);
      checkVictoryState(newBoard);
    } else {
      // Bot is trapped and cannot make any move
      setIsGameOver(true);
      setWinner("Teal");
      setLog("No legal moves left for Amber Bot. You won Checkers!");
    }
  };

  const checkVictoryState = (currentBoard: number[][]): boolean => {
    let tealPiecesCount = 0;
    let amberPiecesCount = 0;

    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const owner = getPieceOwner(currentBoard[r][c]);
        if (owner === "Teal") tealPiecesCount++;
        if (owner === "Amber") amberPiecesCount++;
      }
    }

    if (tealPiecesCount === 0) {
      setIsGameOver(true);
      setWinner("Amber");
      setLog("Amber Bot cleared all pieces! Try again to boost tactics!");
      return true;
    }
    if (amberPiecesCount === 0) {
      setIsGameOver(true);
      setWinner("Teal");
      setLog("Victory! You captured all opponent Checkers!");
      return true;
    }
    return false;
  };

  const startNewGame = () => {
    setBoard(INITIAL_BOARD);
    setSelectedPiece(null);
    setTurn("Teal");
    setIsGameOver(false);
    setWinner(null);
    setLog("Your turn (Teal). Move diagonally forward.");
  };

  return (
    <div className="w-full max-w-lg mx-auto p-4 md:p-6 bg-surface-container/60 rounded-3xl border border-outline-variant/30 text-center animate-fade-in flex flex-col gap-5">
      <div className="flex justify-between items-center px-1">
        <div>
          <h3 className="text-xl font-bold text-on-surface">Cosmic Checkers</h3>
          <p className="text-xs text-on-surface-variant font-medium">Activate visual-spatial prediction</p>
        </div>
        <button
          onClick={startNewGame}
          className="p-2.5 rounded-xl bg-surface-lowest border border-outline-variant/30 hover:border-primary/50 text-xs font-semibold text-primary transition-all flex items-center gap-1 cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>New Game</span>
        </button>
      </div>

      <div className="p-3 text-xs font-semibold text-center rounded-xl bg-surface-lowest border border-outline-variant/10 text-on-surface-variant max-w-sm mx-auto w-full">
        {log}
      </div>

      {isGameOver && (
        <div className="flex flex-col gap-2.5 max-w-sm mx-auto w-full">
          <div className="p-4 rounded-2xl bg-primary/10 border border-primary/20 text-primary text-sm font-semibold flex items-center justify-center gap-2 max-w-sm mx-auto w-full">
            <Trophy className="w-5 h-5 text-secondary shrink-0" />
            <span>{winner === "Teal" ? "Sensational! Victory is yours." : "Bot got you. Play again to strengthen!"}</span>
          </div>
          {onRecordScore && (
            <button
              onClick={() => {
                const scoreVal = winner === "Teal" ? 800 : 100;
                const detailsMsg = winner === "Teal" ? "Menang vs Bot (Checkers)" : "Kalah vs Bot (Checkers - Partisipasi)";
                onRecordScore(scoreVal, detailsMsg);
              }}
              className="py-2.5 px-4 rounded-xl bg-teal-500/10 border border-teal-500/30 hover:bg-teal-500/25 text-teal-400 font-bold text-xs transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              <Trophy className="w-4 h-4 text-secondary animate-pulse" />
              <span>Simpan Skor ke Leaderboard</span>
            </button>
          )}
        </div>
      )}

      {/* Board Layout */}
      <div className="grid grid-cols-8 gap-0 p-1 bg-[#131b2e] rounded-2xl border border-outline-variant/30 shadow-inner max-w-sm mx-auto aspect-square w-full select-none overflow-hidden">
        {board.map((row, rIdx) =>
          row.map((val, cIdx) => {
            const isDarkSquare = (rIdx + cIdx) % 2 === 1;
            const isSelected = selectedPiece?.r === rIdx && selectedPiece?.c === cIdx;
            const owner = getPieceOwner(val);

            let squareClass = isDarkSquare ? "bg-surface-lowest" : "bg-transparent";
            if (isSelected) squareClass = "bg-primary/20 ring-2 ring-primary/40";

            return (
              <div
                key={`${rIdx}-${cIdx}`}
                onClick={() => isDarkSquare && handleCellSelect(rIdx, cIdx)}
                className={`aspect-square flex items-center justify-center relative cursor-pointer ${squareClass}`}
              >
                {/* Render piece disc */}
                {val !== 0 && (
                  <div
                    className={`w-4/5 h-4/5 rounded-full flex items-center justify-center border-2 transition-all shadow-md transform active:scale-95 ${
                      owner === "Teal"
                        ? "bg-gradient-to-br from-primary to-primary-container border-teal-300"
                        : "bg-gradient-to-br from-secondary to-secondary-container border-orange-300"
                    }`}
                  >
                    {/* Crown symbol indicating King */}
                    {isKing(val) && (
                      <Sparkles className="w-4 h-4 text-white drop-shadow animate-pulse" />
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
