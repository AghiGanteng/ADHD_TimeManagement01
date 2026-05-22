import React, { useState, useEffect } from "react";
import { HelpCircle, RefreshCw, Trophy, AlertCircle, Lightbulb, ShieldAlert, CheckCircle2 } from "lucide-react";
import { motion } from "motion/react";

// Standard starting board pieces setup
// Uppercase = White, Lowercase = Black
// P/p: Pawn, R/r: Rook, N/n: Knight, B/b: Bishop, Q/q: Queen, K/k: King
const INITIAL_BOARD = [
  ["r", "n", "b", "q", "k", "b", "n", "r"],
  ["p", "p", "p", "p", "p", "p", "p", "p"],
  ["", "", "", "", "", "", "", ""],
  ["", "", "", "", "", "", "", ""],
  ["", "", "", "", "", "", "", ""],
  ["", "", "", "", "", "", "", ""],
  ["P", "P", "P", "P", "P", "P", "P", "P"],
  ["R", "N", "B", "Q", "K", "B", "N", "R"]
];

const generateInitialPieceIds = () => {
  const ids: string[][] = [];
  for (let r = 0; r < 8; r++) {
    const rowIds: string[] = [];
    for (let c = 0; c < 8; c++) {
      if (INITIAL_BOARD[r][c] !== "") {
        rowIds.push(`${INITIAL_BOARD[r][c]}_${r}_${c}`);
      } else {
        rowIds.push("");
      }
    }
    ids.push(rowIds);
  }
  return ids;
};

interface CellCoord {
  r: number;
  c: number;
}

export function ChessGame({ onRecordScore }: { onRecordScore?: (score: number, details: string) => void }) {
  const [board, setBoard] = useState<string[][]>(INITIAL_BOARD);
  const [pieceIds, setPieceIds] = useState<string[][]>(() => generateInitialPieceIds());
  const [selectedCell, setSelectedCell] = useState<CellCoord | null>(null);
  const [turn, setTurn] = useState<"White" | "Black">("White");
  const [difficulty, setDifficulty] = useState<"tutorial" | "amateur" | "easy" | "medium">("tutorial");
  const [log, setLog] = useState<string>("Giliran Putih. Silakan pilih keping untuk menguji strategi!");
  const [isGameOver, setIsGameOver] = useState(false);
  const [winner, setWinner] = useState<string | null>(null);
  const [pendingPromotion, setPendingPromotion] = useState<{ from: CellCoord; to: CellCoord } | null>(null);

  // Castling rights tracking states
  const [hasWhiteKingMoved, setHasWhiteKingMoved] = useState(false);
  const [hasWhiteRook0Moved, setHasWhiteRook0Moved] = useState(false);
  const [hasWhiteRook7Moved, setHasWhiteRook7Moved] = useState(false);
  const [hasBlackKingMoved, setHasBlackKingMoved] = useState(false);
  const [hasBlackRook0Moved, setHasBlackRook0Moved] = useState(false);
  const [hasBlackRook7Moved, setHasBlackRook7Moved] = useState(false);

  // Piece vectors/render dictionary
  const pieceSymbols: { [key: string]: string } = {
    r: "♜", n: "♞", b: "♝", q: "♛", k: "♚", p: "♟",
    R: "♖", N: "♘", B: "♗", Q: "♕", K: "♔", P: "♙"
  };

  const isWhitePiece = (p: string) => p !== "" && p === p.toUpperCase();
  const isBlackPiece = (p: string) => p !== "" && p === p.toLowerCase();

  const getChessNotation = (r: number, c: number): string => {
    const file = String.fromCharCode(65 + c); // A-H
    const rank = 8 - r; // 8-1
    return `${file}${rank}`;
  };

  const getPieceNameInIndonesian = (p: string): string => {
    switch (p.toUpperCase()) {
      case "P": return "Pion";
      case "R": return "Benteng";
      case "N": return "Kuda";
      case "B": return "Gajah";
      case "Q": return "Ratu";
      case "K": return "Raja";
      default: return "Keping";
    }
  };

  // Basic Move Validator for simple gameplay
  const canMove = (from: CellCoord, to: CellCoord, boardState: string[][]): boolean => {
    const piece = boardState[from.r][from.c];
    if (!piece) return false;

    const target = boardState[to.r][to.c];
    // Cannot capture own color piece
    if (isWhitePiece(piece) && isWhitePiece(target)) return false;
    if (isBlackPiece(piece) && isBlackPiece(target)) return false;

    const dr = to.r - from.r;
    const dc = to.c - from.c;
    const absDr = Math.abs(dr);
    const absDc = Math.abs(dc);

    switch (piece.toUpperCase()) {
      case "P": // Pawn
        if (piece === "P") { // White Pawn (Moves up)
          if (dr === -1 && dc === 0 && target === "") return true;
          if (dr === -2 && dc === 0 && from.r === 6 && boardState[5][from.c] === "" && target === "") return true;
          if (dr === -1 && Math.abs(dc) === 1 && target !== "") return true; // capture
        } else { // Black Pawn (Moves down)
          if (dr === 1 && dc === 0 && target === "") return true;
          if (dr === 2 && dc === 0 && from.r === 1 && boardState[2][from.c] === "" && target === "") return true;
          if (dr === 1 && Math.abs(dc) === 1 && target !== "") return true; // capture
        }
        return false;

      case "R": // Rook (straight lines)
        if (dr !== 0 && dc !== 0) return false;
        return isPathClear(from, to, boardState);

      case "N": // Knight (L shape)
        return (absDr === 2 && absDc === 1) || (absDr === 1 && absDc === 2);

      case "B": // Bishop (diagonals)
        if (absDr !== absDc) return false;
        return isPathClear(from, to, boardState);

      case "Q": // Queen (bishop + rook)
        if (dr !== 0 && dc !== 0 && absDr !== absDc) return false;
        return isPathClear(from, to, boardState);

      case "K": // King (1 step)
        return absDr <= 1 && absDc <= 1;

      default:
        return false;
    }
  };

  const isPathClear = (from: CellCoord, to: CellCoord, boardState: string[][]): boolean => {
    const rStep = Math.sign(to.r - from.r);
    const cStep = Math.sign(to.c - from.c);

    let currR = from.r + rStep;
    let currC = from.c + cStep;

    while (currR !== to.r || currC !== to.c) {
      if (currR < 0 || currR >= 8 || currC < 0 || currC >= 8) return false;
      if (boardState[currR][currC] !== "") return false;
      currR += rStep;
      currC += cStep;
    }
    return true;
  };

  // Finds King position
  const findKing = (color: "White" | "Black", boardState: string[][]): CellCoord | null => {
    const targetKing = color === "White" ? "K" : "k";
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        if (boardState[r][c] === targetKing) {
          return { r, c };
        }
      }
    }
    return null;
  };

  // Finds a piece of a given type and color
  const findPiece = (color: "White" | "Black", type: string, boardState: string[][]): CellCoord | null => {
    const target = color === "White" ? type.toUpperCase() : type.toLowerCase();
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        if (boardState[r][c] === target) {
          return { r, c };
        }
      }
    }
    return null;
  };

  // Is a coordinate under direct attack from enemy color?
  const isPieceUnderAttack = (pos: CellCoord, color: "White" | "Black", boardState: string[][]): boolean => {
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const piece = boardState[r][c];
        if (piece === "") continue;
        if (color === "White" && isBlackPiece(piece)) {
          if (canMove({ r, c }, pos, boardState)) return true;
        } else if (color === "Black" && isWhitePiece(piece)) {
          if (canMove({ r, c }, pos, boardState)) return true;
        }
      }
    }
    return false;
  };

  // Is Queen in check/threatened? (colloquially called "Ster" or "Stir" in Indonesia)
  const isQueenInSter = (color: "White" | "Black", boardState: string[][]): boolean => {
    const queenPos = findPiece(color, "Q", boardState);
    if (!queenPos) return false;
    return isPieceUnderAttack(queenPos, color, boardState);
  };

  // Is King in check?
  const isKingInCheck = (color: "White" | "Black", boardState: string[][]): boolean => {
    const kingPos = findKing(color, boardState);
    if (!kingPos) return false;

    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const piece = boardState[r][c];
        if (piece === "") continue;
        if (color === "White" && isBlackPiece(piece)) {
          if (canMove({ r, c }, kingPos, boardState)) return true;
        } else if (color === "Black" && isWhitePiece(piece)) {
          if (canMove({ r, c }, kingPos, boardState)) return true;
        }
      }
    }
    return false;
  };

  // Check if safe (does not maintain or place own king in check)
  const isMoveSafe = (from: CellCoord, to: CellCoord, boardState: string[][], color: "White" | "Black"): boolean => {
    const newBoard = boardState.map(row => [...row]);
    newBoard[to.r][to.c] = boardState[from.r][from.c];
    newBoard[from.r][from.c] = "";

    return !isKingInCheck(color, newBoard);
  };

  // Complete chess move validator
  const isLegalMove = (from: CellCoord, to: CellCoord, boardState: string[][]): boolean => {
    if (canCastle(from, to, boardState)) return true;
    if (!canMove(from, to, boardState)) return false;
    const piece = boardState[from.r][from.c];
    const color = isWhitePiece(piece) ? "White" : "Black";
    return isMoveSafe(from, to, boardState, color);
  };

  // Check if a move is a valid castling action
  const canCastle = (from: CellCoord, to: CellCoord, boardState: string[][]): boolean => {
    const piece = boardState[from.r][from.c];
    if (piece === "K") { // White King
      if (from.r === 7 && from.c === 4) {
        if (to.r === 7 && to.c === 6) { // Kingside
          if (hasWhiteKingMoved || hasWhiteRook7Moved) return false;
          if (boardState[7][7] !== "R") return false;
          if (boardState[7][5] !== "" || boardState[7][6] !== "") return false;
          if (isKingInCheck("White", boardState)) return false;
          if (!isMoveSafe({ r: 7, c: 4 }, { r: 7, c: 5 }, boardState, "White")) return false;
          if (!isMoveSafe({ r: 7, c: 4 }, { r: 7, c: 6 }, boardState, "White")) return false;
          return true;
        }
        if (to.r === 7 && to.c === 2) { // Queenside
          if (hasWhiteKingMoved || hasWhiteRook0Moved) return false;
          if (boardState[7][0] !== "R") return false;
          if (boardState[7][1] !== "" || boardState[7][2] !== "" || boardState[7][3] !== "") return false;
          if (isKingInCheck("White", boardState)) return false;
          if (!isMoveSafe({ r: 7, c: 4 }, { r: 7, c: 3 }, boardState, "White")) return false;
          if (!isMoveSafe({ r: 7, c: 4 }, { r: 7, c: 2 }, boardState, "White")) return false;
          return true;
        }
      }
    } else if (piece === "k") { // Black King
      if (from.r === 0 && from.c === 4) {
        if (to.r === 0 && to.c === 6) { // Kingside
          if (hasBlackKingMoved || hasBlackRook7Moved) return false;
          if (boardState[0][7] !== "r") return false;
          if (boardState[0][5] !== "" || boardState[0][6] !== "") return false;
          if (isKingInCheck("Black", boardState)) return false;
          if (!isMoveSafe({ r: 0, c: 4 }, { r: 0, c: 5 }, boardState, "Black")) return false;
          if (!isMoveSafe({ r: 0, c: 4 }, { r: 0, c: 6 }, boardState, "Black")) return false;
          return true;
        }
        if (to.r === 0 && to.c === 2) { // Queenside
          if (hasBlackKingMoved || hasBlackRook0Moved) return false;
          if (boardState[0][0] !== "r") return false;
          if (boardState[0][1] !== "" || boardState[0][2] !== "" || boardState[0][3] !== "") return false;
          if (isKingInCheck("Black", boardState)) return false;
          if (!isMoveSafe({ r: 0, c: 4 }, { r: 0, c: 3 }, boardState, "Black")) return false;
          if (!isMoveSafe({ r: 0, c: 4 }, { r: 0, c: 2 }, boardState, "Black")) return false;
          return true;
        }
      }
    }
    return false;
  };

  const updateCastlingRightsAfterMove = (from: CellCoord, to: CellCoord, piece: string) => {
    if (piece === "K") setHasWhiteKingMoved(true);
    if (piece === "k") setHasBlackKingMoved(true);
    if (piece === "R" || piece === "r") {
      if (from.r === 7 && from.c === 0) setHasWhiteRook0Moved(true);
      if (from.r === 7 && from.c === 7) setHasWhiteRook7Moved(true);
      if (from.r === 0 && from.c === 0) setHasBlackRook0Moved(true);
      if (from.r === 0 && from.c === 7) setHasBlackRook7Moved(true);
    }
    // Also if a rook gets captured, the castling right is lost for that rook
    if (to.r === 7 && to.c === 0) setHasWhiteRook0Moved(true);
    if (to.r === 7 && to.c === 7) setHasWhiteRook7Moved(true);
    if (to.r === 0 && to.c === 0) setHasBlackRook0Moved(true);
    if (to.r === 0 && to.c === 7) setHasBlackRook7Moved(true);
  };

  const hasLegalMoves = (color: "White" | "Black", boardState: string[][]): boolean => {
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const piece = boardState[r][c];
        if (piece === "") continue;
        const pColor = isWhitePiece(piece) ? "White" : "Black";
        if (pColor !== color) continue;

        for (let tr = 0; tr < 8; tr++) {
          for (let tc = 0; tc < 8; tc++) {
            if (isLegalMove({ r, c }, { r: tr, c: tc }, boardState)) {
              return true;
            }
          }
        }
      }
    }
    return false;
  };

  // SUGGESTION: Best moves for White (under Tutorial mode)
  const getSuggestedMove = (boardState: string[][]): { from: CellCoord; to: CellCoord; score: number } | null => {
    const suggestions: { from: CellCoord; to: CellCoord; score: number }[] = [];

    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        if (isWhitePiece(boardState[r][c])) {
          const from = { r, c };
          for (let tr = 0; tr < 8; tr++) {
            for (let tc = 0; tc < 8; tc++) {
              const to = { r: tr, c: tc };
              if (isLegalMove(from, to, boardState)) {
                let score = 0;
                const target = boardState[tr][tc];
                const piece = boardState[r][c];

                // Value of immediate capture
                if (target !== "") {
                  const valMap: { [key: string]: number } = { p: 15, n: 40, b: 40, r: 60, q: 110, k: 9000 };
                  score += (valMap[target] || 15) * 2;
                }

                // Positional progression forward for pawns
                if (piece === "P") {
                  score += (7 - tr) * 2;
                }
                // Central core layout control (D4, E4, etc)
                if (tr >= 3 && tr <= 4 && tc >= 3 && tc <= 4) {
                  score += 6;
                }

                // Safety post-move analysis
                const mockBoard = boardState.map(row => [...row]);
                mockBoard[to.r][to.c] = piece;
                mockBoard[from.r][from.c] = "";
                let isDestThreatened = false;
                for (let br = 0; br < 8; br++) {
                  for (let bc = 0; bc < 8; bc++) {
                    if (isBlackPiece(mockBoard[br][bc])) {
                      if (canMove({ r: br, c: bc }, to, mockBoard)) {
                        isDestThreatened = true;
                        break;
                      }
                    }
                  }
                }
                if (isDestThreatened) {
                  const valMap: { [key: string]: number } = { P: 10, N: 30, B: 30, R: 50, Q: 90, K: 9000 };
                  score -= (valMap[piece] || 10);
                }

                suggestions.push({ from, to, score });
              }
            }
          }
        }
      }
    }

    if (suggestions.length === 0) return null;
    suggestions.sort((a, b) => b.score - a.score);
    return suggestions[0];
  };

  // ANCAMAN: Threatened White Pieces list (under Tutorial mode)
  const getThreatenedCoordinates = (boardState: string[][]): CellCoord[] => {
    const list: CellCoord[] = [];
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        if (isWhitePiece(boardState[r][c])) {
          let hasThreat = false;
          for (let br = 0; br < 8; br++) {
            for (let bc = 0; bc < 8; bc++) {
              if (isBlackPiece(boardState[br][bc])) {
                if (canMove({ r: br, c: bc }, { r, c }, boardState)) {
                  hasThreat = true;
                  break;
                }
              }
            }
            if (hasThreat) break;
          }
          if (hasThreat) {
            list.push({ r, c });
          }
        }
      }
    }
    return list;
  };

  // Human clicks board
  const handleCellClick = (r: number, c: number) => {
    if (isGameOver || turn === "Black" || pendingPromotion) return;

    const clickedPiece = board[r][c];

    if (selectedCell) {
      const piece = board[selectedCell.r][selectedCell.c];
      if (isLegalMove(selectedCell, { r, c }, board)) {
        // Check if pawn promotion
        if (piece === "P" && r === 0) {
          setPendingPromotion({ from: selectedCell, to: { r, c } });
          return;
        }

        // Standard move / Castling
        const newBoard = board.map(row => [...row]);
        const newPieceIds = pieceIds.map(row => [...row]);
        const pieceId = pieceIds[selectedCell.r][selectedCell.c];

        // Apply Castling logic if moving King 2 columns
        if (piece === "K" && selectedCell.r === 7 && selectedCell.c === 4 && Math.abs(c - selectedCell.c) === 2) {
          if (c === 6) { // Kingside
            newBoard[7][6] = "K";
            newBoard[7][5] = "R";
            newBoard[7][4] = "";
            newBoard[7][7] = "";

            newPieceIds[7][6] = pieceIds[7][4];
            newPieceIds[7][5] = pieceIds[7][7];
            newPieceIds[7][4] = "";
            newPieceIds[7][7] = "";
          } else if (c === 2) { // Queenside
            newBoard[7][2] = "K";
            newBoard[7][3] = "R";
            newBoard[7][4] = "";
            newBoard[7][0] = "";

            newPieceIds[7][2] = pieceIds[7][4];
            newPieceIds[7][3] = pieceIds[7][0];
            newPieceIds[7][4] = "";
            newPieceIds[7][0] = "";
          }
        } else {
          newBoard[r][c] = piece;
          newBoard[selectedCell.r][selectedCell.c] = "";

          newPieceIds[r][c] = pieceId;
          newPieceIds[selectedCell.r][selectedCell.c] = "";
        }

        updateCastlingRightsAfterMove(selectedCell, { r, c }, piece);
        setBoard(newBoard);
        setPieceIds(newPieceIds);
        setSelectedCell(null);
        setTurn("Black");
      } else {
        if (isWhitePiece(clickedPiece)) {
          setSelectedCell({ r, c });
        } else {
          setSelectedCell(null);
        }
      }
    } else {
      if (isWhitePiece(clickedPiece)) {
        setSelectedCell({ r, c });
      }
    }
  };

  const handlePromoteTo = (pieceType: string) => {
    if (!pendingPromotion) return;
    const { from, to } = pendingPromotion;

    const newBoard = board.map(row => [...row]);
    const newPieceIds = pieceIds.map(row => [...row]);
    const pId = pieceIds[from.r][from.c];

    newBoard[to.r][to.c] = pieceType;
    newBoard[from.r][from.c] = "";

    newPieceIds[to.r][to.c] = `${pId}_prom_${pieceType}`;
    newPieceIds[from.r][from.c] = "";

    setBoard(newBoard);
    setPieceIds(newPieceIds);
    setPendingPromotion(null);
    setSelectedCell(null);
    setTurn("Black");
  };

  // Watch checks, checkmate states on board updates
  useEffect(() => {
    const isWChecked = isKingInCheck("White", board);
    const isBChecked = isKingInCheck("Black", board);
    const wMovesExist = hasLegalMoves("White", board);
    const bMovesExist = hasLegalMoves("Black", board);

    if (isWChecked && !wMovesExist) {
      setIsGameOver(true);
      setWinner("Black");
      setLog("Skakmat (Checkmate)! Raja Putih tidak dapat lolos. Bot memenangkan pertandingan.");
    } else if (isBChecked && !bMovesExist) {
      setIsGameOver(true);
      setWinner("White");
      setLog("Skakmat (Checkmate)! Anda berhasil menjebak Raja Hitam. Kemenangan mutlak!");
    } else if (!wMovesExist && !bMovesExist) {
      setIsGameOver(true);
      setWinner("Draw");
      setLog("Pertandingan Remis (Stalemate)! Tidak ada langkah legal tersisa untuk bergerak.");
    } else if (turn === "White") {
      if (isWChecked) {
        setLog("⚠️ AWAS SKAK! Raja Putih Anda sedang dalam ancaman langsung. Selamatkan Raja Anda!");
      } else {
        setLog("Giliran Putih. Cari celah pertahanan lawan atau luncurkan pion!");
      }
    } else {
      if (isBChecked) {
        setLog("💥 SKAK! Bot dalam posisi terjepit. Bot sedang berpikir mencari jalan keluar...");
      } else {
        setLog("Bot sedang menganalisis langkah terbaik...");
      }
    }
  }, [board, turn]);

  // Bot thinking trigger
  useEffect(() => {
    if (turn === "Black" && !isGameOver) {
      const timeout = setTimeout(() => {
        makeBotMove();
      }, 800);
      return () => clearTimeout(timeout);
    }
  }, [turn, isGameOver]);

  // Heuristic piece values for board evaluation
  const PIECE_VALUES: { [key: string]: number } = {
    p: 100, n: 320, b: 330, r: 500, q: 900, k: 20000,
    P: 100, N: 320, B: 330, R: 500, Q: 900, K: 20000
  };

  // Evaluates the current board state statically.
  // Black is the maximizing player (the bot), White is the minimizing player (the human).
  const evalBoardState = (boardState: string[][]): number => {
    let score = 0;
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const piece = boardState[r][c];
        if (piece === "") continue;

        const isWhite = isWhitePiece(piece);
        const type = piece.toUpperCase();
        const baseValue = PIECE_VALUES[piece] || 0;
        let positionalBonus = 0;

        // Key chess strategic positional tables modeled through simple mathematical offsets
        if (type === "P") {
          // Pawn advancement
          if (isWhite) {
            positionalBonus += (7 - r) * 10;
          } else {
            positionalBonus += r * 10;
          }
          // Promote central pawn structure
          if (r >= 3 && r <= 4 && c >= 3 && c <= 4) {
            positionalBonus += 20;
          }
        } else if (type === "N") {
          // Knights are better placed in the center; penalize corner positions (edge/rim)
          if (r >= 2 && r <= 5 && c >= 2 && c <= 5) {
            positionalBonus += 20;
          } else if (r === 0 || r === 7 || c === 0 || c === 7) {
            positionalBonus -= 25;
          }
        } else if (type === "B") {
          // Bishops control active diagonals from center
          if (r >= 2 && r <= 5 && c >= 2 && c <= 5) {
            positionalBonus += 15;
          }
        } else if (type === "R") {
          // Rooks belong on 7th rank or near center columns
          if (!isWhite && r >= 6) {
            positionalBonus += 20;
          } else if (isWhite && r <= 1) {
            positionalBonus += 20;
          }
        } else if (type === "K") {
          // Castling / King safety check during early/middle game stages
          let piecesRemaining = 0;
          for (let r2 = 0; r2 < 8; r2++) {
            for (let c2 = 0; c2 < 8; c2++) {
              if (boardState[r2][c2] !== "") piecesRemaining++;
            }
          }
          if (piecesRemaining > 12) {
            // King is safe back and on flanks
            if (c <= 2 || c >= 5) {
              positionalBonus += 25;
            }
            if (isWhite && r === 7) positionalBonus += 12;
            if (!isWhite && r === 0) positionalBonus += 12;
          }
        }

        if (isWhite) {
          score -= (baseValue + positionalBonus);
        } else {
          score += (baseValue + positionalBonus);
        }
      }
    }
    return score;
  };

  // Safe mock move logic
  const makeMockMove = (from: CellCoord, to: CellCoord, boardState: string[][]): string[][] => {
    const nextBoard = boardState.map(row => [...row]);
    const movedPiece = nextBoard[from.r][from.c];
    
    // Check for mock castling
    if (movedPiece === "K" && from.r === 7 && from.c === 4 && Math.abs(to.c - from.c) === 2) {
      if (to.c === 6) {
        nextBoard[7][6] = "K";
        nextBoard[7][5] = "R";
        nextBoard[7][4] = "";
        nextBoard[7][7] = "";
      } else {
        nextBoard[7][2] = "K";
        nextBoard[7][3] = "R";
        nextBoard[7][4] = "";
        nextBoard[7][0] = "";
      }
    } else if (movedPiece === "k" && from.r === 0 && from.c === 4 && Math.abs(to.c - from.c) === 2) {
      if (to.c === 6) {
        nextBoard[0][6] = "k";
        nextBoard[0][5] = "r";
        nextBoard[0][4] = "";
        nextBoard[0][7] = "";
      } else {
        nextBoard[0][2] = "k";
        nextBoard[0][3] = "r";
        nextBoard[0][4] = "";
        nextBoard[0][0] = "";
      }
    } else if (movedPiece === "p" && to.r === 7) {
      // Auto-promote pawns inside search simulator to Queen
      nextBoard[to.r][to.c] = "q";
      nextBoard[from.r][from.c] = "";
    } else if (movedPiece === "P" && to.r === 0) {
      nextBoard[to.r][to.c] = "Q";
      nextBoard[from.r][from.c] = "";
    } else {
      nextBoard[to.r][to.c] = movedPiece;
      nextBoard[from.r][from.c] = "";
    }
    return nextBoard;
  };

  // Gathers all legal moves for a given side
  const getAllLegalMovesForColor = (color: "White" | "Black", boardState: string[][]): { from: CellCoord; to: CellCoord }[] => {
    const moves: { from: CellCoord; to: CellCoord }[] = [];
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const piece = boardState[r][c];
        if (piece === "") continue;
        const pieceColor = isWhitePiece(piece) ? "White" : "Black";
        if (pieceColor !== color) continue;

        const from = { r, c };
        for (let tr = 0; tr < 8; tr++) {
          for (let tc = 0; tc < 8; tc++) {
            const to = { r: tr, c: tc };
            if (isLegalMove(from, to, boardState)) {
              moves.push({ from, to });
            }
          }
        }
      }
    }
    return moves;
  };

  // Sort candidate moves using MVV-LVA (Most Valuable Victim - Least Valuable Aggressor) to accelerate Alpha-Beta pruning cutoffs
  const getMoveSortingHeuristic = (move: { from: CellCoord; to: CellCoord }, boardState: string[][]): number => {
    const fromPiece = boardState[move.from.r][move.from.c];
    const toPiece = boardState[move.to.r][move.to.c];
    let score = 0;
    if (toPiece !== "") {
      const victimValue = PIECE_VALUES[toPiece] || 0;
      const attackerValue = PIECE_VALUES[fromPiece] || 0;
      score = victimValue * 10 - attackerValue;
    }
    // High bonus for pawn promotions
    if (fromPiece.toUpperCase() === "P" && (move.to.r === 0 || move.to.r === 7)) {
      score += 900;
    }
    return score;
  };

  // Minimax algorithm with Alpha-Beta pruning
  const minimax = (
    boardState: string[][],
    depth: number,
    alpha: number,
    beta: number,
    isMaximizingPlayer: boolean
  ): number => {
    if (depth === 0) {
      return evalBoardState(boardState);
    }

    const color: "White" | "Black" = isMaximizingPlayer ? "Black" : "White";
    const rawMoves = getAllLegalMovesForColor(color, boardState);

    if (rawMoves.length === 0) {
      if (isKingInCheck(color, boardState)) {
        // Preference for faster checkmates
        return isMaximizingPlayer ? -25000 - depth : 25000 + depth;
      }
      return 0; // Stalemate
    }

    // Sort to optimize Alpha-Beta cuts
    rawMoves.sort((a, b) => getMoveSortingHeuristic(b, boardState) - getMoveSortingHeuristic(a, boardState));

    if (isMaximizingPlayer) {
      let maxEval = -Infinity;
      for (const move of rawMoves) {
        const nextBoard = makeMockMove(move.from, move.to, boardState);
        const evaluation = minimax(nextBoard, depth - 1, alpha, beta, false);
        maxEval = Math.max(maxEval, evaluation);
        alpha = Math.max(alpha, evaluation);
        if (beta <= alpha) {
          break;
        }
      }
      return maxEval;
    } else {
      let minEval = Infinity;
      for (const move of rawMoves) {
        const nextBoard = makeMockMove(move.from, move.to, boardState);
        const evaluation = minimax(nextBoard, depth - 1, alpha, beta, true);
        minEval = Math.min(minEval, evaluation);
        beta = Math.min(beta, evaluation);
        if (beta <= alpha) {
          break;
        }
      }
      return minEval;
    }
  };

  const makeBotMove = () => {
    const boardState = board;
    const rawMoves = getAllLegalMovesForColor("Black", boardState);

    if (rawMoves.length === 0) {
      return; // Checkmate or stalemate triggers already on state watcher
    }

    // High Elo engine calculation starts here
    // Let's analyze moves and score them using our Minimax tree
    let chosenMove = rawMoves[0];

    if (difficulty === "tutorial") {
      // Very simple, mostly random with some capturing affinity
      const movesWithHeuristic = rawMoves.map(move => ({
        move,
        score: getMoveSortingHeuristic(move, boardState)
      }));
      if (Math.random() < 0.70) {
        // Pick a fully random move
        chosenMove = rawMoves[Math.floor(Math.random() * rawMoves.length)];
      } else {
        // Pick the top heuristic capturing move
        movesWithHeuristic.sort((a, b) => b.score - a.score);
        chosenMove = movesWithHeuristic[0].move;
      }
    } else if (difficulty === "amateur") {
      // ELO ~500: mostly random + occasional light depth evaluation
      if (Math.random() < 0.50) {
        chosenMove = rawMoves[Math.floor(Math.random() * rawMoves.length)];
      } else {
        const scoredMoves = rawMoves.map(move => {
          const nextBoard = makeMockMove(move.from, move.to, boardState);
          const score = minimax(nextBoard, 1, -Infinity, Infinity, false);
          return { move, score };
        });
        scoredMoves.sort((a, b) => b.score - a.score);
        chosenMove = scoredMoves[0].move;
      }
    } else if (difficulty === "easy") {
      // ELO ~800-1500 (Specifically target ELO ~1100 to 1200):
      // Depth 2 minimax is implemented here.
      // To simulate intermediate play with a solid 1100 ELO score,
      // there is a 12% probability of picking a slightly suboptimal move (ranked 2nd or 3rd),
      // representing tactical blunders, otherwise choosing the perfect Depth 2 line.
      const scoredMoves = rawMoves.map(move => {
        const nextBoard = makeMockMove(move.from, move.to, boardState);
        const score = minimax(nextBoard, 1, -Infinity, Infinity, false); // depth=1 inside map -> overall depth=2 lookahead
        return { move, score };
      });

      scoredMoves.sort((a, b) => b.score - a.score);

      if (Math.random() < 0.12 && scoredMoves.length > 2) {
        // Blunder/human-like ELO mistake choice: choose 2nd or 3rd best move
        chosenMove = scoredMoves[Math.floor(Math.random() * 2) + 1].move;
      } else if (Math.random() < 0.05 && scoredMoves.length > 1) {
        chosenMove = scoredMoves[1].move;
      } else {
        chosenMove = scoredMoves[0].move;
      }
    } else {
      // Medium Mode (ELO 1500-2000, specifically targeting ELO ~1750-1850):
      // Always processes Depth 3 search with positional tables enabled.
      // This is extremely smart, blocks traps, protects pieces, and advances positional advantages.
      const scoredMoves = rawMoves.map(move => {
        const nextBoard = makeMockMove(move.from, move.to, boardState);
        const score = minimax(nextBoard, 2, -Infinity, Infinity, false); // depth=2 inside map -> overall depth=3 lookahead
        return { move, score };
      });

      scoredMoves.sort((a, b) => b.score - a.score);
      chosenMove = scoredMoves[0].move;
    }

    if (chosenMove) {
      const movedPiece = boardState[chosenMove.from.r][chosenMove.from.c];
      const movedPieceId = pieceIds[chosenMove.from.r][chosenMove.from.c];
      const newBoard = boardState.map(row => [...row]);
      const newPieceIds = pieceIds.map(row => [...row]);

      // Apply Black Castling logic if moving King 2 columns
      if (movedPiece === "k" && chosenMove.from.r === 0 && chosenMove.from.c === 4 && Math.abs(chosenMove.to.c - chosenMove.from.c) === 2) {
        if (chosenMove.to.c === 6) { // Kingside
          newBoard[0][6] = "k";
          newBoard[0][5] = "r";
          newBoard[0][4] = "";
          newBoard[0][7] = "";

          newPieceIds[0][6] = pieceIds[0][4];
          newPieceIds[0][5] = pieceIds[0][7];
          newPieceIds[0][4] = "";
          newPieceIds[0][7] = "";
        } else if (chosenMove.to.c === 2) { // Queenside
          newBoard[0][2] = "k";
          newBoard[0][3] = "r";
          newBoard[0][4] = "";
          newBoard[0][0] = "";

          newPieceIds[0][2] = pieceIds[0][4];
          newPieceIds[0][3] = pieceIds[0][0];
          newPieceIds[0][4] = "";
          newPieceIds[0][0] = "";
        }
      } else if (movedPiece === "p" && chosenMove.to.r === 7) {
        // Auto-promote black pawn to queen
        newBoard[chosenMove.to.r][chosenMove.to.c] = "q";
        newBoard[chosenMove.from.r][chosenMove.from.c] = "";

        newPieceIds[chosenMove.to.r][chosenMove.to.c] = `${movedPieceId}_prom_q`;
        newPieceIds[chosenMove.from.r][chosenMove.from.c] = "";
      } else {
        newBoard[chosenMove.to.r][chosenMove.to.c] = movedPiece;
        newBoard[chosenMove.from.r][chosenMove.from.c] = "";

        newPieceIds[chosenMove.to.r][chosenMove.to.c] = movedPieceId;
        newPieceIds[chosenMove.from.r][chosenMove.from.c] = "";
      }

      updateCastlingRightsAfterMove(chosenMove.from, chosenMove.to, movedPiece);
      setBoard(newBoard);
      setPieceIds(newPieceIds);
      setTurn("White");
    } else {
      setTurn("White");
    }
  };

  const resetGame = () => {
    setBoard(INITIAL_BOARD);
    setPieceIds(generateInitialPieceIds());
    setSelectedCell(null);
    setTurn("White");
    setIsGameOver(false);
    setWinner(null);
    setHasWhiteKingMoved(false);
    setHasWhiteRook0Moved(false);
    setHasWhiteRook7Moved(false);
    setHasBlackKingMoved(false);
    setHasBlackRook0Moved(false);
    setHasBlackRook7Moved(false);
    setLog("Papan telah diatur ulang. Giliran Anda (Putih) untuk melangkah!");
  };

  // Derive Tutorial states
  const suggestedMove = (difficulty === "tutorial" && turn === "White" && !isGameOver) ? getSuggestedMove(board) : null;
  const threatenedPieces = (difficulty === "tutorial") ? getThreatenedCoordinates(board) : [];
  const isWhiteKingChecked = isKingInCheck("White", board);
  const isBlackKingChecked = isKingInCheck("Black", board);
  const isWhiteQueenThreatened = isQueenInSter("White", board);
  const isBlackQueenThreatened = isQueenInSter("Black", board);

  // Path movement hints calculation
  const activeLegalDestinations = selectedCell
    ? board.flatMap((row, r) =>
        row.map((_, c) => ({ r, c })).filter(to => isLegalMove(selectedCell, to, board))
      )
    : [];

  return (
    <div className="w-full max-w-xl mx-auto p-4 md:p-6 bg-surface-container/60 rounded-3xl border border-outline-variant/30 text-center animate-fade-in flex flex-col gap-5">
      <div className="flex justify-between items-center px-1">
        <div>
          <h3 className="text-xl font-bold text-on-surface">Asah Otak: Catur</h3>
          <p className="text-xs text-on-surface-variant font-medium text-left">Pemanasan prediction & working memory</p>
        </div>
        <button
          onClick={resetGame}
          className="p-2.5 rounded-xl bg-surface-lowest border border-outline-variant/30 hover:border-primary/50 text-xs font-semibold text-primary transition-all flex items-center gap-1 cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Atur Ulang</span>
        </button>
      </div>

      {/* Difficulty Toggle selector with 4 states */}
      <div className="grid grid-cols-4 gap-1 p-1 rounded-2xl bg-surface-lowest border border-outline-variant/20 w-full select-none">
        <button
          onClick={() => { setDifficulty("tutorial"); setSelectedCell(null); }}
          className={`py-2 text-[10px] md:text-[11px] font-extrabold uppercase rounded-xl transition-all cursor-pointer ${
            difficulty === "tutorial" ? "bg-amber-500/15 text-amber-500" : "text-on-surface-variant/60"
          }`}
        >
          Tutorial
        </button>
        <button
          onClick={() => { setDifficulty("amateur"); setSelectedCell(null); }}
          className={`py-2 text-[10px] md:text-[11px] font-extrabold uppercase rounded-xl transition-all cursor-pointer ${
            difficulty === "amateur" ? "bg-slate-500/15 text-slate-300" : "text-on-surface-variant/60"
          }`}
        >
          Amateur
        </button>
        <button
          onClick={() => { setDifficulty("easy"); setSelectedCell(null); }}
          className={`py-2 text-[10px] md:text-[11px] font-extrabold uppercase rounded-xl transition-all cursor-pointer ${
            difficulty === "easy" ? "bg-secondary/15 text-secondary" : "text-on-surface-variant/60"
          }`}
        >
          Easy (800-1500)
        </button>
        <button
          onClick={() => { setDifficulty("medium"); setSelectedCell(null); }}
          className={`py-2 text-[10px] md:text-[11px] font-extrabold uppercase rounded-xl transition-all cursor-pointer ${
            difficulty === "medium" ? "bg-primary/15 text-primary" : "text-on-surface-variant/60"
          }`}
        >
          Medium (1500-2000)
        </button>
      </div>

      {/* Dynamic Tutorial and Check Warners Container */}
      {difficulty === "tutorial" && (
        <div className="flex flex-col gap-2.5 text-left bg-amber-500/5 border border-amber-500/20 rounded-2xl p-3.5 text-xs">
          <div className="flex items-center gap-2 text-amber-400 font-bold uppercase tracking-wide text-[10px]">
            <Lightbulb className="w-4 h-4 shrink-0 text-amber-500 animate-pulse" />
            <span>Mode Panduan Aktif</span>
          </div>
          <p className="text-on-surface-variant font-medium text-xs leading-relaxed mt-1">
            Membantu Anda berlatih visualisasi ruang kognitif:
          </p>
          <ul className="list-disc pl-4 text-[11px] text-on-surface-variant/85 mt-1 flex flex-col gap-1">
            <li>Garis putus-putus <b className="text-amber-500">Kuning</b> adalah langkah rekomendasi kalkulator AI.</li>
            <li>Sorotan keping <b className="text-red-400">Merah</b> mengindikasikan keping Anda sedang diincar lawan (Ancaman).</li>
            <li>Klik keping Anda untuk melihat letak titik <b className="text-emerald-400">Hijau</b> di mana keping tersebut bisa melangkah lega!</li>
          </ul>

          {suggestedMove && (
            <div className="mt-2.5 p-2 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300 font-semibold flex items-center justify-between gap-1">
              <span>💡 Rekomendasi: {getPieceNameInIndonesian(board[suggestedMove.from.r][suggestedMove.from.c])} dari <b>{getChessNotation(suggestedMove.from.r, suggestedMove.from.c)}</b> ke <b>{getChessNotation(suggestedMove.to.r, suggestedMove.to.c)}</b></span>
              <button
                onClick={() => setSelectedCell({ r: suggestedMove.from.r, c: suggestedMove.from.c })}
                className="text-[10px] font-black uppercase text-amber-400 hover:underline cursor-pointer"
              >
                Pilih
              </button>
            </div>
          )}

          {threatenedPieces.length > 0 && (
            <div className="mt-1.5 p-2 rounded-xl bg-red-500/10 border border-red-500/20 text-red-300 font-medium flex gap-1.5 items-center">
              <ShieldAlert className="w-3.5 h-3.5 text-red-400" />
              <span>Ancaman: Keping di <b>{threatenedPieces.map(p => getChessNotation(p.r, p.c)).join(", ")}</b> terancam dimakan! Amankan bidang tersebut.</span>
            </div>
          )}
        </div>
      )}

      {/* Easy & general level warnings for checks */}
      {(difficulty === "tutorial" || difficulty === "easy") && (isWhiteKingChecked || isBlackKingChecked || isWhiteQueenThreatened || isBlackQueenThreatened) && (
        <div className="p-3.5 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-200 text-xs font-bold flex flex-col gap-2 max-w-md mx-auto w-full animate-pulse justify-center">
          {isWhiteKingChecked && (
            <div className="flex items-center gap-2 text-center justify-center">
              <ShieldAlert className="w-5 h-5 text-red-500 shrink-0" />
              <span>⚠️ SKAK! Raja Putih Anda sedang diserang lawan! Selamatkan Raja Anda.</span>
            </div>
          )}
          {!isWhiteKingChecked && isWhiteQueenThreatened && (
            <div className="flex items-center gap-2 text-center justify-center">
              <AlertCircle className="w-5 h-5 text-amber-500 shrink-0" />
              <span>⚠️ STER (STIR)! Ratu (Menteri) Putih Anda sedang diincar oleh lawan!</span>
            </div>
          )}
          {isBlackKingChecked && (
            <div className="flex items-center gap-2 text-center justify-center text-emerald-400">
              <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
              <span>🔥 SKAK! Anda mengancam Raja Hitam lawan!</span>
            </div>
          )}
          {!isBlackKingChecked && isBlackQueenThreatened && (
            <div className="flex items-center gap-2 text-center justify-center text-emerald-400">
              <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
              <span>🔥 STER! Ratu (Menteri) Hitam lawan sedang terancam oleh perwira Anda!</span>
            </div>
          )}
        </div>
      )}

      {/* Console Feed Logs */}
      <div className="p-3 text-xs md:text-sm font-semibold text-center rounded-xl bg-surface-lowest border border-outline-variant/10 text-on-surface-variant max-w-md mx-auto w-full leading-normal">
        {log}
      </div>

      {isGameOver && (
        <div className="flex flex-col gap-2.5 max-w-sm mx-auto w-full">
          <div className="p-4 rounded-2xl bg-primary/10 border border-primary/20 text-primary text-sm font-semibold flex items-center justify-center gap-2 animate-bounce">
            <Trophy className="w-5 h-5 text-secondary shrink-0" />
            <span>{winner === "White" ? "Luar Biasa! Kemenangan Taktis Mutlak." : winner === "Black" ? "Bot menang! Mari coba asah ulang di sesi berikutnya." : "Hasil Imbang (Remis)!"}</span>
          </div>
          {onRecordScore && (
            <button
              onClick={() => {
                let scoreVal = 0;
                let detailsMsg = "";
                if (winner === "White") {
                  scoreVal = difficulty === "medium" ? 2000 : difficulty === "easy" ? 1200 : difficulty === "amateur" ? 500 : 200;
                  detailsMsg = `Menang vs ${difficulty.toUpperCase()} Bot (Catur)`;
                } else if (winner === "Black") {
                  scoreVal = 100;
                  detailsMsg = `Kalah vs ${difficulty.toUpperCase()} Bot (Catur - Partisipasi)`;
                } else {
                  scoreVal = difficulty === "medium" ? 1000 : difficulty === "easy" ? 600 : 300;
                  detailsMsg = `Remis vs ${difficulty.toUpperCase()} Bot (Catur)`;
                }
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

      {/* Chess Grid Board */}
      <div className="grid grid-cols-8 gap-0 p-1 bg-[#131b2e] rounded-2xl border border-outline-variant/30 shadow-2xl max-w-sm mx-auto aspect-square w-full select-none overflow-hidden">
        {board.map((row, rIdx) =>
          row.map((piece, cIdx) => {
            const isDarkSquare = (rIdx + cIdx) % 2 === 1;
            const isSelected = selectedCell?.r === rIdx && selectedCell?.c === cIdx;

            // Suggested destination hint matching
            const isDestinationHint = activeLegalDestinations.some(d => d.r === rIdx && d.c === cIdx);

            // Suggested moves styling (Tutorial mode only)
            const isSuggestedSource = suggestedMove && suggestedMove.from.r === rIdx && suggestedMove.from.c === cIdx;
            const isSuggestedTarget = suggestedMove && suggestedMove.to.r === rIdx && suggestedMove.to.c === cIdx;

            // Checkers / Threatened matching
            const isThreatenedWhite = threatenedPieces.some(tp => tp.r === rIdx && tp.c === cIdx);

            // Is king in check?
            const isCurrentWhiteKingChecked = isWhiteKingChecked && piece === "K";
            const isCurrentBlackKingChecked = isBlackKingChecked && piece === "k";

            // Standard cell bases background
            let squaresClass = isDarkSquare ? "bg-surface-lowest" : "bg-[#1f273d]";
            
            // Interaction overlay class logic
            if (isSelected) {
              squaresClass = "bg-primary/30 ring-2 ring-primary/60 text-primary z-10";
            } else if (isCurrentWhiteKingChecked || isCurrentBlackKingChecked) {
              squaresClass = "bg-red-950/80 ring-2 ring-red-500 animate-pulse text-red-200 z-10";
            } else if (isSuggestedSource) {
              squaresClass = "ring-2 ring-amber-500/70 border-2 border-[#131b2e] bg-amber-500/10 z-10";
            } else if (isSuggestedTarget) {
              squaresClass = "ring-2 ring-amber-500 border-2 border-dashed border-amber-400 bg-amber-500/10 z-10 animate-pulse";
            } else if (isThreatenedWhite && difficulty === "tutorial") {
              squaresClass = "ring-1 ring-red-500/60 bg-red-500/5";
            }

            const pieceId = pieceIds[rIdx]?.[cIdx];

            return (
              <div
                key={`${rIdx}-${cIdx}`}
                onClick={() => handleCellClick(rIdx, cIdx)}
                className={`aspect-square flex items-center justify-center text-3xl md:text-4xl font-bold cursor-pointer transition-all relative ${squaresClass}`}
              >
                {/* Piece representation */}
                {piece && (
                  <motion.span
                    key={pieceId || `${rIdx}-${cIdx}`}
                    layoutId={pieceId}
                    layout
                    transition={{ type: "spring", stiffness: 220, damping: 25 }}
                    className={`relative z-10 select-none cursor-pointer ${isWhitePiece(piece) ? "text-primary text-glow-subtle" : "text-secondary text-glow-subtle-sec"}`}
                  >
                    {pieceSymbols[piece] || ""}
                  </motion.span>
                )}

                {/* Show dot helper coordinates on empty/legal hints */}
                {isDestinationHint && (difficulty === "tutorial" || difficulty === "amateur" || difficulty === "easy") && (
                  <div className="absolute inset-0 flex items-center justify-center z-20 pointer-events-none">
                    {piece === "" ? (
                      <div className="w-3.5 h-3.5 rounded-full bg-emerald-400/70 ring-2 ring-[#131b2e] shadow-lg animate-fade-in" />
                    ) : (
                      <div className="w-full h-full border-2 border-emerald-400 rounded-full bg-emerald-400/10 animate-pulse" />
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Board Column/Row Label Hints for easy cognitive prediction */}
      <div className="flex gap-1 justify-center max-w-sm mx-auto w-full px-1 py-1 bg-surface-lowest/40 rounded-xl">
        {Array.from({ length: 8 }).map((_, idx) => (
          <span key={idx} className="flex-1 text-[10px] font-semibold text-on-surface-variant font-mono">
            {String.fromCharCode(65 + idx)}
          </span>
        ))}
      </div>

      {/* Pawn Promotion Selection Pop-up Modal */}
      {pendingPromotion && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-fade-in" id="promotion-modal">
          <div className="bg-[#1f273d] border-2 border-primary/40 rounded-3xl p-6 max-w-xs w-full text-center shadow-2xl flex flex-col gap-4">
            <h4 className="text-lg font-extrabold text-amber-400 flex items-center justify-center gap-1.5 animate-bounce">
              <span>👑 Promosi Pion!</span>
            </h4>
            <p className="text-xs text-on-surface-variant font-semibold leading-relaxed">
              Pion Anda telah berhasil menembus barisan pertahanan! Ubah keping Anda menjadi:
            </p>
            <div className="grid grid-cols-2 gap-3 mt-1.5">
              <button
                onClick={() => handlePromoteTo("Q")}
                className="p-3.5 bg-[#131b2e] border border-outline-variant/30 hover:border-primary/80 rounded-2xl flex flex-col items-center gap-1 transition-all hover:bg-primary/20 hover:-translate-y-1 transform cursor-pointer"
                id="promote-q-btn"
              >
                <span className="text-4xl text-primary font-extrabold">♕</span>
                <span className="text-[11px] font-bold text-on-surface">Ratu (Queen)</span>
              </button>
              <button
                onClick={() => handlePromoteTo("R")}
                className="p-3.5 bg-[#131b2e] border border-outline-variant/30 hover:border-primary/80 rounded-2xl flex flex-col items-center gap-1 transition-all hover:bg-primary/20 hover:-translate-y-1 transform cursor-pointer"
                id="promote-r-btn"
              >
                <span className="text-4xl text-primary font-extrabold">♖</span>
                <span className="text-[11px] font-bold text-on-surface">Menteri (Rook)</span>
              </button>
              <button
                onClick={() => handlePromoteTo("B")}
                className="p-3.5 bg-[#131b2e] border border-outline-variant/30 hover:border-primary/80 rounded-2xl flex flex-col items-center gap-1 transition-all hover:bg-primary/20 hover:-translate-y-1 transform cursor-pointer"
                id="promote-b-btn"
              >
                <span className="text-4xl text-primary font-extrabold">♗</span>
                <span className="text-[11px] font-bold text-on-surface">Bishop (Gajah)</span>
              </button>
              <button
                onClick={() => handlePromoteTo("N")}
                className="p-3.5 bg-[#131b2e] border border-outline-variant/30 hover:border-primary/80 rounded-2xl flex flex-col items-center gap-1 transition-all hover:bg-primary/20 hover:-translate-y-1 transform cursor-pointer"
                id="promote-n-btn"
              >
                <span className="text-4xl text-primary font-extrabold">♘</span>
                <span className="text-[11px] font-bold text-on-surface">Kuda (Knight)</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
