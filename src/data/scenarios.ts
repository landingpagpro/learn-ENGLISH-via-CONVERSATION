import { KeyPhrase, LevelMeta, ProficiencyLevel, ScenarioId, ScenarioMeta } from '../types';
import appLogo from '../assets/images/italiano_parlando_emerald_logo_1795274061693.jpg';

export const APP_LOGO_URL = appLogo;

export const LEVELS: LevelMeta[] = [
  {
    id: 'beginner',
    label: 'Principiante',
    description: 'Parole semplici e frasi brevi',
  },
  {
    id: 'intermediate',
    label: 'Intermedio',
    description: 'Italiano naturale di tutti i giorni',
  },
  {
    id: 'advanced',
    label: 'Avanzato',
    description: 'Modi di dire e fluidità nativa',
  },
];

export const SCENARIOS: ScenarioMeta[] = [
  {
    id: 'conversation',
    title: "Impara l'Italiano Parlando",
    subtitle: 'Vita, scienza, cultura e fedi',
    roleDescription:
      'Pratica un italiano naturale con Marco su qualsiasi tema: scienze, tecnologia, culture del mondo, religioni, storia, filosofia o vita quotidiana.',
    accentBg: 'bg-[#EAF5F1]',
    accentText: 'text-[#0F5E4B]',
  },
  {
    id: 'airport',
    title: "All'aeroporto",
    subtitle: 'Check-in, controlli e imbarco',
    roleDescription:
      'Esercitati a parlare al banco del check-in, ai controlli di sicurezza e al gate di imbarco.',
    accentBg: 'bg-teal-50',
    accentText: 'text-teal-700',
  },
  {
    id: 'work',
    title: 'Al lavoro',
    subtitle: 'Riunioni, aggiornamenti e colleghi',
    roleDescription:
      'Parla di progetti, scadenze e collaborazione quotidiana in un ambiente lavorativo italiano.',
    accentBg: 'bg-emerald-50',
    accentText: 'text-emerald-700',
  },
  {
    id: 'doctor',
    title: 'Dal medico',
    subtitle: 'Sintomi, visite e farmaci',
    roleDescription:
      'Spiega come ti senti, chiedi informazioni sulle ricette e comprendi i consigli medici.',
    accentBg: 'bg-cyan-50',
    accentText: 'text-cyan-800',
  },
  {
    id: 'meeting',
    title: 'Nuove conoscenze',
    subtitle: 'Presentazioni, hobby e progetti',
    roleDescription:
      'Rompi il ghiaccio, parla dei tuoi interessi e fai nuove amicizie in italiano.',
    accentBg: 'bg-lime-50',
    accentText: 'text-lime-800',
  },
];

export const INITIAL_PHRASES: Record<ScenarioId, Record<ProficiencyLevel, KeyPhrase[]>> = {
  conversation: {
    beginner: [
      {
        id: 'it-conv-b-1',
        italian: 'Come sta andando la tua giornata?',
        meaning: 'Stai passando una buona giornata oggi?',
        usageNote: 'Un modo caldo e amichevole per iniziare qualsiasi chiacchierata.',
      },
      {
        id: 'it-conv-b-2',
        italian: 'Potresti ripeterlo, per favore?',
        meaning: 'Per favore, ripeti quello che hai appena detto.',
        usageNote: 'Utilissima quando qualcuno parla un po’ troppo veloce.',
      },
      {
        id: 'it-conv-b-3',
        italian: 'Che cosa significa questa parola?',
        meaning: 'Puoi spiegarmi il significato di questo termine?',
        usageNote: 'Domanda semplice per imparare nuovi vocaboli dal vivo.',
      },
      {
        id: 'it-conv-b-4',
        italian: 'Mi piace parlare di sport e viaggi.',
        meaning: 'Lo sport e i viaggi sono tra i miei temi preferiti.',
        usageNote: 'Sostituisci "sport" e "viaggi" con qualsiasi tua passione.',
      },
      {
        id: 'it-conv-b-5',
        italian: 'Sembra davvero molto interessante!',
        meaning: 'Mi piacerebbe saperne di più su questo argomento.',
        usageNote: 'Reazione naturale per mantenere vivo il dialogo.',
      },
    ],
    intermediate: [
      {
        id: 'it-conv-i-1',
        italian: 'Che cosa hai combinato ultimamente?',
        meaning: 'Come hai passato il tuo tempo negli ultimi giorni?',
        usageNote: 'Saluto informale e vivace tra amici o colleghi.',
      },
      {
        id: 'it-conv-i-2',
        italian: 'Sinceramente, sono del tutto d’accordo con te.',
        meaning: 'La penso esattamente allo stesso modo.',
        usageNote: 'Iniziare con "Sinceramente" rende il tono autentico e diretto.',
      },
      {
        id: 'it-conv-i-3',
        italian: 'Questo mi fa venire in mente una storia simile.',
        meaning: 'Mi è successa una cosa molto vicina a questa.',
        usageNote: 'Ottima transizione prima di raccontare una tua esperienza.',
      },
      {
        id: 'it-conv-i-4',
        italian: 'Come passi di solito il fine settimana?',
        meaning: 'Che cosa fai normalmente il sabato e la domenica?',
        usageNote: 'Domanda aperta che invita a una risposta dettagliata.',
      },
      {
        id: 'it-conv-i-5',
        italian: 'Capisco perfettamente il tuo punto di vista.',
        meaning: 'Comprendo con chiarezza la tua opinione.',
        usageNote: 'Espressione cortese che mostra ascolto attivo.',
      },
    ],
    advanced: [
      {
        id: 'it-conv-a-1',
        italian: 'Guardando il quadro generale, ha perfettamente senso.',
        meaning: 'Considerando tutti gli elementi insieme, il ragionamento regge.',
        usageNote: 'Espressione naturale per discussioni più approfondite.',
      },
      {
        id: 'it-conv-a-2',
        italian: 'Hai centrato in pieno il punto!',
        meaning: 'Hai colto esattamente la verità della questione.',
        usageNote: 'Modo di dire classico quando qualcuno ha pienamente ragione.',
      },
      {
        id: 'it-conv-a-3',
        italian: 'Ho sentimenti contrastanti su questa proposta.',
        meaning: 'Vedo sia aspetti positivi sia limiti in questa idea.',
        usageNote: 'Un modo equilibrato per esprimere un parere sfumato.',
      },
      {
        id: 'it-conv-a-4',
        italian: 'Ad essere onesti, entrambe le posizioni hanno argomenti validi.',
        meaning: 'Tutte e due le prospettive meritano attenzione.',
        usageNote: 'Frase diplomatica e lucida durante un confronto.',
      },
      {
        id: 'it-conv-a-5',
        italian: 'Va da sé che la pratica costante porta risultati.',
        meaning: 'È evidente che esercitarsi con regolarità costruisce fluidità.',
        usageNote: 'Formula elegante per introdurre una verità condivisa.',
      },
    ],
  },
  airport: {
    beginner: [
      {
        id: 'it-air-b-1',
        italian: 'Dov’è il banco del check-in?',
        meaning: 'Dove devo andare per registrare il mio volo?',
        usageNote: 'Usala subito entrando nella sala partenze.',
      },
      {
        id: 'it-air-b-2',
        italian: 'Ecco il mio passaporto e la carta d’imbarco.',
        meaning: 'Può controllare i miei documenti di viaggio.',
        usageNote: 'Semplice e cortese al check-in o al gate.',
      },
      {
        id: 'it-air-b-3',
        italian: 'Posso avere un posto vicino al finestrino?',
        meaning: 'Preferirei sedermi accanto al finestrino.',
        usageNote: 'Cambia "finestrino" con "corridoio" se preferisci alzarti facilmente.',
      },
      {
        id: 'it-air-b-4',
        italian: 'Da quale gate parte il mio volo?',
        meaning: 'Qual è il numero dell’uscita per salire sull’aereo?',
        usageNote: 'Utile se i tabelloni delle partenze sono lontani.',
      },
      {
        id: 'it-air-b-5',
        italian: 'Il mio volo è in orario?',
        meaning: 'L’aereo parte all’ora prevista?',
        usageNote: 'Domanda breve e chiara per il personale di terra.',
      },
    ],
    intermediate: [
      {
        id: 'it-air-i-1',
        italian: 'Vorrei imbarcare una valigia in stiva.',
        meaning: 'Devo consegnare un bagaglio grande al check-in.',
        usageNote: '"Vorrei" suona sempre educato e naturale in italiano.',
      },
      {
        id: 'it-air-i-2',
        italian: 'Devo ritirare il bagaglio durante lo scalo?',
        meaning: 'La valigia passa automaticamente al volo successivo?',
        usageNote: 'Domanda fondamentale ogni volta che hai una coincidenza.',
      },
      {
        id: 'it-air-i-3',
        italian: 'Quanto tempo ci vuole a piedi per il Gate 14?',
        meaning: 'Quanti minuti servono per raggiungere quella porta d’imbarco?',
        usageNote: 'Ti aiuta a gestire bene i tempi nei grandi terminal.',
      },
      {
        id: 'it-air-i-4',
        italian: 'Questo bagaglio a mano rispetta le misure consentite?',
        meaning: 'Posso portare questa borsa con me in cabina?',
        usageNote: 'Evita supplementi imprevisti prima dell’imbarco.',
      },
      {
        id: 'it-air-i-5',
        italian: 'Mi potrebbe avvisare quando inizia l’imbarco?',
        meaning: 'Per favore, mi dica quando i passeggeri possono salire.',
        usageNote: 'Richiesta cortese al personale del gate.',
      },
    ],
    advanced: [
      {
        id: 'it-air-a-1',
        italian: 'Temo di perdere la coincidenza a causa del ritardo.',
        meaning: 'Rischio di non prendere il secondo volo perché siamo in ritardo.',
        usageNote: 'Esprime urgenza con chiarezza restando calmi.',
      },
      {
        id: 'it-air-a-2',
        italian: 'Sarebbe possibile riproteggermi sul prossimo volo?',
        meaning: 'Può spostare il mio biglietto sul primo aereo disponibile?',
        usageNote: 'Formula efficace e professionale allo sportello assistenza.',
      },
      {
        id: 'it-air-a-3',
        italian: 'La mia valigia non è uscita sul nastro bagagli.',
        meaning: 'Il bagaglio imbarcato non si trova dopo l’atterraggio.',
        usageNote: 'Frase chiave all’ufficio bagagli smarriti.',
      },
      {
        id: 'it-air-a-4',
        italian: 'È previsto un buono pasto o un alloggio per l’attesa?',
        meaning: 'La compagnia copre cibo o hotel per questo disservizio?',
        usageNote: 'Domanda chiara e sicura per conoscere i propri diritti.',
      },
      {
        id: 'it-air-a-5',
        italian: 'Potrebbe applicare un’etichetta fragile su questa borsa?',
        meaning: 'Segnali questo bagaglio come contenente oggetti delicati.',
        usageNote: 'Utile quando imbarchi elettronica o vetro.',
      },
    ],
  },
  work: {
    beginner: [
      {
        id: 'it-work-b-1',
        italian: 'Buongiorno! Com’è andato il tuo fine settimana?',
        meaning: 'Ciao! Ti sei riposato nei giorni liberi?',
        usageNote: 'Piccola conversazione cordiale il lunedì mattina.',
      },
      {
        id: 'it-work-b-2',
        italian: 'Oggi sto lavorando al rapporto mensile.',
        meaning: 'Il mio compito principale oggi è preparare questo documento.',
        usageNote: 'Sostituisci "rapporto" con "progetto" o "presentazione".',
      },
      {
        id: 'it-work-b-3',
        italian: 'Puoi darmi una mano con questo compito?',
        meaning: 'Potresti aiutarmi con questo lavoro?',
        usageNote: 'Diretta e naturale tra colleghi.',
      },
      {
        id: 'it-work-b-4',
        italian: 'Quando è la scadenza di questo progetto?',
        meaning: 'Entro quale giorno va consegnato questo lavoro?',
        usageNote: 'Domanda chiara per confermare le priorità del team.',
      },
      {
        id: 'it-work-b-5',
        italian: 'Ti mando il file tra pochi minuti.',
        meaning: 'Invio subito il documento via email o chat.',
        usageNote: 'Frase frequente nei messaggi di lavoro.',
      },
    ],
    intermediate: [
      {
        id: 'it-work-i-1',
        italian: 'Aggiornamento veloce: siamo perfettamente nei tempi.',
        meaning: 'Breve verifica: tutto procede secondo il programma.',
        usageNote: 'Aggiornamento chiaro e positivo nelle riunioni brevi.',
      },
      {
        id: 'it-work-i-2',
        italian: 'Hai un minuto per rivedere questo insieme?',
        meaning: 'Possiamo controllare velocemente questo lavoro fianco a fianco?',
        usageNote: 'Modo gentile per chiedere un parere a un collega.',
      },
      {
        id: 'it-work-i-3',
        italian: 'Aggiorniamoci domani pomeriggio per fare il punto.',
        meaning: 'Risentiamoci domani per verificare gli ultimi dettagli.',
        usageNote: '"Fare il punto" è molto usato negli uffici italiani.',
      },
      {
        id: 'it-work-i-4',
        italian: 'Ho notato un piccolo dettaglio da sistemare nel file.',
        meaning: 'Ho trovato un errore minore che conviene correggere.',
        usageNote: 'Modo calmo e costruttivo per segnalare un problema.',
      },
      {
        id: 'it-work-i-5',
        italian: 'Vi tengo aggiornati sugli sviluppi appena ho novità.',
        meaning: 'Condividerò subito gli aggiornamenti con il gruppo.',
        usageNote: 'Dimostra affidabilità e buona comunicazione.',
      },
    ],
    advanced: [
      {
        id: 'it-work-a-1',
        italian: 'Allineiamoci sulle priorità principali prima di procedere.',
        meaning: 'Concordiamo gli obiettivi più urgenti prima di partire.',
        usageNote: 'Frase autorevole per guidare una riunione operativa.',
      },
      {
        id: 'it-work-a-2',
        italian: 'Dobbiamo sbloccare subito questo collo di bottiglia.',
        meaning: 'Serve rimuovere l’ostacolo che rallenta l’intero team.',
        usageNote: 'Espressione professionale molto usata nella gestione progetti.',
      },
      {
        id: 'it-work-a-3',
        italian: 'Realisticamente, questa tempistica mi sembra piuttosto stretta.',
        meaning: 'In pratica c’è pochissimo margine prima di quella scadenza.',
        usageNote: 'Modo elegante e diplomatico per negoziare una data.',
      },
      {
        id: 'it-work-a-4',
        italian: 'Apprezzo molto i tuoi spunti costruttivi sulla bozza.',
        meaning: 'Grazie per i suggerimenti utili sul lavoro svolto.',
        usageNote: 'Rafforza la stima reciproca tra colleghi.',
      },
      {
        id: 'it-work-a-5',
        italian: 'Torniamoci sopra appena avremo i dati definitivi.',
        meaning: 'Riprendiamo il tema quando i numeri saranno confermati.',
        usageNote: 'Chiusura naturale ed efficace di una discussione.',
      },
    ],
  },
  doctor: {
    beginner: [
      {
        id: 'it-doc-b-1',
        italian: 'Ho mal di testa e un po’ di febbre.',
        meaning: 'Mi fa male la testa e la temperatura è leggermente alta.',
        usageNote: 'Puoi sostituire "mal di testa" con "mal di gola" o "tosse".',
      },
      {
        id: 'it-doc-b-2',
        italian: 'È iniziato due giorni fa.',
        meaning: 'Ho cominciato a stare male l’altro ieri.',
        usageNote: 'Una delle prime domande che fa sempre ogni medico.',
      },
      {
        id: 'it-doc-b-3',
        italian: 'Mi fa male proprio qui.',
        meaning: 'Sento dolore esattamente in questo punto.',
        usageNote: 'Semplice e precisa durante la visita medica.',
      },
      {
        id: 'it-doc-b-4',
        italian: 'Quante volte al giorno devo prendere questa medicina?',
        meaning: 'Qual è la dose quotidiana di questo farmaco?',
        usageNote: 'Verifica sempre le istruzioni prima di uscire.',
      },
      {
        id: 'it-doc-b-5',
        italian: 'Grazie dottore, ora mi sento molto più tranquillo.',
        meaning: 'La ringrazio per l’aiuto, sono più sereno.',
        usageNote: 'Saluto cordiale al termine della visita.',
      },
    ],
    intermediate: [
      {
        id: 'it-doc-i-1',
        italian: 'Mi sento completamente spossato da tutta la settimana.',
        meaning: 'Avverto una grande stanchezza e poca energia da giorni.',
        usageNote: '"Spossato" rende bene l’idea di esaurimento fisico.',
      },
      {
        id: 'it-doc-i-2',
        italian: 'Devo prendere le compresse a stomaco pieno o vuoto?',
        meaning: 'Vanno assunte prima oppure dopo i pasti?',
        usageNote: 'Domanda pratica in ambulatorio o in farmacia.',
      },
      {
        id: 'it-doc-i-3',
        italian: 'Ci sono effetti collaterali a cui fare attenzione?',
        meaning: 'Questo farmaco può provocare reazioni indesiderate?',
        usageNote: 'Controllo utile prima di iniziare una cura.',
      },
      {
        id: 'it-doc-i-4',
        italian: 'Sono allergico alla penicillina.',
        meaning: 'Il mio organismo reagisce male a quell’antibiotico.',
        usageNote: 'Sostituisci "penicillina" con qualsiasi tua allergia.',
      },
      {
        id: 'it-doc-i-5',
        italian: 'Tra quanti giorni dovrei iniziare a stare meglio?',
        meaning: 'Quanto tempo serve perché i sintomi passino?',
        usageNote: 'Ti aiuta a capire quando programmare un controllo.',
      },
    ],
    advanced: [
      {
        id: 'it-doc-a-1',
        italian: 'Il fastidio tende ad accentuarsi verso sera.',
        meaning: 'Il dolore diventa più intenso nelle ore serali.',
        usageNote: 'Espressione precisa per descrivere sintomi ricorrenti.',
      },
      {
        id: 'it-doc-a-2',
        italian: 'Potrebbe dipendere da stress o da un’allergia stagionale?',
        meaning: 'La stanchezza o il polline potrebbero esserne la causa?',
        usageNote: 'Aiuta a esplorare le origini del disturbo con il medico.',
      },
      {
        id: 'it-doc-a-3',
        italian: 'Preferirei una terapia che non provochi sonnolenza.',
        meaning: 'Mi prescriva un rimedio che non tolga lucidità.',
        usageNote: 'Fondamentale se devi guidare o lavorare durante la cura.',
      },
      {
        id: 'it-doc-a-4',
        italian: 'Serve un’impegnativa per prenotare la visita specialistica?',
        meaning: 'È necessaria la ricetta del medico di base per lo specialista?',
        usageNote: 'Termine sanitario essenziale in Italia ("impegnativa").',
      },
      {
        id: 'it-doc-a-5',
        italian: 'Quali segnali indicano che dovrei tornare subito a controllo?',
        meaning: 'Quali sintomi richiedono una nuova valutazione urgente?',
        usageNote: 'Comunicazione attenta e chiara sul decorso.',
      },
    ],
  },
  meeting: {
    beginner: [
      {
        id: 'it-meet-b-1',
        italian: 'Piacere di conoscerti! Mi chiamo...',
        meaning: 'Ciao! Sono felice di presentarmi.',
        usageNote: 'Il classico modo caloroso per conoscere qualcuno.',
      },
      {
        id: 'it-meet-b-2',
        italian: 'Di dove sei?',
        meaning: 'Da quale città o paese vieni?',
        usageNote: 'Una delle domande più semplici per rompere il ghiaccio.',
      },
      {
        id: 'it-meet-b-3',
        italian: 'Che cosa ti piace fare nel tempo libero?',
        meaning: 'Quali sono i tuoi passatempi preferiti?',
        usageNote: 'Domanda aperta per scoprire passioni comuni.',
      },
      {
        id: 'it-meet-b-4',
        italian: 'Abiti qui vicino?',
        meaning: 'Vivi in questo quartiere o in questa zona?',
        usageNote: 'Spontanea al bar o a un evento sociale.',
      },
      {
        id: 'it-meet-b-5',
        italian: 'È stato davvero un piacere parlare con te!',
        meaning: 'Mi ha fatto molto piacere chiacchierare insieme.',
        usageNote: 'Lascia un’ottima impressione quando ci si saluta.',
      },
    ],
    intermediate: [
      {
        id: 'it-meet-i-1',
        italian: 'Come conosci tutte le persone qui stasera?',
        meaning: 'Come hai incontrato gli amici di questa serata?',
        usageNote: 'Ottimo spunto di dialogo a feste o incontri.',
      },
      {
        id: 'it-meet-i-2',
        italian: 'Mi sono trasferito in questa città solo da pochi mesi.',
        meaning: 'Vivo qui da poco tempo.',
        usageNote: 'Invita naturalmente chi è del posto a darti consigli.',
      },
      {
        id: 'it-meet-i-3',
        italian: 'Conosci qualche buon posto dove mangiare qui intorno?',
        meaning: 'Mi consigli un bel locale o ristorante in zona?',
        usageNote: 'Quasi tutti amano consigliare i propri posti preferiti.',
      },
      {
        id: 'it-meet-i-4',
        italian: 'Fantastico! Come ti sei appassionato a questo?',
        meaning: 'Bello! Com’è nato il tuo interesse per questa attività?',
        usageNote: 'Mostra curiosità sincera verso l’altra persona.',
      },
      {
        id: 'it-meet-i-5',
        italian: 'Dovremmo proprio restare in contatto!',
        meaning: 'Continuiamo a sentirci o rivediamoci presto.',
        usageNote: 'Chiusura affettuosa dopo una bella chiacchierata.',
      },
    ],
    advanced: [
      {
        id: 'it-meet-a-1',
        italian: 'Qual è stato il momento più bello della tua settimana finora?',
        meaning: 'Che cosa ti ha reso più felice negli ultimi giorni?',
        usageNote: 'Ispira storie molto più vive del classico "Come stai?".',
      },
      {
        id: 'it-meet-a-2',
        italian: 'Sto cercando di ampliare la mia cerchia di conoscenze qui.',
        meaning: 'Vorrei conoscere nuove persone interessanti in città.',
        usageNote: 'Frase naturale e spontanea in eventi sociali.',
      },
      {
        id: 'it-meet-a-3',
        italian: 'È davvero una prospettiva originale e stimolante.',
        meaning: 'Hai un modo personale e profondo di guardare le cose.',
        usageNote: 'Fa sentire l’interlocutore ascoltato davvero.',
      },
      {
        id: 'it-meet-a-4',
        italian: 'Mi sa che abbiamo parecchie passioni in comune.',
        meaning: 'Condividiamo molti gusti e interessi simili.',
        usageNote: 'Crea subito sintonia con una nuova conoscenza.',
      },
      {
        id: 'it-meet-a-5',
        italian: 'Prendiamoci un caffè la settimana prossima se sei libero.',
        meaning: 'Incontriamoci per un caffè nei prossimi giorni quando hai tempo.',
        usageNote: 'Invito informale, caldo e molto italiano.',
      },
    ],
  },
};
