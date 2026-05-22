import React, { useState } from "react";
import { Grid, Trophy, Sparkles, Compass, Lightbulb, Zap, HelpCircle, CheckCircle2, User, RefreshCw, Gamepad2, Award } from "lucide-react";
import { SudokuGame } from "./SudokuGame";
import { ChessGame } from "./ChessGame";
import { CheckersGame } from "./CheckersGame";
import { TicTacToeGame } from "./TicTacToeGame";
import { DinoGame } from "./DinoGame";
import { getLeaderboard, saveLeaderboardEntry, resetLeaderboard, LeaderboardEntry } from "../../lib/leaderboard";

interface GameDetail {
  id: string;
  name: string;
  icon: React.ReactNode;
  benefits: string;
}

export function BrainWarmupView() {
  const [activeGameId, setActiveGameId] = useState("sudoku");
  const [activeTab, setActiveTab] = useState<"games" | "leaderboard">("games");
  
  // Scoring / Submission state managers
  const [scorePendingSave, setScorePendingSave] = useState<{ score: number; details: string; gameId: string; gameName: string } | null>(null);
  const [playerNameInput, setPlayerNameInput] = useState("");
  const [leaderboardList, setLeaderboardList] = useState<LeaderboardEntry[]>(() => getLeaderboard());
  const [selectedLeaderboardFilter, setSelectedLeaderboardFilter] = useState<string>("all");

  const gamesList: GameDetail[] = [
    {
      id: "sudoku",
      name: "Sudoku",
      icon: <Grid className="w-5 h-5 text-primary" />,
      benefits: "Merangsang logika analitis, meningkatkan penalaran numerik deduktif, dan membiasakan otak memproses pola logis terstruktur sebelum menghadapi tugas analitik bervolume tinggi."
    },
    {
      id: "chess",
      name: "Mini Chess",
      icon: <Trophy className="w-5 h-5 text-secondary" />,
      benefits: "Mengaktifkan keterampilan prediksi strategis tingkat tinggi, melatih planning masa depan, serta mematangkan kesabaran dan visual memori kerja aktif (working memory)."
    },
    {
      id: "checkers",
      name: "Cosmic Checkers",
      icon: <Compass className="w-5 h-5 text-teal-400" />,
      benefits: "Melatih pengenalan spasial dan skema pengorbanan taktis jangka pendek. Bagus untuk memicu rasa waspada visual yang sehat sebelum mulai melakukan design atau coding."
    },
    {
      id: "tictactoe",
      name: "Space Tic-Tac-Toe",
      icon: <Sparkles className="w-5 h-5 text-orange-400" />,
      benefits: "Membangun kalkulasi refleks instan di bawah tekanan kecil namun menyenangkan, serta memberi letupan kecil dopamin sehat dari kemenangan taktis cepat tanpa memakan energi mental."
    },
    {
      id: "dino",
      name: "Dino Jump",
      icon: <Zap className="w-5 h-5 text-primary" fill="currentColor" />,
      benefits: "Melatih koordinasi kognitif motorik (hand-eye visual-motor integration), mengasah refleks konsentrasi dinamis yang bergerak cepat, dan efektif mendisipasi rasa kantuk atau brain fog."
    }
  ];

  const handleRecordScore = (score: number, details: string) => {
    const game = gamesList.find(g => g.id === activeGameId);
    setScorePendingSave({
      score,
      details,
      gameId: activeGameId,
      gameName: game ? game.name : "Warmup"
    });
    setPlayerNameInput("");
  };

  const renderingGame = () => {
    switch (activeGameId) {
      case "sudoku":
        return <SudokuGame onRecordScore={handleRecordScore} />;
      case "chess":
        return <ChessGame onRecordScore={handleRecordScore} />;
      case "checkers":
        return <CheckersGame onRecordScore={handleRecordScore} />;
      case "tictactoe":
        return <TicTacToeGame onRecordScore={handleRecordScore} />;
      case "dino":
        return <DinoGame onRecordScore={handleRecordScore} />;
      default:
        return null;
    }
  };

  const currentLeaderboard = selectedLeaderboardFilter === "all"
    ? leaderboardList
    : leaderboardList.filter(item => item.gameId === selectedLeaderboardFilter);

  const activeGameDetail = gamesList.find((g) => g.id === activeGameId);

  return (
    <div className="w-full max-w-[1240px] mx-auto py-5 px-4 flex flex-col gap-6 animate-fade-in pb-20 relative select-none">
      
      {/* Tab Navigation header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-outline-variant/15 pb-4">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight text-on-surface">Asah Otak & Fokus</h2>
          <p className="text-xs md:text-sm text-on-surface-variant font-medium mt-1">
            Game stimulasi kognitif ramah ADHD untuk meningkatkan visual memori & reaktivitas kognitif.
          </p>
        </div>

        <div className="flex bg-surface-container/60 p-1.5 rounded-2xl border border-outline-variant/20 shadow-inner shrink-0 self-stretch sm:self-auto">
          <button
            onClick={() => setActiveTab("games")}
            className={`flex-1 sm:flex-initial py-2.5 px-4.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
              activeTab === "games"
                ? "bg-primary text-on-primary shadow-md"
                : "text-on-surface-variant hover:text-on-surface"
            }`}
          >
            <Gamepad2 className="w-4 h-4" />
            <span>Pemanasan Game</span>
          </button>
          <button
            onClick={() => setActiveTab("leaderboard")}
            className={`flex-1 sm:flex-initial py-2.5 px-4.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
              activeTab === "leaderboard"
                ? "bg-primary text-on-primary shadow-md"
                : "text-on-surface-variant hover:text-on-surface"
            }`}
          >
            <Trophy className="w-4 h-4" />
            <span>Leaderboard</span>
          </button>
        </div>
      </div>

      {scorePendingSave && (
        <div className="fixed inset-0 bg-[#060c1d]/85 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="w-full max-w-sm bg-[#11192e] border border-teal-500/30 rounded-[28px] p-6 text-center flex flex-col gap-5 shadow-2xl relative">
            <div className="w-12 h-12 rounded-full bg-teal-500/10 text-teal-400 flex items-center justify-center mx-auto shadow-inner animate-pulse">
              <Trophy className="w-6 h-6 text-secondary" />
            </div>
            
            <div>
              <h3 className="text-base font-extrabold text-on-surface">Simpan Skor Kognitif Anda!</h3>
              <p className="text-xs text-on-surface-variant font-medium mt-1.5">
                Game: <span className="text-primary font-bold">{scorePendingSave.gameName}</span> • Skor: <span className="text-secondary font-bold">{scorePendingSave.score}</span>
              </p>
              <p className="text-[11px] text-on-surface-variant/75 italic mt-1 font-semibold">
                "{scorePendingSave.details}"
              </p>
            </div>

            <div className="flex flex-col gap-2 text-left">
              <label htmlFor="playerNameField" className="text-[10px] uppercase font-black tracking-widest text-on-surface-variant/80">
                Nama Explorer (Maks 15 Karakter)
              </label>
              <div className="relative flex items-center">
                <input
                  id="playerNameField"
                  type="text"
                  maxLength={15}
                  value={playerNameInput}
                  onChange={(e) => setPlayerNameInput(e.target.value)}
                  placeholder="Explorer Hebat..."
                  className="w-full py-2.5 pl-9 pr-4 rounded-xl bg-surface-lowest text-sm font-bold text-on-surface border border-outline-variant/25 focus:border-primary focus:outline-none transition-all"
                />
                <User className="w-4 h-4 text-on-surface-variant/60 absolute left-3" />
              </div>
            </div>

            <div className="flex gap-2.5 mt-1">
              <button
                onClick={() => setScorePendingSave(null)}
                className="flex-1 py-2.5 rounded-xl bg-surface-container/50 hover:bg-surface-container text-xs font-bold text-on-surface-variant cursor-pointer transition-all border border-outline-variant/10"
              >
                Batal
              </button>
              <button
                onClick={() => {
                  const cleanedName = playerNameInput.trim() || "Explorer Cerdik";
                  saveLeaderboardEntry({
                    gameId: scorePendingSave.gameId,
                    gameName: scorePendingSave.gameName,
                    playerName: cleanedName,
                    score: scorePendingSave.score,
                    details: scorePendingSave.details
                  });
                  setLeaderboardList(getLeaderboard());
                  setScorePendingSave(null);
                  setActiveTab("leaderboard");
                  setSelectedLeaderboardFilter(scorePendingSave.gameId);
                }}
                className="flex-1 py-2.5 rounded-xl bg-teal-500 hover:bg-teal-600 text-xs font-bold text-white cursor-pointer shadow-lg hover:shadow-teal-500/10 transition-all"
              >
                Simpan & Lihat 🚀
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Container switching of Tabs */}
      {activeTab === "games" ? (
        <div className="flex flex-col lg:flex-row gap-6 items-stretch justify-start">
          {/* Left panel Selection directory */}
          <section className="w-full lg:w-1/3 flex flex-col gap-5 text-left shrink-0">
            {/* Brain Games Directory Selection Grid */}
            <div className="flex flex-col gap-2.5">
              {gamesList.map((game) => (
                <button
                  key={game.id}
                  onClick={() => setActiveGameId(game.id)}
                  className={`p-4 rounded-[20px] border text-left transition-all duration-300 transform active:scale-[0.98] cursor-pointer flex items-center gap-3.5 ${
                    activeGameId === game.id
                      ? "bg-surface-container-high border-teal-500/40 shadow-md ring-1 ring-teal-500/10"
                      : "bg-surface-container/40 hover:bg-surface-container/80 border-outline-variant/10"
                  }`}
                >
                  <div className="w-10 h-10 rounded-xl bg-surface-lowest flex items-center justify-center shrink-0 shadow-inner">
                    {game.icon}
                  </div>
                  <div className="flex-1 truncate">
                    <h4 className="font-bold text-on-surface leading-tight text-sm md:text-base">
                      {game.name}
                    </h4>
                    <p className="text-[10px] md:text-xs font-semibold text-on-surface-variant uppercase tracking-widest mt-0.5">
                      Warmup Game
                    </p>
                  </div>
                </button>
              ))}
            </div>

            {/* Benefits Card */}
            {activeGameDetail && (
              <article className="p-5 rounded-[24px] bg-primary/5 border border-primary/15 flex flex-col gap-3.5">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary shrink-0">
                    <Lightbulb className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[11px] font-black uppercase tracking-wider text-primary">Manfaat bagi Otak</span>
                    <h5 className="font-bold text-sm text-on-surface -mt-0.5">Focus Optimization</h5>
                  </div>
                </div>
                <p className="text-xs md:text-sm font-medium text-on-surface-variant leading-relaxed">
                  {activeGameDetail.benefits}
                </p>
              </article>
            )}
          </section>

          {/* Right Display: Rendering Interactive game */}
          <section className="flex-1 flex items-center justify-center min-h-[460px] bg-[#0d162d]/20 rounded-[32px] border border-outline-variant/10 p-2 sm:p-6 shadow-2xl relative">
            {renderingGame()}
          </section>
        </div>
      ) : (
        /* Leaderboard Tab view */
        <div className="flex flex-col gap-6 w-full animate-fade-in text-left">
          
          {/* Filter selection pill box */}
          <div className="flex flex-wrap gap-2 items-center pb-2">
            <span className="text-xs font-extrabold text-on-surface-variant mr-1">Filter Game:</span>
            <button
              onClick={() => setSelectedLeaderboardFilter("all")}
              className={`py-1.5 px-3.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                selectedLeaderboardFilter === "all"
                  ? "bg-primary text-on-primary ring-2 ring-primary/20"
                  : "bg-surface-container/60 text-on-surface-variant hover:text-on-surface"
              }`}
            >
              Semua
            </button>
            {gamesList.map((g) => (
              <button
                key={g.id}
                onClick={() => setSelectedLeaderboardFilter(g.id)}
                className={`py-1.5 px-3.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                  selectedLeaderboardFilter === g.id
                    ? "bg-primary text-on-primary ring-2 ring-primary/20"
                    : "bg-surface-container/60 text-on-surface-variant hover:text-on-surface"
                }`}
              >
                {g.name}
              </button>
            ))}

            {/* Reset button rightaligned to clear cache nicely */}
            <button
              onClick={() => {
                if (window.confirm("Apakah Anda yakin ingin memulihkan skor default pada leaderboard?")) {
                  resetLeaderboard();
                  setLeaderboardList(getLeaderboard());
                }
              }}
              className="ml-auto py-1.5 px-3 rounded-xl border border-outline-variant/30 hover:border-error/50 text-[11px] font-extrabold text-on-surface-variant hover:text-error transition-all flex items-center gap-1 cursor-pointer"
            >
              <RefreshCw className="w-3 h-3" />
              <span>Reset Default</span>
            </button>
          </div>

          {/* High-fidelity leaderboard list */}
          <div className="w-full overflow-hidden bg-surface-container/40 border border-outline-variant/15 rounded-[28px] shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[600px]">
                <thead>
                  <tr className="bg-surface-lowest/70 border-b border-outline-variant/15 text-[11px] text-on-surface-variant font-black uppercase tracking-wider">
                    <th className="py-4 px-6 text-center w-20">Rank</th>
                    <th className="py-4 px-6">Player</th>
                    <th className="py-4 px-6">Game Warmup</th>
                    <th className="py-4 px-6">Details Achievement</th>
                    <th className="py-4 px-6 text-center w-36">Value Score</th>
                    <th className="py-4 px-6 w-32 text-right">Tanggal</th>
                  </tr>
                </thead>
                <tbody>
                  {currentLeaderboard.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-12 text-center text-on-surface-variant/60 font-semibold text-sm">
                        Belum ada skor tersimpan untuk kategori ini. Ayo mainkan dan catat sejarah konsentrasi Anda!
                      </td>
                    </tr>
                  ) : (
                    currentLeaderboard.map((item, idx) => {
                      const isTop1 = idx === 0;
                      const isTop2 = idx === 1;
                      const isTop3 = idx === 2;

                      let medalBadge = null;
                      if (isTop1) {
                        medalBadge = <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-amber-500/15 text-amber-400 font-black text-sm ring-2 ring-amber-500/40">1</span>;
                      } else if (isTop2) {
                        medalBadge = <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-slate-400/15 text-slate-300 font-black text-sm ring-2 ring-slate-400/40">2</span>;
                      } else if (isTop3) {
                        medalBadge = <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-amber-800/15 text-amber-700/80 font-black text-sm ring-2 ring-amber-800/40">3</span>;
                      } else {
                        medalBadge = <span className="text-on-surface-variant/80 text-xs font-bold">{idx + 1}</span>;
                      }

                      return (
                        <tr
                          key={item.id}
                          className={`border-b border-outline-variant/10 text-xs font-medium text-on-surface transition-all hover:bg-surface-lowest/40 ${
                            isTop1 ? "bg-amber-500/[0.02]" : ""
                          }`}
                        >
                          <td className="py-3.5 px-6 text-center align-middle">{medalBadge}</td>
                          <td className="py-3.5 px-6 font-bold align-middle">
                            <div className="flex items-center gap-2">
                              <User className="w-3.5 h-3.5 text-on-surface-variant/40 shrink-0" />
                              <span className={isTop1 ? "text-amber-400 font-extrabold" : ""}>{item.playerName}</span>
                            </div>
                          </td>
                          <td className="py-3.5 px-6 align-middle">
                            <span className="py-1 px-2.5 rounded-lg bg-surface-lowest border border-outline-variant/15 text-[10px] font-black uppercase text-glow-subtle flex items-center gap-1.5 w-fit">
                              <span className="w-1.5 h-1.5 rounded-full bg-primary shrink-0 animate-ping" />
                              <span>{item.gameName}</span>
                            </span>
                          </td>
                          <td className="py-3.5 px-6 text-on-surface-variant/90 leading-relaxed font-semibold font-sans align-middle">
                            {item.details}
                          </td>
                          <td className="py-3.5 px-6 text-center align-middle">
                            <span className={`inline-block py-1 px-3 rounded-full font-mono font-black text-xs ${
                              isTop1 ? "bg-amber-500/10 text-amber-400 border border-amber-500/30" : "bg-primary/15 text-primary"
                            }`}>
                              {item.score}
                            </span>
                          </td>
                          <td className="py-3.5 px-6 text-right font-mono text-on-surface-variant/70 align-middle">
                            {item.date}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
