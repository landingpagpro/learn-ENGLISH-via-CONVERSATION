import React, { useState } from 'react';
import { ArrowLeft, BookOpen, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { APP_LOGO_URL, LEVELS, SCENARIOS } from '../data/scenarios';
import { ProficiencyLevel, ScenarioId } from '../types';

interface ChatHeaderProps {
  scenarioId: ScenarioId;
  level: ProficiencyLevel;
  isTyping: boolean;
  autoSpeak: boolean;
  memorizedCount: number;
  totalPhrases: number;
  onBackToScenarios: () => void;
  onOpenPhrases: () => void;
  onToggleAutoSpeak: () => void;
  onResetChat: () => void;
}

export const ChatHeader: React.FC<ChatHeaderProps> = ({
  scenarioId,
  level,
  isTyping,
  autoSpeak,
  memorizedCount,
  totalPhrases,
  onBackToScenarios,
  onOpenPhrases,
  onToggleAutoSpeak,
  onResetChat,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);
  const [imgError, setImgError] = useState(false);

  const scenario = SCENARIOS.find((s) => s.id === scenarioId) || SCENARIOS[0];
  const levelMeta = LEVELS.find((l) => l.id === level) || LEVELS[0];

  return (
    <header className="h-14 px-2 sm:px-4 bg-white/95 backdrop-blur-md border-b border-[#D6E2DC] flex items-center justify-between gap-2 shrink-0 sticky top-0 z-20">
      {/* Left Group: Back button (mobile) + Logo (tablet/desktop) + Title */}
      <div className="flex items-center gap-2 sm:gap-3 flex-1 min-w-0">
        <button
          type="button"
          onClick={onBackToScenarios}
          aria-label="Torna agli argomenti"
          className="md:hidden min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-[#475D54] hover:bg-[#EBF2EE] active:bg-[#DCE9E2] transition-colors cursor-pointer shrink-0"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        <div className="relative shrink-0 hidden sm:block">
          {imgError ? (
            <div className="w-10 h-10 rounded-xl bg-[#0F5E4B] text-white font-bold text-xs flex items-center justify-center border border-[#0F5E4B]/20">
              IT
            </div>
          ) : (
            <img
              src={APP_LOGO_URL}
              alt="Impara l'Italiano Parlando"
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="w-10 h-10 rounded-xl object-cover border border-[#D6E2DC] bg-[#F5F8F6] shadow-[0_1px_2px_rgba(20,34,28,0.06)]"
            />
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <h2 className="font-display text-[15px] sm:text-[16px] font-semibold text-[#14221C] leading-tight truncate">
              {scenario.id === 'conversation' ? (
                <>
                  <span className="sm:hidden">Italiano con Marco</span>
                  <span className="hidden sm:inline">Impara l&apos;Italiano Parlando</span>
                </>
              ) : (
                scenario.title
              )}
            </h2>
          </div>
          <p className="text-[11px] text-[#475D54] leading-tight">
            {isTyping ? (
              <span className="text-[#0F5E4B] font-medium">Marco sta scrivendo</span>
            ) : (
              <span>
                {levelMeta.label} · Pratica di italiano con Marco
              </span>
            )}
          </p>
        </div>
      </div>

      {/* Right Group: Auto-speak + 5 Phrases Drawer + Reset (Zero Cloud/Gratis buttons) */}
      <div className="flex items-center gap-1 shrink-0">
        <button
          type="button"
          onClick={onToggleAutoSpeak}
          title={autoSpeak ? 'Voce automatica attiva' : 'Voce automatica disattivata'}
          aria-label={autoSpeak ? 'Disattiva voce automatica' : 'Attiva voce automatica'}
          className={`min-h-[40px] px-2.5 rounded-xl border transition-colors flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap cursor-pointer ${
            autoSpeak
              ? 'bg-[#EAF5F1] border-[#0F5E4B]/25 text-[#0F5E4B]'
              : 'bg-white border-[#D6E2DC] text-[#475D54] hover:bg-[#F5F8F6]'
          }`}
        >
          {autoSpeak ? (
            <Volume2 className="w-4 h-4 shrink-0" />
          ) : (
            <VolumeX className="w-4 h-4 shrink-0" />
          )}
          <span className="hidden sm:inline">{autoSpeak ? 'Voce' : 'Muto'}</span>
        </button>

        <button
          type="button"
          onClick={onOpenPhrases}
          className="xl:hidden min-h-[40px] px-2.5 sm:px-3 rounded-xl bg-white border border-[#D6E2DC] text-[#0F5E4B] hover:bg-[#EAF5F1]/75 active:scale-[0.98] transition-all flex items-center gap-1 text-xs font-semibold whitespace-nowrap cursor-pointer"
        >
          <BookOpen className="w-4 h-4 shrink-0" />
          <span className="hidden sm:inline">5 Frasi</span>
          <span className="text-[#61786E] tabular-nums">
            {memorizedCount}/{totalPhrases}
          </span>
        </button>

        {confirmReset ? (
          <div className="flex items-center gap-1 bg-white border border-[#D6E2DC] rounded-xl p-1">
            <button
              type="button"
              onClick={() => {
                onResetChat();
                setConfirmReset(false);
              }}
              className="px-2.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50 rounded-lg whitespace-nowrap cursor-pointer"
            >
              Svuota
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="px-2.5 py-1.5 text-xs font-medium text-[#475D54] hover:bg-[#EBF2EE] rounded-lg whitespace-nowrap cursor-pointer"
            >
              Annulla
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            title="Nuova conversazione"
            aria-label="Nuova conversazione"
            className="min-w-[40px] sm:min-w-[44px] min-h-[40px] sm:min-h-[44px] flex items-center justify-center rounded-xl text-[#475D54] hover:bg-[#EBF2EE] active:bg-[#DCE9E2] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-[18px] h-[18px]" />
          </button>
        )}
      </div>
    </header>
  );
};
