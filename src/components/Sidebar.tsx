import React from 'react';
import { Briefcase, Download, MessageSquare, Plane, Stethoscope, Users } from 'lucide-react';
import { APP_LOGO_URL, LEVELS, SCENARIOS } from '../data/scenarios';
import { ConversationThread, ProficiencyLevel, ScenarioId } from '../types';

interface SidebarProps {
  activeScenario: ScenarioId;
  activeLevel: ProficiencyLevel;
  threads: Record<string, ConversationThread>;
  onSelectScenario: (id: ScenarioId) => void;
  onSelectLevel: (level: ProficiencyLevel) => void;
}

const SCENARIO_ICONS: Record<ScenarioId, React.ComponentType<{ className?: string }>> = {
  conversation: MessageSquare,
  airport: Plane,
  work: Briefcase,
  doctor: Stethoscope,
  meeting: Users,
};

export const Sidebar: React.FC<SidebarProps> = ({
  activeScenario,
  activeLevel,
  threads,
  onSelectScenario,
  onSelectLevel,
}) => {
  const [imgError, setImgError] = React.useState(false);
  const currentLevelMeta = LEVELS.find((l) => l.id === activeLevel) || LEVELS[0];

  return (
    <aside className="flex flex-col h-full w-full bg-[#F5F8F6] border-r border-[#D6E2DC] select-none">
      {/* Top App Bar */}
      <div className="h-14 px-4 bg-white border-b border-[#D6E2DC] flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          {imgError ? (
            <div className="w-9 h-9 rounded-xl bg-[#0F5E4B] text-white font-bold text-xs flex items-center justify-center border border-[#0F5E4B]/20 shrink-0">
              IT
            </div>
          ) : (
            <img
              src={APP_LOGO_URL}
              alt="Impara l'Italiano Parlando"
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="w-9 h-9 rounded-xl object-cover border border-[#D6E2DC] shrink-0 bg-[#F5F8F6] shadow-[0_1px_2px_rgba(20,34,28,0.06)]"
            />
          )}
          <div className="min-w-0">
            <h1 className="font-display text-[15px] font-bold text-[#14221C] leading-tight">
              Impara l&apos;Italiano
            </h1>
            <p className="text-[11px] text-[#475D54]">
              Pratica interattiva con Marco
            </p>
          </div>
        </div>
        <a
          href="/api/logos/italian/download"
          download="impara-italiano-logo.jpg"
          title="Scarica il logo"
          aria-label="Scarica il logo"
          className="min-w-[38px] min-h-[38px] flex items-center justify-center rounded-xl border border-[#D6E2DC] bg-[#F5F8F6] text-[#0F5E4B] hover:bg-[#EAF5F1] transition-colors shrink-0"
        >
          <Download className="w-4 h-4" />
        </a>
      </div>

      {/* Level Selector (3 Levels) */}
      <div className="px-3.5 py-3 bg-[#EBF2EE] border-b border-[#D6E2DC] shrink-0">
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className="text-xs font-semibold text-[#14221C]">Il tuo livello</span>
          <span className="text-[11px] text-[#0F5E4B] font-medium">
            {currentLevelMeta.description}
          </span>
        </div>
        <div className="grid grid-cols-3 gap-1 p-1 bg-[#DCE9E2] rounded-xl">
          {LEVELS.map((lvl) => {
            const isActive = lvl.id === activeLevel;
            return (
              <button
                key={lvl.id}
                type="button"
                onClick={() => onSelectLevel(lvl.id)}
                className={`min-h-[40px] px-1.5 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'bg-white text-[#0F5E4B] shadow-[0_1px_2px_rgba(20,34,28,0.08)]'
                    : 'text-[#475D54] hover:text-[#14221C]'
                }`}
              >
                {lvl.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Scenarios List */}
      <div className="px-4 pt-3 pb-1.5 bg-[#F5F8F6] shrink-0">
        <p className="text-xs font-semibold text-[#475D54]">
          Scegli un argomento
        </p>
      </div>

      <div className="flex-1 overflow-y-auto chat-scroll bg-[#F5F8F6] px-2.5 pb-3 space-y-1.5">
        {SCENARIOS.map((scenario) => {
          const Icon = SCENARIO_ICONS[scenario.id];
          const isSelected = scenario.id === activeScenario;
          const threadKey = `${scenario.id}:${activeLevel}`;
          const thread = threads[threadKey];
          const lastMsg = thread?.messages?.[thread.messages.length - 1];
          const msgCount = thread?.messages?.length || 0;

          return (
            <button
              key={scenario.id}
              type="button"
              onClick={() => onSelectScenario(scenario.id)}
              className={`w-full text-left px-3 py-3 min-h-[70px] rounded-2xl flex items-center gap-3 border transition-colors cursor-pointer ${
                isSelected
                  ? 'bg-[#EAF5F1] border-[#0F5E4B]/25 shadow-[0_1px_2px_rgba(20,34,28,0.04)]'
                  : 'bg-transparent border-transparent hover:bg-[#E7EFEA]/80'
              }`}
            >
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border border-black/5 ${scenario.accentBg} ${scenario.accentText}`}
              >
                <Icon className="w-5 h-5" />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`text-[13.5px] font-semibold leading-snug ${
                      isSelected ? 'text-[#0F5E4B]' : 'text-[#14221C]'
                    }`}
                  >
                    {scenario.title}
                  </span>
                  {lastMsg ? (
                    <span className="text-[11px] text-[#61786E] tabular-nums shrink-0">
                      {lastMsg.timestamp}
                    </span>
                  ) : null}
                </div>

                <div className="flex items-center justify-between gap-2 mt-0.5">
                  <p className="text-xs text-[#61786E] leading-snug line-clamp-1">
                    {lastMsg ? lastMsg.text : scenario.subtitle}
                  </p>
                  {msgCount > 0 && (
                    <span className="text-[11px] font-semibold text-[#0F5E4B] tabular-nums shrink-0">
                      {msgCount}
                    </span>
                  )}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </aside>
  );
};
