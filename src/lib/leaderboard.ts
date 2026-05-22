export interface LeaderboardEntry {
  id: string;
  gameId: string; // "sudoku" | "chess" | "checkers" | "tictactoe" | "dino"
  gameName: string;
  playerName: string;
  score: number;
  details: string;
  date: string;
}

const PRE_POPULATED_LEADERBOARD: LeaderboardEntry[] = [
  // Chess / Mini Chess
  {
    id: "pre-chess-1",
    gameId: "chess",
    gameName: "Mini Chess",
    playerName: "Magnus C.",
    score: 2850,
    details: "Mencapai ELO 2850 vs Medium Bot (18 langkah)",
    date: "2026-05-18"
  },
  {
    id: "pre-chess-2",
    gameId: "chess",
    gameName: "Mini Chess",
    playerName: "Kasparov G.",
    score: 2350,
    details: "Mencapai ELO 2350 vs Medium Bot (24 langkah)",
    date: "2026-05-20"
  },
  {
    id: "pre-chess-3",
    gameId: "chess",
    gameName: "Mini Chess",
    playerName: "Bot-Medium",
    score: 1800,
    details: "Mencapai ELO 1800 vs Human (15 langkah)",
    date: "2026-05-21"
  },
  // Sudoku
  {
    id: "pre-sdo-1",
    gameId: "sudoku",
    gameName: "Sudoku",
    playerName: "Hikaru N.",
    score: 950,
    details: "Menyelesaikan 100% (Hard) dalam 2m 15s",
    date: "2026-05-19"
  },
  {
    id: "pre-sdo-2",
    gameId: "sudoku",
    gameName: "Sudoku",
    playerName: "SudokuMaster",
    score: 740,
    details: "Menyelesaikan 100% (Medium) dalam 4m 30s",
    date: "2026-05-21"
  },
  // Cosmic Checkers
  {
    id: "pre-chk-1",
    gameId: "checkers",
    gameName: "Cosmic Checkers",
    playerName: "DraughtsPro",
    score: 120,
    details: "Menang telak dengan sisa 12 keping",
    date: "2026-05-15"
  },
  {
    id: "pre-chk-2",
    gameId: "checkers",
    gameName: "Cosmic Checkers",
    playerName: "CheckersBot-9000",
    score: 90,
    details: "Menang dengan sisa 9 keping",
    date: "2026-05-22"
  },
  // Space Tic-Tac-Toe
  {
    id: "pre-ttt-1",
    gameId: "tictactoe",
    gameName: "Space Tic-Tac-Toe",
    playerName: "Siri Reflex",
    score: 15,
    details: "15 kemenangan beruntun",
    date: "2026-05-16"
  },
  {
    id: "pre-ttt-2",
    gameId: "tictactoe",
    gameName: "Space Tic-Tac-Toe",
    playerName: "Alexa Smart",
    score: 8,
    details: "8 kemenangan beruntun",
    date: "2026-05-22"
  },
  // Dino Jump
  {
    id: "pre-dino-1",
    gameId: "dino",
    gameName: "Dino Jump",
    playerName: "T-Rex Runner",
    score: 4200,
    details: "Skor 4200 poin - Speed Extreme!",
    date: "2026-05-17"
  },
  {
    id: "pre-dino-2",
    gameId: "dino",
    gameName: "Dino Jump",
    playerName: "Speedy Raptor",
    score: 2500,
    details: "Skor 2500 poin - Speed Epic!",
    date: "2026-05-21"
  }
];

export function getLeaderboard(): LeaderboardEntry[] {
  const cached = localStorage.getItem("focusflow_leaderboard");
  if (!cached) {
    localStorage.setItem("focusflow_leaderboard", JSON.stringify(PRE_POPULATED_LEADERBOARD));
    return PRE_POPULATED_LEADERBOARD;
  }
  try {
    return JSON.parse(cached);
  } catch (e) {
    return PRE_POPULATED_LEADERBOARD;
  }
}

export function saveLeaderboardEntry(entry: Omit<LeaderboardEntry, "id" | "date">): LeaderboardEntry {
  const leaderboard = getLeaderboard();
  const fullEntry: LeaderboardEntry = {
    ...entry,
    id: `entry-${Date.now()}`,
    date: new Date().toISOString().split("T")[0]
  };
  
  leaderboard.push(fullEntry);
  // Sort descending by score primarily
  leaderboard.sort((a, b) => b.score - a.score);
  localStorage.setItem("focusflow_leaderboard", JSON.stringify(leaderboard));
  return fullEntry;
}

export function resetLeaderboard() {
  localStorage.setItem("focusflow_leaderboard", JSON.stringify(PRE_POPULATED_LEADERBOARD));
  return PRE_POPULATED_LEADERBOARD;
}
