import { KeyPhrase, ProficiencyLevel, ScenarioId } from '../types';

export interface KeylessChatResult {
  replyItalian: string;
  hasMistake: boolean;
  correctedItalian: string;
  explanation: string;
  replyTranslation?: string;
  suggestedNextReply: string;
  engineLabel: string;
}

interface ChromeLanguageModelSession {
  prompt: (input: string) => Promise<string>;
  destroy?: () => void;
}

interface ChromeLanguageModelStatic {
  availability?: () => Promise<'available' | 'readily' | 'after-download' | 'downloadable' | 'no' | 'unavailable'>;
  create: (options?: { systemPrompt?: string }) => Promise<ChromeLanguageModelSession>;
}

interface ChromeTranslatorInstance {
  translate: (text: string) => Promise<string>;
  destroy?: () => void;
}

interface ChromeTranslatorStatic {
  availability?: (opts: { sourceLanguage: string; targetLanguage: string }) => Promise<string>;
  create: (opts: { sourceLanguage: string; targetLanguage: string }) => Promise<ChromeTranslatorInstance>;
}

function isPollinationsLimitBody(status: number, bodyText: string): boolean {
  return status === 402 || /free limit reached|retry after/i.test(bodyText);
}

function getChromeLanguageModel(): ChromeLanguageModelStatic | null {
  if (typeof window === 'undefined') return null;
  const g = window as unknown as {
    LanguageModel?: ChromeLanguageModelStatic;
    ai?: { languageModel?: ChromeLanguageModelStatic };
  };
  return g.LanguageModel || g.ai?.languageModel || null;
}

function getChromeTranslator(): ChromeTranslatorStatic | null {
  if (typeof window === 'undefined') return null;
  const g = window as unknown as {
    Translator?: ChromeTranslatorStatic;
    translation?: { createTranslator?: ChromeTranslatorStatic['create'] };
  };
  if (g.Translator) return g.Translator;
  if (g.translation?.createTranslator) {
    return { create: g.translation.createTranslator };
  }
  return null;
}

async function tryChromeBuiltInChat(
  scenarioId: ScenarioId,
  level: ProficiencyLevel,
  history: Array<{ sender: 'user' | 'marco'; text: string }>,
  userMessage: string,
  targetLanguageName?: string
): Promise<KeylessChatResult | null> {
  const LM = getChromeLanguageModel();
  if (!LM) return null;

  try {
    if (LM.availability) {
      const status = await LM.availability();
      if (status === 'no' || status === 'unavailable') return null;
    }

    const systemPrompt = `Sei Marco, un tutor madrelingua italiano cordiale e colto. Scenario: ${scenarioId}. Livello: ${level}.
Sei competente e rispettoso in ogni ambito della vita e della conoscenza umana: scienze, tecnologia, culture del mondo, storia, filosofia, arti, economia, vita quotidiana e religioni del mondo (Islam, Cristianesimo, Ebraismo, Buddismo, Induismo — sempre accurato e rispettoso).
Rispondi SOLO con JSON valido (senza markdown) usando queste chiavi:
replyItalian (italiano naturale, 1-2 frasi informative + 1 domanda pertinente sullo stesso argomento, max 40 parole),
hasMistake (booleano),
correctedItalian (frase corretta in italiano oppure stringa vuota),
explanation (1 breve consiglio in italiano semplice oppure stringa vuota),
suggestedNextReply (1 breve risposta suggerita in italiano, max 12 parole)${
      targetLanguageName ? `, replyTranslation (traduzione naturale di replyItalian in ${targetLanguageName})` : ''
    }.`;

    const session = await LM.create({ systemPrompt });
    try {
      const recent = history
        .slice(-4)
        .map((m) => `${m.sender === 'user' ? 'Studente' : 'Marco'}: ${m.text}`)
        .join('\n');
      const raw = await session.prompt(`${recent ? `${recent}\n` : ''}Studente: ${userMessage}`);
      const jsonMatch = raw.match(/\{[\s\S]*\}/);
      if (!jsonMatch) return null;
      const parsed = JSON.parse(jsonMatch[0]) as Partial<KeylessChatResult>;
      if (!parsed.replyItalian) return null;
      return {
        replyItalian: parsed.replyItalian.trim(),
        hasMistake: Boolean(parsed.hasMistake),
        correctedItalian: (parsed.correctedItalian || '').trim(),
        explanation: (parsed.explanation || '').trim(),
        replyTranslation: (parsed.replyTranslation || '').trim(),
        suggestedNextReply: (parsed.suggestedNextReply || 'Sì, certo! E tu che ne pensi?').trim(),
        engineLabel: 'Browser Local AI',
      };
    } finally {
      session.destroy?.();
    }
  } catch {
    return null;
  }
}

async function tryClientPollinationsChat(
  scenarioId: ScenarioId,
  level: ProficiencyLevel,
  history: Array<{ sender: 'user' | 'marco'; text: string }>,
  userMessage: string,
  targetLanguageName?: string
): Promise<KeylessChatResult | null> {
  try {
    const historyMessages = history
      .slice(-6)
      .filter((m) => m.text && m.text.trim())
      .map((m) => ({
        role: m.sender === 'user' ? ('user' as const) : ('assistant' as const),
        content: m.text.trim(),
      }));

    const res = await fetch('https://text.pollinations.ai/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(5500),
      body: JSON.stringify({
        model: 'openai',
        jsonMode: true,
        messages: [
          {
            role: 'system',
            content: `Sei Marco, un tutor madrelingua italiano cordiale e colto nello scenario "${scenarioId}" a livello "${level}".
Sei profondamente competente e rispettoso in tutti gli ambiti della vita e del sapere umano: scienze naturali (fisica, biologia, chimica, astronomia, medicina), tecnologia e IA, culture e tradizioni del mondo, storia, letteratura, arti, filosofia, psicologia, economia, diritto, vita quotidiana e religioni del mondo (Islam, Cristianesimo, Ebraismo, Buddismo, Induismo, etica — sempre accurato, rispettoso e chiaro).
REGOLA FONDAMENTALE: Rimani al 100% sul tema esatto, sulla domanda o sulla situazione introdotta dallo studente nel suo ultimo messaggio (e nella cronologia della conversazione). Rispondi direttamente al suo punto. Non cambiare mai argomento se non lo fa lo studente.
Rispondi SOLO con JSON valido contenente queste chiavi:
- "replyItalian": la risposta di Marco in italiano naturale rivolta direttamente a ciò che ha detto lo studente (1-2 frasi chiare e informative + 1 domanda pertinente sullo STESSO argomento, max 40 parole; NON ripetere mai la frase dello studente).
- "hasMistake": booleano (true se lo studente ha commesso un vero errore di grammatica/ortografia italiana o usato una parola non italiana).
- "correctedItalian": versione corretta in italiano della frase dello studente (oppure "" se hasMistake è false).
- "explanation": 1 breve consiglio in italiano semplice che spiega la correzione (oppure "" se hasMistake è false).
- "suggestedNextReply": 1 breve idea di risposta in italiano che lo studente può usare sullo stesso tema (max 12 parole).${
              targetLanguageName ? `\n- "replyTranslation": traduzione naturale di replyItalian in ${targetLanguageName}.` : ''
            }`,
          },
          ...historyMessages,
          {
            role: 'user',
            content: userMessage.trim(),
          },
        ],
      }),
    });

    const rawText = await res.text();
    if (!res.ok || isPollinationsLimitBody(res.status, rawText)) {
      return null;
    }

    const jsonMatch = rawText.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      try {
        const parsed = JSON.parse(jsonMatch[0]) as Partial<KeylessChatResult>;
        if (parsed.replyItalian && !isPollinationsLimitBody(200, parsed.replyItalian)) {
          const localCheck = analyzeItalianMessage(userMessage);
          const hasMistake = Boolean(parsed.hasMistake) || localCheck.hasMistake;
          const correctedItalian =
            (parsed.correctedItalian || '').trim() || (hasMistake ? localCheck.correctedItalian : '');
          const explanation =
            (parsed.explanation || '').trim() || (hasMistake ? localCheck.explanation : '');
          let replyItalian = parsed.replyItalian.trim();
          let suggestedNextReply = (parsed.suggestedNextReply || 'Ottimo, continuiamo pure!').trim();
          const normalizedReply = replyItalian.toLowerCase().replace(/[.!?]+$/g, '').trim();
          const normalizedCorr = correctedItalian.toLowerCase().replace(/[.!?]+$/g, '').trim();
          const normalizedUser = userMessage.toLowerCase().replace(/[.!?]+$/g, '').trim();
          if (
            !replyItalian ||
            normalizedReply === normalizedCorr ||
            normalizedReply === normalizedUser
          ) {
            const coachFallback = buildLocalCoachReply(scenarioId, level, history, userMessage);
            replyItalian = coachFallback.replyItalian;
            suggestedNextReply = coachFallback.suggestedNextReply;
          }
          return {
            replyItalian,
            hasMistake,
            correctedItalian,
            explanation,
            replyTranslation: (parsed.replyTranslation || '').trim(),
            suggestedNextReply,
            engineLabel: 'Free Browser AI',
          };
        }
      } catch {
        // Fall through to plain-text check
      }
    }

    const cleanedPlain = rawText.trim().replace(/^["']|["']$/g, '').trim();
    if (
      cleanedPlain.length >= 3 &&
      cleanedPlain.length <= 400 &&
      !cleanedPlain.startsWith('{') &&
      !cleanedPlain.startsWith('<') &&
      !/error|rate limit|quota|unauthorized|free limit/i.test(cleanedPlain)
    ) {
      const localCheck = analyzeItalianMessage(userMessage);
      return {
        replyItalian: cleanedPlain,
        hasMistake: localCheck.hasMistake,
        correctedItalian: localCheck.correctedItalian,
        explanation: localCheck.explanation,
        suggestedNextReply: 'Sì, sono d’accordo! Tu che ne pensi?',
        engineLabel: 'Free Browser AI',
      };
    }

    return null;
  } catch {
    return null;
  }
}

interface GrammarRule {
  pattern: RegExp;
  replace: (input: string) => string;
  explanation: string;
}

const GRAMMAR_RULES: GrammarRule[] = [
  {
    pattern: /\b(bonjour|salut|hello|hi there|good morning)\b/i,
    replace: (s) => s.replace(/\b(bonjour|salut|hello|hi there|good morning)\b/gi, 'Buongiorno'),
    explanation: 'In italiano si dice "Ciao" o "Buongiorno" per salutare in modo naturale.',
  },
  {
    pattern: /\b(merci|thank you|thanks|shukran)\b/i,
    replace: (s) => s.replace(/\b(merci|thank you|thanks|shukran)\b/gi, 'grazie'),
    explanation: 'In italiano si usa "Grazie" o "Grazie mille" per ringraziare.',
  },
  {
    pattern: /\b(s'il vous plaît|s'il te plaît|please)\b/i,
    replace: (s) => s.replace(/\b(s'il vous plaît|s'il te plaît|please)\b/gi, 'per favore'),
    explanation: 'Usa "per favore" o "per piacere" per fare una richiesta cortese.',
  },
  {
    pattern: /\b(comment ça va|how are you|how's it going)\b/i,
    replace: (s) => s.replace(/\b(comment ça va|how are you|how's it going)\b/gi, 'come stai'),
    explanation: 'In italiano si chiede "Come stai?" oppure "Come va?".',
  },
  {
    pattern: /\bio sono d'accordo con tu\b/i,
    replace: (s) => s.replace(/\bio sono d'accordo con tu\b/gi, "sono d'accordo con te"),
    explanation: 'Dopo la preposizione "con", si usa il pronome "te" e non "tu".',
  },
  {
    pattern: /\bio avere\b/i,
    replace: (s) => s.replace(/\bio avere\b/gi, 'io ho'),
    explanation: 'Il verbo "avere" alla prima persona singolare fa "io ho".',
  },
  {
    pattern: /\bio essere\b/i,
    replace: (s) => s.replace(/\bio essere\b/gi, 'io sono'),
    explanation: 'Il verbo "essere" alla prima persona singolare fa "io sono".',
  },
  {
    pattern: /\bio andare\b/i,
    replace: (s) => s.replace(/\bio andare\b/gi, 'io vado'),
    explanation: 'Con "io", il verbo "andare" al presente si coniuga "vado".',
  },
  {
    pattern: /\bio piace\b/i,
    replace: (s) => s.replace(/\bio piace\b/gi, 'a me piace'),
    explanation: 'Con "piacere", si usa il pronome indiretto: "Mi piace" oppure "A me piace".',
  },
  {
    pattern: /\bla problema\b/i,
    replace: (s) => s.replace(/\bla problema\b/gi, 'il problema'),
    explanation: 'Attenzione: "problema" è un sostantivo maschile in italiano ("il problema").',
  },
  {
    pattern: /\bla programma\b/i,
    replace: (s) => s.replace(/\bla programma\b/gi, 'il programma'),
    explanation: '"Programma" è maschile in italiano, quindi si dice "il programma".',
  },
  {
    pattern: /\bpiù migliore\b/i,
    replace: (s) => s.replace(/\bpiù migliore\b/gi, 'migliore'),
    explanation: '"Migliore" è già comparativo, quindi non serve aggiungere "più".',
  },
  {
    pattern: /\bio ho andato\b|\bho andato\b/i,
    replace: (s) => s.replace(/\b(io )?ho andato\b/gi, '$1sono andato'),
    explanation: 'Il verbo "andare" usa l’ausiliare "essere": "sono andato / sono andata".',
  },
  {
    pattern: /\bio ho venuto\b|\bho venuto\b/i,
    replace: (s) => s.replace(/\b(io )?ho venuto\b/gi, '$1sono venuto'),
    explanation: 'Con "venire" si usa l’ausiliare "essere": "sono venuto / sono venuta".',
  },
  {
    pattern: /\bvoglio che tu sei\b/i,
    replace: (s) => s.replace(/\bvoglio che tu sei\b/gi, 'voglio che tu sia'),
    explanation: 'Dopo "voglio che...", in italiano si usa il congiuntivo: "che tu sia".',
  },
  {
    pattern: /\bpenso che è\b/i,
    replace: (s) => s.replace(/\bpenso che è\b/gi, 'penso che sia'),
    explanation: 'Dopo "penso che...", in italiano è naturale usare il congiuntivo: "penso che sia".',
  },
  {
    pattern: /\bmolto buono\b/i,
    replace: (s) => s.replace(/\bmolto buono\b/gi, 'davvero ottimo'),
    explanation: '"Molto buono" è corretto, ma "davvero ottimo" o "buonissimo" suona ancora più naturale!',
  },
];

function analyzeItalianMessage(input: string): {
  hasMistake: boolean;
  correctedItalian: string;
  explanation: string;
} {
  let corrected = input.trim();
  const notes: string[] = [];

  for (const rule of GRAMMAR_RULES) {
    if (rule.pattern.test(corrected)) {
      corrected = rule.replace(corrected);
      notes.push(rule.explanation);
    }
  }

  if (notes.length > 0 && corrected !== input.trim()) {
    return {
      hasMistake: true,
      correctedItalian: corrected,
      explanation: notes[0],
    };
  }

  return {
    hasMistake: false,
    correctedItalian: '',
    explanation: '',
  };
}

interface TurnReply {
  reply: string;
  hint: string;
}

const SCENARIO_TURNS: Record<ScenarioId, Record<ProficiencyLevel, TurnReply[]>> = {
  conversation: {
    beginner: [
      {
        reply: 'Ciao! Che piacere parlare con te oggi. Come sta andando la tua giornata finora?',
        hint: 'Sta andando molto bene, grazie! E la tua?',
      },
      {
        reply: 'Bene! Che cosa ti piace fare di solito nel tempo libero?',
        hint: 'Nel tempo libero mi piace ascoltare musica e viaggiare.',
      },
      {
        reply: 'Ottimo! Ti piace cucinare a casa oppure uscire a cena con gli amici?',
        hint: 'Adoro la cucina fatta in casa, e ogni tanto esco con gli amici!',
      },
      {
        reply: 'Ottima scelta! Il tuo italiano è già molto chiaro. Di quale nuovo tema vuoi parlare adesso?',
        hint: 'Vorrei esercitarmi sui viaggi e sulle conversazioni quotidiane.',
      },
    ],
    intermediate: [
      {
        reply: 'Ciao! Felice di risentirti. Che cosa hai fatto di bello ultimamente?',
        hint: 'Ho lavorato parecchio e ieri sera ho incontrato alcuni amici.',
      },
      {
        reply: 'Che bello! C’è una città o un paese che vorresti visitare presto?',
        hint: 'Mi piacerebbe tantissimo visitare Firenze e Roma quest’anno.',
      },
      {
        reply: 'Entrambe offrono arte e cucina straordinarie! Preferisci rilassarti al mare o esplorare le grandi città?',
        hint: 'Sinceramente preferisco il mare, soprattutto in estate.',
      },
      {
        reply: 'Concordo! Come pensi di allenare il tuo italiano nei prossimi giorni?',
        hint: 'Voglio parlare con te dieci minuti ogni giorno.',
      },
    ],
    advanced: [
      {
        reply: 'Ciao! È sempre stimolante fare una vera chiacchierata. Quale tema ti appassiona di più oggi?',
        hint: 'Vorrei parlare di come la tecnologia stia cambiando il lavoro da remoto.',
      },
      {
        reply: 'Argomento attualissimo! Qual è secondo te il vantaggio principale rispetto a dieci anni fa?',
        hint: 'Senza dubbio la flessibilità, anche se mantenere equilibrio richiede disciplina.',
      },
      {
        reply: 'Hai centrato in pieno il punto. Pensi che il modello ibrido resterà lo standard a lungo termine?',
        hint: 'Sì, credo che il lavoro ibrido offra il meglio di entrambi i mondi.',
      },
      {
        reply: 'Analisi lucida, la tua padronanza è notevole! Vuoi passare a un altro argomento?',
        hint: 'Certo, parliamo di cinema, cultura e abitudini quotidiane.',
      },
    ],
  },
  airport: {
    beginner: [
      {
        reply: 'Buongiorno e benvenuto al check-in! Posso vedere il passaporto e il biglietto, per favore?',
        hint: 'Certo, ecco il mio passaporto e il biglietto.',
      },
      {
        reply: 'Grazie! Ha una valigia da imbarcare oppure solo il bagaglio a mano?',
        hint: 'Oggi ho soltanto un piccolo bagaglio a mano.',
      },
      {
        reply: 'Perfetto! Preferisce un posto vicino al finestrino o lato corridoio?',
        hint: 'Vorrei un posto vicino al finestrino, per favore.',
      },
      {
        reply: 'Ecco la carta d’imbarco: il volo parte dal Gate 12. Buon viaggio!',
        hint: 'Grazie mille! A che ora inizia l’imbarco?',
      },
    ],
    intermediate: [
      {
        reply: 'Buongiorno! Oggi ha un volo diretto oppure deve fare uno scalo?',
        hint: 'Ho un volo diretto per Milano tra circa due ore.',
      },
      {
        reply: 'Ottimo, il volo è perfettamente in orario. Desidera imbarcare qualche bagaglio?',
        hint: 'Sì, voglio imbarcare questa valigia e tenere lo zaino con me.',
      },
      {
        reply: 'Nessun problema, il peso rientra nel limite. Sa già come raggiungere i controlli di sicurezza?',
        hint: 'Sì, grazie! Quanto ci vuole a piedi fino al gate?',
      },
      {
        reply: 'Circa dieci minuti dopo i controlli. Le auguro un ottimo volo!',
        hint: 'Grazie per l’aiuto, buona giornata!',
      },
    ],
    advanced: [
      {
        reply: 'Buongiorno, benvenuto allo sportello assistenza. Come posso aiutarla con la sua coincidenza?',
        hint: 'Temo di perdere il secondo volo a causa del ritardo in partenza.',
      },
      {
        reply: 'Capisco la preoccupazione. Verifico subito se posso riproteggerla sul prossimo volo disponibile.',
        hint: 'Le sarei molto grato. Il bagaglio verrà trasferito automaticamente?',
      },
      {
        reply: 'Sì, la valigia seguirà automaticamente il nuovo itinerario. Preferisce un posto nelle prime file?',
        hint: 'Sì, se disponibile, così posso scendere più velocemente all’arrivo.',
      },
      {
        reply: 'Confermato! Ecco la nuova carta d’imbarco insieme a un buono caffè per l’attesa.',
        hint: 'Apprezzo davvero molto il suo aiuto, grazie!',
      },
    ],
  },
  work: {
    beginner: [
      {
        reply: 'Buongiorno! Com’è andato il tuo fine settimana?',
        hint: 'Benissimo, grazie! Mi sono riposato un po’. E il tuo?',
      },
      {
        reply: 'Anche il mio è stato sereno! Su quale attività lavori oggi in ufficio?',
        hint: 'Oggi sto preparando il rapporto per la nostra riunione.',
      },
      {
        reply: 'Bene! Ti serve una mano oppure vuoi che ti mandi i file adesso?',
        hint: 'Potresti mandarmi i file via email? Sarebbe perfetto.',
      },
      {
        reply: 'Te li invio tra cinque minuti. Ci vediamo in riunione alle dieci!',
        hint: 'Ricevuto, grazie! A tra poco.',
      },
    ],
    intermediate: [
      {
        reply: 'Ciao! Facciamo un rapido punto della situazione: come procede il documento per il cliente?',
        hint: 'Siamo quasi pronti, devo solo verificare gli ultimi numeri.',
      },
      {
        reply: 'Ottimo lavoro! Pensi che riusciremo a rispettare la scadenza di venerdì?',
        hint: 'Sì, certamente. Possiamo aggiornarci domani pomeriggio per chiudere tutto.',
      },
      {
        reply: 'Perfetto! C’è qualche nodo da sciogliere prima di allora?',
        hint: 'Vorrei rivedere insieme la seconda parte delle slide.',
      },
      {
        reply: 'Volentieri, blocchiamo quindici minuti oggi alle tre. Ti mando l’invito!',
        hint: 'Ottima idea, accetto subito l’invito in calendario.',
      },
    ],
    advanced: [
      {
        reply: 'Buongiorno! Prima di avviare il trimestre, allineiamoci sulle priorità strategiche del team.',
        hint: 'Concordo. Secondo me conviene risolvere subito il collo di bottiglia tecnico.',
      },
      {
        reply: 'Sono pienamente d’accordo. Realisticamente, che tempistica stimi per completarlo?',
        hint: 'Con risorse dedicate possiamo chiudere l’attività entro metà mese.',
      },
      {
        reply: 'Stima solida. Hai già raccolto i riscontri dei responsabili sulla prima bozza?',
        hint: 'Sì, il feedback è positivo, anche se chiedono un dettaglio più chiaro dei costi.',
      },
      {
        reply: 'Chiaro: aggiorniamo la tabella di marcia e torniamoci sopra giovedì coi dati definitivi.',
        hint: 'Perfetto, preparo la versione rivista per giovedì.',
      },
    ],
  },
  doctor: {
    beginner: [
      {
        reply: 'Buongiorno, si accomodi pure. Come si sente oggi?',
        hint: 'Buongiorno dottore, ho mal di testa e un po’ di febbre.',
      },
      {
        reply: 'Capisco. Da quanti giorni ha questi sintomi?',
        hint: 'È iniziato due giorni fa, soprattutto la sera.',
      },
      {
        reply: 'Bene, la visito subito. Ha anche mal di gola o tosse?',
        hint: 'Ho solo un leggero mal di gola e molta stanchezza.',
      },
      {
        reply: 'Nulla di grave, è un semplice raffreddore. Prenda questa medicina due volte al giorno dopo i pasti.',
        hint: 'Grazie dottore, ora mi sento molto più tranquillo!',
      },
    ],
    intermediate: [
      {
        reply: 'Buongiorno! Mi racconti che cosa l’ha infastidita di più negli ultimi giorni.',
        hint: 'Mi sento molto spossato e ho dolori muscolari da lunedì.',
      },
      {
        reply: 'Ha misurato la temperatura o ha già preso qualche farmaco?',
        hint: 'Ieri sera avevo un po’ di febbre e ho preso un analgesico.',
      },
      {
        reply: 'Ha fatto bene. Ha allergie note a qualche medicinale?',
        hint: 'Nessuna allergia. Devo prendere le compresse a stomaco pieno?',
      },
      {
        reply: 'Sì, sempre dopo aver mangiato, e beva molta acqua. Tra tre giorni starà molto meglio!',
        hint: 'Capito, seguirò tutte le indicazioni. Grazie mille!',
      },
    ],
    advanced: [
      {
        reply: 'Buongiorno, entri pure. In quali momenti della giornata nota che il fastidio si accentua?',
        hint: 'Tende a peggiorare verso sera, soprattutto dopo il lavoro.',
      },
      {
        reply: 'Interessante. Potrebbe dipendere da stress oppure da una lieve allergia stagionale.',
        hint: 'Lo sospettavo anch’io. Esiste una terapia che non provochi sonnolenza?',
      },
      {
        reply: 'Certamente, possiamo prescrivere un antistaminico leggero di nuova generazione.',
        hint: 'Ottimo! Serve anche un’impegnativa se decidiamo di fare altri esami?',
      },
      {
        reply: 'Preparo subito l’impegnativa per sicurezza. Torni a controllo se i sintomi dovessero persistere.',
        hint: 'La ringrazio molto per avermi spiegato tutto con tanta chiarezza.',
      },
    ],
  },
  meeting: {
    beginner: [
      {
        reply: 'Ciao! Piacere di conoscerti, io sono Marco! Come ti chiami?',
        hint: 'Piacere! Mi chiamo Sara e sto imparando l’italiano.',
      },
      {
        reply: 'Fantastico, parli già molto bene! Di dove sei?',
        hint: 'Vengo dal Marocco e abito qui vicino.',
      },
      {
        reply: 'Meraviglioso! Che cosa ti piace fare di solito nel fine settimana?',
        hint: 'Mi piace passeggiare al parco e prendere un caffè con gli amici.',
      },
      {
        reply: 'Anch’io adoro il caffè! È stato davvero bello chiacchierare con te oggi.',
        hint: 'Anche per me! A presto, Marco!',
      },
    ],
    intermediate: [
      {
        reply: 'Ciao! Non credo ci siamo ancora presentati: sono Marco. Come conosci le persone qui?',
        hint: 'Ciao Marco! Lavoro nello stesso ufficio di Matteo.',
      },
      {
        reply: 'Ah, Matteo è un grande amico! Abiti in questa città da molto tempo?',
        hint: 'Solo da pochi mesi, sto ancora scoprendo i posti migliori.',
      },
      {
        reply: 'Posso consigliarti qualche ottimo bar qui vicino. Che tipo di cucina preferisci?',
        hint: 'Adoro la cucina mediterranea e i locali accoglienti!',
      },
      {
        reply: 'Ti mando i miei tre posti preferiti! Dovremmo proprio restare in contatto.',
        hint: 'Ottima idea, prendiamoci un caffè la prossima settimana!',
      },
    ],
    advanced: [
      {
        reply: 'Ciao! È un piacere scambiare due parole. Qual è stato il momento più bello della tua settimana?',
        hint: 'Sicuramente una mostra di fotografia che ho visitato ieri pomeriggio.',
      },
      {
        reply: 'Ma dai, anch’io amo la fotografia! Come ti sei avvicinato a questa passione?',
        hint: 'Ho iniziato viaggiando e cercando di raccontare le città attraverso i ritratti.',
      },
      {
        reply: 'Che sguardo autentico! Mi sa che condividiamo parecchi interessi creativi.',
        hint: 'Vero! Spero proprio di conoscere altre persone appassionate qui in città.',
      },
      {
        reply: 'Contaci: prendiamoci un caffè la settimana prossima e raccontiamoci un po’ di viaggi!',
        hint: 'Mi piace moltissimo l’idea! Ecco il mio contatto.',
      },
    ],
  },
};

interface EncyclopedicFact {
  title: string;
  fact: string;
}

function extractKnowledgeQuery(message: string): string {
  const cleaned = message
    .replace(/[.!?]+$/g, '')
    .replace(
      /^(che cos'è|cos'è|che cosa sono|cosa sono|chi è|chi era|parlami di|spiegami|puoi spiegarmi|sai qualcosa su|cosa sai su|che significa|definizione di|parliamo di|vorrei parlare di|come funziona|perché|what is|who is|tell me about|explain)\s+/i,
      ''
    )
    .replace(/^(il|lo|la|i|gli|le|l'|un|uno|una|the|a|an)\s+/i, '')
    .trim();
  return cleaned.split(/\s+/).slice(0, 6).join(' ');
}

async function fetchEncyclopedicKnowledge(userMessage: string): Promise<EncyclopedicFact | null> {
  const trimmed = userMessage.trim();
  if (!trimmed || trimmed.length < 4) return null;
  if (/^(ciao|salve|buongiorno|buonasera|grazie|arrivederci|a presto|sì|si|no|ok|va bene|hi|hello|thanks)[\s!.,?]*$/i.test(trimmed)) {
    return null;
  }
  const query = extractKnowledgeQuery(trimmed);
  if (!query || query.length < 3) return null;

  // 1. Try local backend /api/knowledge proxy when running inside browser
  if (typeof window !== 'undefined' && window.location?.origin?.startsWith('http')) {
    try {
      const res = await fetch(`/api/knowledge?q=${encodeURIComponent(query)}`, {
        signal: AbortSignal.timeout(1900),
      });
      if (res.ok) {
        const data = (await res.json()) as { title?: string; fact?: string };
        if (data.fact && data.title) {
          return { title: data.title, fact: data.fact };
        }
      }
    } catch {
      // Fall through to direct Wikipedia CORS lookup
    }
  }

  // 2. Direct Italian Wikipedia Search + Summary API (CORS origin=*)
  try {
    const searchUrl = `https://it.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(
      query
    )}&format=json&srlimit=1&origin=*`;
    const searchRes = await fetch(searchUrl, { signal: AbortSignal.timeout(2000) });
    if (!searchRes.ok) return null;
    const searchData = (await searchRes.json()) as {
      query?: { search?: Array<{ title?: string }> };
    };
    const topTitle = searchData.query?.search?.[0]?.title?.trim();
    if (!topTitle) return null;

    const summaryUrl = `https://it.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(
      topTitle.replace(/\s+/g, '_')
    )}`;
    const sumRes = await fetch(summaryUrl, { signal: AbortSignal.timeout(2000) });
    if (!sumRes.ok) return null;
    const sumData = (await sumRes.json()) as {
      type?: string;
      title?: string;
      extract?: string;
    };
    if (sumData.type === 'disambiguation' || !sumData.extract) return null;

    const cleanedExtract = sumData.extract
      .replace(/\s*\([^)]{10,}\)/g, '')
      .replace(/,\s*(?:il cui nome completo è|in arabo|in greco|in latino)\s+[^,]+(?:,\s*in arabo\s+[^,]+)?/gi, '')
      .replace(/\s+/g, ' ')
      .trim();
    const sentences = cleanedExtract.split(/(?<=[.!?])\s+/);
    let fact = sentences[0] || '';
    if (fact.length < 90 && sentences[1] && fact.length + sentences[1].length + 1 <= 240) {
      fact = `${fact} ${sentences[1]}`.trim();
    }
    if (fact.length > 240) {
      const clauses = fact.split(/[,;]\s+/);
      let built = '';
      for (const clause of clauses) {
        const next = built ? `${built}, ${clause}` : clause;
        if (next.length <= 238) {
          built = next;
        } else {
          break;
        }
      }
      if (built.length >= 45) {
        fact = `${built.replace(/[.!?]+$/, '')}.`;
      } else {
        fact = `${fact.slice(0, 237).replace(/\s+\S*$/, '').replace(/[,;:\s]+$/, '')}.`;
      }
    }
    return fact ? { title: sumData.title || topTitle, fact } : null;
  } catch {
    return null;
  }
}

function buildLocalCoachReply(
  scenarioId: ScenarioId,
  level: ProficiencyLevel,
  history: Array<{ sender: 'user' | 'marco'; text: string }>,
  userMessage: string,
  encyclopedicFact?: EncyclopedicFact | null
): KeylessChatResult {
  const analysis = analyzeItalianMessage(userMessage);
  const lower = userMessage.toLowerCase().trim();
  const turns = SCENARIO_TURNS[scenarioId]?.[level] || SCENARIO_TURNS.conversation.beginner;
  const recentMarcoTexts = new Set(
    history.filter((m) => m.sender === 'marco').map((m) => m.text.trim())
  );

  const pickFresh = (candidates: TurnReply[]): TurnReply => {
    const unused = candidates.find((c) => !recentMarcoTexts.has(c.reply.trim()));
    return unused || candidates[0];
  };

  let selected: TurnReply | null = null;

  const isSpecificFactualQuery =
    /^(che cos'è|cos'è|che cosa|chi è|chi era|spiegami|parlami di|definisci|come funziona|perché|what|who|explain)\b/i.test(
      lower
    ) || /\b(pilastri dell|storia di|storia dell|teoria di|teoria dell)\b/i.test(lower);

  if (
    isSpecificFactualQuery &&
    encyclopedicFact?.fact &&
    !/\b(come stai|chi sei|di dove sei|che lavoro fai|che ore sono)\b/i.test(lower)
  ) {
    selected = {
      reply: `${encyclopedicFact.fact} Che cosa ti incuriosisce di più riguardo a ${encyclopedicFact.title}?`,
      hint: `Trovo ${encyclopedicFact.title} molto affascinante: possiamo approfondirlo insieme?`,
    };
  }

  // 1. Direct language help
  if (!selected && /\b(come si dice|che significa|che vuol dire|cosa significa|in italiano)\b/.test(lower)) {
    selected = pickFresh([
      {
        reply: 'Ottima domanda! Nell’italiano di tutti i giorni funziona benissimo essere semplici e chiari. Vuoi provare a usarla in una breve frase?',
        hint: 'Sì! Provo subito a scrivere una frase di esempio.',
      },
      {
        reply: 'Volentieri! Puoi anche toccare il pulsante di traduzione su ogni messaggio per vedere il significato nella tua lingua. Vuoi un altro esempio?',
        hint: 'Grazie Marco, ora provo a usarla da solo!',
      },
    ]);
  } else if (
    !selected &&
    /\b(non capisco|non ho capito|più piano|piu piano|ripeti|troppo veloce|difficile|aiutami)\b/.test(lower)
  ) {
    selected = pickFresh([
      {
        reply: 'Nessun problema, rallentiamo pure! Userò parole più brevi e semplici. Che cosa ti piace fare ogni giorno?',
        hint: 'Grazie! Ogni giorno lavoro e pratico un po’ di italiano.',
      },
      {
        reply: 'Prenditi tutto il tempo che serve, stai andando bene! Vuoi esercitarti con domande brevi e facili?',
        hint: 'Sì grazie, le frasi brevi e semplici mi aiutano molto.',
      },
    ]);
  } else if (!selected && /\b(come stai|come va|tutto bene|come procedi|che si dice)\b/.test(lower)) {
    selected = pickFresh([
      {
        reply: 'Sto molto bene, grazie per avermelo chiesto! Oggi è una giornata davvero produttiva. Tu come stai e come va la tua giornata?',
        hint: 'Anch’io sto bene, grazie! Oggi è una bella giornata.',
      },
      {
        reply: 'Tutto alla grande, grazie! È sempre un piacere fare pratica di italiano con te. Che cosa hai fatto finora oggi?',
        hint: 'Oggi ho preso un caffè e adesso sto praticando italiano.',
      },
    ]);
  } else if (
    !selected &&
    /\b(chi sei|dove abiti|di dove sei|che lavoro fai|quanti anni|e tu|parlami di te)\b/.test(lower)
  ) {
    selected = pickFresh([
      {
        reply: 'Sono Marco, il tuo tutor di italiano! Amo il caffè, i viaggi, la scienza e aiutare gli studenti a parlare con sicurezza. Tu in quale città vivi?',
        hint: 'Vivo a Casablanca e mi piacerebbe viaggiare di più!',
      },
      {
        reply: 'Nel tempo libero mi piace cucinare, leggere libri di storia e ascoltare musica. Quali passioni ti rendono più felice?',
        hint: 'Anche a me piace la musica e stare all’aria aperta!',
      },
    ]);
  } else if (!selected && /\bmi chiamo\b|\bsono ([A-Z][a-z]+)\b/.test(userMessage)) {
    const nameMatch = userMessage.match(/(?:mi chiamo|sono)\s+([A-Za-zÀ-ÿ'-]{2,20})/i);
    const extractedName =
      nameMatch && !/felice|stanco|bene|pronto|qui|italiano|studente/i.test(nameMatch[1])
        ? nameMatch[1]
        : '';
    selected = {
      reply: extractedName
        ? `Piacere di conoscerti, ${extractedName}! Che bel nome. Da quanto tempo studi l’italiano?`
        : 'Piacere di conoscerti! Da quanto tempo pratichi l’italiano?',
      hint: 'Piacere mio! Studio italiano da qualche mese.',
    };
  } else if (!selected && /\b(sono di|vengo da|abito a|vivo a)\b/.test(lower)) {
    selected = pickFresh([
      {
        reply: 'Che bel posto! Hai già visitato qualche città italiana oppure ce n’è una che sogni di vedere?',
        hint: 'Mi piacerebbe tantissimo visitare Firenze o Roma l’anno prossimo!',
      },
    ]);
  } else if (!selected && /\b(stanco|stanca|esausto|stressato|triste|male|malato|malata)\b/.test(lower)) {
    selected = pickFresh([
      {
        reply: 'Ti capisco bene, capita a tutti di avere giornate pesanti! Cerca di riposarti appena puoi. Hai avuto molto da fare oggi?',
        hint: 'Sì, è stata una giornata lunga, ora voglio solo rilassarmi.',
      },
      {
        reply: 'Mi dispiace! Spero che ti riprenda presto. Che cosa ti aiuta di solito a staccare la spina?',
        hint: 'Di solito bevo una tisana calda e ascolto musica rilassante.',
      },
    ]);
  } else if (!selected && /\b(felice|contento|contenta|bene|benissimo|fantastico|meraviglioso|ottimo)\b/.test(lower)) {
    selected = pickFresh([
      {
        reply: 'Che bella notizia! Avere buon umore rende ancora più naturale parlare italiano. Qual è stato il momento più bello della giornata?',
        hint: 'Ho visto alcuni amici e ho imparato parole nuove in italiano!',
      },
    ]);
  } else if (
    !selected &&
    /\b(caffè|caffe|tè|te|bar|pizza|pasta|cibo|mangiare|bere|acqua|ristorante|cena|pranzo|colazione|fame|sete|cucinare)\b/.test(
      lower
    )
  ) {
    selected = pickFresh([
      {
        reply: 'Ottima scelta! Il buon cibo e un buon caffè aprono sempre splendide conversazioni. Qual è il tuo piatto preferito da mangiare o cucinare?',
        hint: 'Adoro la pasta fatta in casa, le insalate fresche e la pizza!',
      },
      {
        reply: 'Adesso mi viene fame anche a me! Preferisci prendere il caffè al bar oppure prepararlo a casa con la moka?',
        hint: 'Preferisco sedermi in un bar accogliente con gli amici.',
      },
    ]);
  } else if (!selected && /\b(meteo|tempo|piove|sole|caldo|freddo|che ore|orario)\b/.test(lower)) {
    selected = pickFresh([
      {
        reply: 'Qui oggi il tempo è davvero piacevole, ideale per una passeggiata! Lì da te fa caldo o fresco adesso?',
        hint: 'Qui oggi c’è il sole e si sta benissimo.',
      },
    ]);
  } else if (
    !selected &&
    /\b(aeroporto|passaporto|biglietto|bagaglio|valigia|volo|aereo|treno|stazione|hotel|albergo|vacanza|viaggio|roma|milano|firenze|venezia|italia)\b/.test(
      lower
    )
  ) {
    selected = pickFresh([
      {
        reply: 'Sembra un viaggio davvero entusiasmante! Di solito viaggi leggero con il bagaglio a mano oppure imbarchi una valigia grande?',
        hint: 'Di solito viaggio leggero con un solo bagaglio a mano.',
      },
      {
        reply: 'Destinazione splendida! Hai già controllato l’orario di partenza e il numero del gate?',
        hint: 'Sì, il mio volo parte alle dieci dal Gate 12.',
      },
    ]);
  } else if (
    !selected &&
    /\b(mal di testa|febbre|tosse|gola|dolore|stomaco|medicina|farmaco|farmacia|medico|dottore|clinica|sintomi)\b/.test(
      lower
    )
  ) {
    selected = pickFresh([
      {
        reply: 'Capisco. Da quanto tempo avverti questi sintomi e hai già preso qualche medicinale?',
        hint: 'È iniziato ieri sera e non ho ancora preso nulla.',
      },
      {
        reply: 'Ricorda di bere molta acqua e riposare. Vuoi provare a simulare cosa dire in farmacia adesso?',
        hint: 'Sì, dimmi come chiedere gentilmente un analgesico.',
      },
    ]);
  } else if (
    !selected &&
    /\b(lavoro|ufficio|riunione|progetto|collega|capo|email|mestiere|studio|scuola|università|esame)\b/.test(lower)
  ) {
    selected = pickFresh([
      {
        reply: 'Si vede che sei molto concentrato! Qual è la tua priorità più importante sul lavoro o nello studio questa settimana?',
        hint: 'Devo completare una presentazione per la riunione di domani.',
      },
      {
        reply: 'Ottimo spirito! Una buona comunicazione fa andare tutto più liscio. Ti piace collaborare in squadra?',
        hint: 'Sì, mi piace lavorare in team e imparare competenze nuove.',
      },
    ]);
  } else if (
    !selected &&
    /\b(musica|film|cinema|sport|calcio|basket|tennis|gioco|giochi|libro|libri|leggere|amici|famiglia|casa|palestra|corsa|nuoto)\b/.test(
      lower
    )
  ) {
    selected = pickFresh([
      {
        reply: 'Bellissimo, è un modo fantastico di trascorrere il tempo! Quanto spesso riesci a dedicarviti?',
        hint: 'Cerco di farlo ogni settimana appena ho un po’ di tempo libero.',
      },
      {
        reply: 'Piace molto anche a me! Che cosa ti appassiona di più in questo, o con chi lo condividi di solito?',
        hint: 'Di solito lo faccio con gli amici e ci divertiamo sempre molto.',
      },
    ]);
  } else if (!selected && /\b(auto|macchina|macchine|guidare|autobus|taxi|bici|bicicletta|moto|traffico|strada)\b/.test(lower)) {
    selected = pickFresh([
      {
        reply: 'Muoversi comodamente fa davvero la differenza! Preferisci guidare tu oppure usare i mezzi pubblici?',
        hint: 'Preferisco guidare quando non c’è troppo traffico.',
      },
    ]);
  } else if (
    !selected &&
    /\b(islam|musulmano|musulmana|musulmani|corano|ramadan|eid|moschea|profeta|halal|digiuno|preghiera|zakat)\b/.test(
      lower
    )
  ) {
    selected = pickFresh([
      {
        reply: 'L’Islam mette al centro valori come la compassione, l’onestà, la preghiera quotidiana, la carità e lo studio costante—principi profondamente rispettati nel mondo. Quale aspetto o tradizione vorresti raccontare in italiano?',
        hint: 'Vorrei parlare del significato del Ramadan e della solidarietà familiare.',
      },
      {
        reply: 'Le tradizioni spirituali uniscono le persone attraverso gratitudine, riflessione e generosità. Come festeggi le ricorrenze religiose con la tua famiglia?',
        hint: 'Durante l’Eid ci riuniamo in famiglia, condividiamo i pasti e aiutiamo chi ha bisogno.',
      },
    ]);
  } else if (
    !selected &&
    /\b(religione|religioni|fede|cristiano|cristianesimo|bibbia|gesù|ebraismo|ebreo|torah|buddismo|buddista|induismo|indù|dio|spirituale|spiritualità)\b/.test(
      lower
    )
  ) {
    selected = pickFresh([
      {
        reply: 'Le grandi religioni condividono principi universali come la misericordia, l’etica e la cura del prossimo, pur custodendo ciascuna storia e sapienza uniche. Quale tema legato alla fede ti incuriosisce di più?',
        hint: 'Trovo affascinante come fedi diverse condividano valori come la pace e la carità.',
      },
    ]);
  } else if (
    !selected &&
    /\b(scienza|scienze|fisica|quantistica|relatività|gravità|chimica|atomo|molecola|biologia|dna|evoluzione|cellula|spazio|universo|astronomia|galassia|pianeta|pianeti|buco nero|sole|luna|terra|clima|ambiente|matematica)\b/.test(
      lower
    )
  ) {
    selected = pickFresh([
      {
        reply: 'La scienza ci permette di capire come funziona la natura, dagli atomi e dal DNA fino alle galassie lontane! Quale scoperta o mistero scientifico ti affascina di più?',
        hint: 'Mi appassiona molto studiare lo spazio, la fisica e l’origine dell’universo.',
      },
      {
        reply: 'Conoscere biologia, fisica e scienze del clima aiuta a comprendere il nostro futuro. Ti piace leggere o guardare documentari scientifici?',
        hint: 'Sì, adoro i documentari scientifici perché spiegano concetti complessi in modo semplice.',
      },
    ]);
  } else if (
    !selected &&
    /\b(cultura|culture|tradizione|tradizioni|patrimonio|storia|storico|civiltà|marocco|arabo|amazigh|africa|asia|europa|museo|festa|usanze|architettura)\b/.test(
      lower
    )
  ) {
    selected = pickFresh([
      {
        reply: 'Esplorare le culture del mondo, la storia e le tradizioni apre una finestra sull’arte, sulla cucina e sull’ospitalità dei popoli. Di quale aspetto della tua cultura vai più fiero?',
        hint: 'Amo raccontare la nostra calorosa ospitalità, la cucina tradizionale e la nostra storia.',
      },
    ]);
  } else if (
    !selected &&
    /\b(filosofia|filosofo|stoicismo|etica|saggezza|senso della vita|psicologia|mente|mentalità|comportamento|società|giustizia|diritto|legge|politica|educazione)\b/.test(
      lower
    )
  ) {
    selected = pickFresh([
      {
        reply: 'Filosofia e psicologia ci aiutano a riflettere sulla saggezza, sull’etica e su come diamo senso alla nostra vita. Quale pensatore o grande domanda ti ha fatto riflettere ultimamente?',
        hint: 'Sto riflettendo su come le abitudini quotidiane influenzino la nostra serenità.',
      },
    ]);
  } else if (
    !selected &&
    /\b(arte|arti|pittura|poesia|poema|letteratura|romanzo|teatro|fotografia|calligrafia|scultura)\b/.test(lower)
  ) {
    selected = pickFresh([
      {
        reply: 'Arte, letteratura e poesia catturano le emozioni umane attraverso i secoli e le lingue. Quale libro, opera d’arte o film ti ha ispirato di più?',
        hint: 'Amo molto i film profondi e i romanzi con personaggi indimenticabili.',
      },
    ]);
  } else if (
    !selected &&
    /\b(economia|finanza|business|azienda|startup|imprenditore|mercato|soldi|investire|commercio|leadership|carriera)\b/.test(
      lower
    )
  ) {
    selected = pickFresh([
      {
        reply: 'Economia e imprenditoria guidano le opportunità quotidiane, l’innovazione e gli scambi globali. Ti interessa avviare un’attività, investire o perfezionare l’italiano commerciale?',
        hint: 'Voglio migliorare l’italiano lavorativo e capire meglio come nasce una startup.',
      },
    ]);
  } else if (
    !selected &&
    /\b(telefono|computer|portatile|app|internet|sito|tecnologia|ia|intelligenza artificiale|robot|codice|programmazione|software|energia)\b/.test(
      lower
    )
  ) {
    selected = pickFresh([
      {
        reply: 'Tecnologia e intelligenza artificiale stanno trasformando scienza, medicina, scuola e lavoro più velocemente che mai! Come vedi questo cambiamento nel tuo settore?',
        hint: 'Mi aiuta a lavorare più velocemente e a imparare cose nuove ogni giorno.',
      },
    ]);
  } else if (!selected && /\b(negozio|spesa|comprare|comprato|prezzo|costoso|economico|vestiti|scarpe)\b/.test(lower)) {
    selected = pickFresh([
      {
        reply: 'Lo shopping in Italia è anche un momento sociale! Ti piace girare tra i negozi di persona oppure preferisci comprare online?',
        hint: 'Preferisco andare nei negozi per vedere bene la qualità.',
      },
    ]);
  } else if (!selected && /\b(ciao|salve|buongiorno|buonasera|ehi|eccomi)\b/.test(lower)) {
    selected = pickFresh(turns);
  } else if (!selected && history.length > 0 && lower.length <= 75) {
    const lastUserPrev = [...history].reverse().find((m) => m.sender === 'user')?.text || '';
    const lastMarcoPrev = [...history].reverse().find((m) => m.sender === 'marco')?.text || '';
    const prevContext = `${lastUserPrev} ${lastMarcoPrev}`.toLowerCase();
    if (/\b(auto|macchina|toyota|honda|ford|bmw|mercedes|vw|guida|guidare)\b/.test(prevContext)) {
      selected = pickFresh([
        {
          reply: 'Ottima scelta, l’affidabilità conta davvero molto! L’hai già provata su strada oppure stai ancora valutando modelli e consumi?',
          hint: 'Non ancora, sto confrontando consumi e prezzi prima di decidere.',
        },
        {
          reply: 'Ha perfettamente senso! Stai pensando di prenderla nuova oppure usata?',
          hint: 'Sto valutando un ottimo usato garantito.',
        },
      ]);
    } else if (/\b(cibo|mangiare|caffè|tè|cena|pranzo|colazione|cucinare|ristorante|pizza|pasta)\b/.test(prevContext)) {
      selected = pickFresh([
        {
          reply: 'Suona delizioso! La mangi spesso oppure è più un piacere speciale del fine settimana?',
          hint: 'Di solito me la godo nel fine settimana con famiglia o amici.',
        },
      ]);
    } else if (/\b(lavoro|ufficio|riunione|progetto|studio|scuola|esame)\b/.test(prevContext)) {
      selected = pickFresh([
        {
          reply: 'Chiaro! Come sta procedendo finora: ti appassiona lavorare su questo progetto?',
          hint: 'Sì, mi tiene impegnato e sto imparando tantissimo.',
        },
      ]);
    } else if (/\b(viaggio|volo|aeroporto|hotel|vacanza|visitare)\b/.test(prevContext)) {
      selected = pickFresh([
        {
          reply: 'Sembra davvero un bel programma! Quanti giorni pensi di fermarti?',
          hint: 'Probabilmente circa una settimana per visitare tutto con calma.',
        },
      ]);
    } else if (/\b(sport|calcio|palestra|film|musica|libro|gioco)\b/.test(prevContext)) {
      selected = pickFresh([
        {
          reply: 'Bello! Che cosa ti piace di più di questa attività?',
          hint: 'Adoro rilassarmi e divertirmi staccando dal telefono.',
        },
      ]);
    }
  }

  if (!selected) {
    const trailingStop = new Set([
      'il', 'lo', 'la', 'i', 'gli', 'le', 'un', 'uno', 'una', 'è', 'sono', 'era', 'di',
      'a', 'da', 'in', 'con', 'su', 'per', 'tra', 'fra', 'e', 'o', 'ma', 'perché', 'che', 'questo', 'questa', 'mio', 'mia',
    ]);
    const words = (analysis.correctedItalian || userMessage)
      .replace(/[.!?]+$/g, '')
      .trim()
      .split(/\s+/)
      .slice(0, 6);
    while (words.length > 2 && trailingStop.has(words[words.length - 1].toLowerCase())) {
      words.pop();
    }
    const cleanSnippet = words.join(' ');
    const isQuestion =
      userMessage.trim().endsWith('?') ||
      /^(che|cosa|perché|come|quando|dove|chi|puoi|potresti|è|sono|hai)\b/i.test(lower);
    if (isQuestion) {
      selected = pickFresh([
        {
          reply: `Bella domanda! Che cosa ti ha incuriosito riguardo a "${cleanSnippet}"?`,
          hint: 'Mi incuriosiva perché è un tema che ricorre spesso nella vita quotidiana.',
        },
        {
          reply: 'È una domanda davvero stimolante! Qual è la tua opinione personale su questo punto?',
          hint: 'Penso che dipenda molto dal contesto, a essere sincero.',
        },
      ]);
    } else {
      selected = pickFresh([
        {
          reply: 'Ha perfettamente senso! Raccontami qualcosa in più: che cosa apprezzi di più in questo?',
          hint: 'Per me l’aspetto migliore è quanto sia pratico ogni giorno.',
        },
        {
          reply: `Capisco cosa intendi! Come hai iniziato a interessarti a "${cleanSnippet}"?`,
          hint: 'Ti racconto volentieri com’è cominciato per me.',
        },
        {
          reply: 'Chiarissimo, grazie per averlo condiviso! Quale sarà il tuo prossimo passo?',
          hint: 'Adesso voglio procedere un passo alla volta con costanza.',
        },
      ]);
    }
  }

  return {
    replyItalian: selected.reply,
    hasMistake: analysis.hasMistake,
    correctedItalian: analysis.correctedItalian,
    explanation: analysis.explanation,
    suggestedNextReply: selected.hint,
    engineLabel: 'Tutor Italiano Automatico',
  };
}

export async function generateKeylessChatReply(params: {
  scenarioId: ScenarioId;
  level: ProficiencyLevel;
  history: Array<{ sender: 'user' | 'marco'; text: string }>;
  userMessage: string;
  targetLanguageName?: string;
}): Promise<KeylessChatResult> {
  const { scenarioId, level, history, userMessage, targetLanguageName } = params;

  const chromeRes = await tryChromeBuiltInChat(scenarioId, level, history, userMessage, targetLanguageName);
  if (chromeRes) return chromeRes;

  const [pollRes, encyclopedicFact] = await Promise.all([
    tryClientPollinationsChat(scenarioId, level, history, userMessage, targetLanguageName),
    fetchEncyclopedicKnowledge(userMessage),
  ]);
  if (pollRes) return pollRes;

  return buildLocalCoachReply(scenarioId, level, history, userMessage, encyclopedicFact);
}

const EXTRA_FREE_PHRASES: Record<ScenarioId, KeyPhrase[]> = {
  conversation: [
    {
      id: 'free-conv-1',
      italian: 'Potremmo parlare un po’ più lentamente, per favore?',
      meaning: 'Parli leggermente più piano così posso seguire meglio.',
      usageNote: 'Un modo cortese per mantenere la conversazione comoda.',
    },
    {
      id: 'free-conv-2',
      italian: 'Sto imparando l’italiano da qualche mese.',
      meaning: 'Ho iniziato a praticare l’italiano da poco tempo.',
      usageNote: 'Mette subito a proprio agio chi parla con te.',
    },
    {
      id: 'free-conv-3',
      italian: 'Come si dice questa parola in italiano?',
      meaning: 'Qual è il termine italiano giusto per questo concetto?',
      usageNote: 'Perfetta per arricchire il vocabolario dal vivo.',
    },
    {
      id: 'free-conv-4',
      italian: 'Trovo che sia davvero un’ottima idea.',
      meaning: 'Mi piace molto quello che hai appena proposto.',
      usageNote: 'Espressione naturale per mostrare accordo e interesse.',
    },
    {
      id: 'free-conv-5',
      italian: 'Ci sentiamo prestissimo, a presto!',
      meaning: 'Parliamoci di nuovo molto presto!',
      usageNote: 'Saluto amichevole di tutti i giorni.',
    },
  ],
  airport: [
    {
      id: 'free-air-1',
      italian: 'Dov’è il controllo passaporti?',
      meaning: 'In che direzione devo andare per mostrare il passaporto?',
      usageNote: 'Indispensabile nei terminal internazionali.',
    },
    {
      id: 'free-air-2',
      italian: 'Posso portare questa borsa in cabina?',
      meaning: 'È consentita come bagaglio a mano a bordo?',
      usageNote: 'Chiedilo al check-in prima di andare ai controlli.',
    },
    {
      id: 'free-air-3',
      italian: 'È cambiato il gate d’imbarco?',
      meaning: 'Il volo parte ancora dalla stessa uscita?',
      usageNote: 'Ricontrolla sempre gli schermi vicino ai gate.',
    },
    {
      id: 'free-air-4',
      italian: 'Dove posso ritirare il mio bagaglio?',
      meaning: 'Qual è il nastro delle valigie del mio volo?',
      usageNote: 'Domanda chiave subito dopo l’atterraggio.',
    },
    {
      id: 'free-air-5',
      italian: 'C’è un treno o un autobus per il centro?',
      meaning: 'Qual è il mezzo più comodo dall’aeroporto alla città?',
      usageNote: 'Utile appena esci dalla sala arrivi.',
    },
  ],
  work: [
    {
      id: 'free-work-1',
      italian: 'Possiamo fare una chiamata veloce oggi?',
      meaning: 'Hai qualche minuto per sentirci brevemente?',
      usageNote: 'Formula naturale e cordiale negli uffici moderni.',
    },
    {
      id: 'free-work-2',
      italian: 'Ti aggiorno appena ricevo una risposta.',
      meaning: 'Non appena avrò novità ti scriverò subito.',
      usageNote: 'Frequente nelle email di lavoro e in chat.',
    },
    {
      id: 'free-work-3',
      italian: 'Ho già inviato il documento aggiornato.',
      meaning: 'Il file rivisto è già nella tua casella di posta.',
      usageNote: 'Conferma chiara che un’attività è completata.',
    },
    {
      id: 'free-work-4',
      italian: 'Quali sono i prossimi passi operativi?',
      meaning: 'Su quali azioni dobbiamo concentrarci adesso?',
      usageNote: 'Ottima per chiudere in modo ordinato una riunione.',
    },
    {
      id: 'free-work-5',
      italian: 'Grazie mille per la collaborazione!',
      meaning: 'Apprezzo molto lavorare insieme con questa sintonia.',
      usageNote: 'Chiusura calorosa con colleghi e clienti.',
    },
  ],
  doctor: [
    {
      id: 'free-doc-1',
      italian: 'Vorrei prenotare una visita medica.',
      meaning: 'Devo fissare un appuntamento con il dottore.',
      usageNote: 'Usala al telefono oppure allo sportello accettazione.',
    },
    {
      id: 'free-doc-2',
      italian: 'Mi serve la ricetta per questo farmaco.',
      meaning: 'Ho bisogno della prescrizione medica per comprare la medicina.',
      usageNote: 'Necessaria per molti medicinali in farmacia.',
    },
    {
      id: 'free-doc-3',
      italian: 'Non ho quasi dormito per il dolore.',
      meaning: 'Il fastidio mi ha tenuto sveglio tutta la notte.',
      usageNote: 'Aiuta il medico a valutare l’intensità del sintomo.',
    },
    {
      id: 'free-doc-4',
      italian: 'Posso fare attività fisica durante la cura?',
      meaning: 'È sicuro allenarsi mentre assumo questa terapia?',
      usageNote: 'Domanda utile prima di lasciare lo studio medico.',
    },
    {
      id: 'free-doc-5',
      italian: 'Qual è la farmacia aperta più vicina?',
      meaning: 'Dove posso trovare subito una farmacia di turno?',
      usageNote: 'Pratica subito dopo aver ricevuto la ricetta.',
    },
  ],
  meeting: [
    {
      id: 'free-meet-1',
      italian: 'Da quanto tempo vivi in questa città?',
      meaning: 'Quanti mesi o anni hai trascorso qui?',
      usageNote: 'Domanda semplice e calda per conoscere qualcuno.',
    },
    {
      id: 'free-meet-2',
      italian: 'Ti andrebbe di prendere un caffè insieme?',
      meaning: 'Vuoi andare al bar a bere qualcosa e chiacchierare?',
      usageNote: 'Invito spontaneo e molto naturale.',
    },
    {
      id: 'free-meet-3',
      italian: 'Di che cosa ti occupi nella vita?',
      meaning: 'Che lavoro fai o che cosa studi?',
      usageNote: 'Seguito naturale dopo le presentazioni iniziali.',
    },
    {
      id: 'free-meet-4',
      italian: 'Amo viaggiare esattamente quanto te!',
      meaning: 'Condividiamo la stessa passione per i viaggi!',
      usageNote: 'Crea subito empatia durante la conversazione.',
    },
    {
      id: 'free-meet-5',
      italian: 'Restiamo in contatto su WhatsApp!',
      meaning: 'Scriviamoci presto per non perderci di vista!',
      usageNote: 'Modo moderno e informale per scambiarsi il numero.',
    },
  ],
};

export function getNextFreeKeylessPhrases(scenarioId: ScenarioId, currentIds: string[]): KeyPhrase[] {
  const pool = EXTRA_FREE_PHRASES[scenarioId] || EXTRA_FREE_PHRASES.conversation;
  const usingExtra = currentIds.some((id) => id.startsWith('free-'));
  if (!usingExtra) {
    return pool.map((p) => ({ ...p, memorized: false }));
  }
  return [];
}

function normalizeIsoCode(code: string): string {
  const clean = code.toLowerCase().trim();
  if (clean === 'darija') return 'ar';
  if (clean === 'zgh') return 'fr';
  if (clean === 'it-simple') return 'it';
  if (clean.startsWith('custom:')) return '';
  return clean.split('-')[0];
}

export async function translateKeylessText(
  text: string,
  targetLanguageCode: string,
  targetLanguageName: string
): Promise<string | null> {
  const sourceLang = 'it';
  const isoTarget = normalizeIsoCode(targetLanguageCode);
  const trimmed = text.trim();
  if (!trimmed) return null;

  // 1. Try Chrome Built-in Translator API if supported
  const Translator = getChromeTranslator();
  if (Translator && isoTarget && isoTarget !== sourceLang) {
    try {
      if (Translator.availability) {
        const avail = await Translator.availability({ sourceLanguage: sourceLang, targetLanguage: isoTarget });
        if (avail !== 'no' && avail !== 'unavailable') {
          const instance = await Translator.create({ sourceLanguage: sourceLang, targetLanguage: isoTarget });
          try {
            const translated = await instance.translate(trimmed);
            if (translated.trim()) return translated.trim();
          } finally {
            instance.destroy?.();
          }
        }
      }
    } catch {
      // Fall through
    }
  }

  // 2. Try Chrome Built-in LanguageModel (supports dialects like Darija too)
  const LM = getChromeLanguageModel();
  if (LM) {
    try {
      const avail = LM.availability ? await LM.availability() : 'available';
      if (avail !== 'no' && avail !== 'unavailable') {
        const session = await LM.create({
          systemPrompt: `Translate the Italian text into ${targetLanguageName}. Return ONLY the translated text without quotes.`,
        });
        try {
          const out = (await session.prompt(trimmed)).trim();
          if (out) return out;
        } finally {
          session.destroy?.();
        }
      }
    } catch {
      // Fall through
    }
  }

  // 3. Try Pollinations right away for dialect/custom (e.g. Darija) without any waiting limit
  const isSpecialDialect =
    targetLanguageCode === 'darija' ||
    targetLanguageCode === 'zgh' ||
    targetLanguageCode === 'it-simple' ||
    targetLanguageCode.startsWith('custom:');

  if (isSpecialDialect) {
    try {
      const res = await fetch('https://text.pollinations.ai/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: AbortSignal.timeout(6500),
        body: JSON.stringify({
          model: 'openai',
          messages: [
            {
              role: 'system',
              content: `Translate the Italian text naturally into ${targetLanguageName}. Return ONLY the translated text.`,
            },
            { role: 'user', content: trimmed },
          ],
        }),
      });
      const out = (await res.text()).trim();
      if (res.ok && out && !isPollinationsLimitBody(res.status, out)) {
        return out;
      }
    } catch {
      // Fall through
    }
  }

  // 4. Direct browser-side Google GTX (free, zero API key, instant)
  if (isoTarget) {
    if (isoTarget === sourceLang && targetLanguageCode !== 'it-simple') {
      return trimmed;
    }
    try {
      const gtxUrl = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=it&tl=${encodeURIComponent(
        isoTarget
      )}&dt=t&q=${encodeURIComponent(trimmed)}`;
      const res = await fetch(gtxUrl, { signal: AbortSignal.timeout(5000) });
      if (res.ok) {
        const data = (await res.json()) as unknown[];
        if (Array.isArray(data) && Array.isArray(data[0])) {
          const joined = (data[0] as Array<[string]>)
            .map((seg) => (Array.isArray(seg) ? seg[0] || '' : ''))
            .join('')
            .trim();
          if (joined) return joined;
        }
      }
    } catch {
      // Fall through
    }

    // 5. Direct browser-side MyMemory API (CORS *, instant)
    try {
      const mmUrl = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(
        trimmed.slice(0, 480)
      )}&langpair=${encodeURIComponent(`it|${isoTarget}`)}`;
      const res = await fetch(mmUrl, { signal: AbortSignal.timeout(5000) });
      if (res.ok) {
        const data = (await res.json()) as {
          responseStatus?: number;
          responseData?: { translatedText?: string };
        };
        const out = data?.responseData?.translatedText?.trim();
        if (out && !/MYMEMORY WARNING|QUERY LENGTH LIMIT/i.test(out)) {
          return out;
        }
      }
    } catch {
      // Fall through
    }
  }

  // 6. Pollinations fallback without any waiting limit
  try {
    const res = await fetch('https://text.pollinations.ai/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(6500),
      body: JSON.stringify({
        model: 'openai',
        messages: [
          {
            role: 'system',
            content: `Translate the Italian text into ${targetLanguageName}. Return ONLY the translated text.`,
          },
          { role: 'user', content: trimmed },
        ],
      }),
    });
    const out = (await res.text()).trim();
    if (res.ok && out && !isPollinationsLimitBody(res.status, out)) {
      return out;
    }
  } catch {
    // Fall through
  }

  return null;
}
