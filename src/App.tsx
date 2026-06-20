import { useState, useMemo, useRef, useEffect } from 'react';
import { Dna, Activity, Search, GitCompare, RefreshCw, Info, Music, Play, Pause, Headphones, Link, ChevronRight, Sparkles, Globe } from 'lucide-react';

// ============================================================================
// CONFIGURACIÓN DE AUDIOS PÚBLICOS (LA NUBE)
// ============================================================================
const PUBLIC_AUDIO_URLS = {
  human: "https://www.dropbox.com/scl/fi/6x8imr496tk9jpv6irl9v/Homo-Sapiens-gen-7_1_26-13.00.m4a?rlkey=h1g8rqtdr9vyljykx64znmldm&st=uurjfwsj&raw=1", 
  dog: "https://www.dropbox.com/scl/fi/dyyowd5l4bx1ny5j09fyu/Perro-gen-7_3_26-20.45.m4a?rlkey=tcksmnb3748xrdsx71pn2gg67&st=2iv8rq84&raw=1",
  cat: "https://www.dropbox.com/scl/fi/hm6smpo5qu9ujvtkhwkjo/Gato-gen-7_1_26-13.24.m4a?rlkey=x6irdl4rqgf4bj4v0brju0zdf&st=od6f4mqq&raw=1",
  rabbit: "https://www.dropbox.com/scl/fi/xc7hmoauhjbk5michtbw2/Conejo-gen-7_3_26-19.17.m4a?rlkey=2b0wuqw1d2w14nm5dp0nskxhd&st=ig4swgwd&raw=1",
  parrot: "https://www.dropbox.com/scl/fi/lthot3x7abzodwg97umhv/Loro-gen-7_3_26-19.14.m4a?rlkey=yv0by86iusscwbefn2x6ryffo&st=9jj89ime&raw=1",
  turtle: "https://www.dropbox.com/scl/fi/ex7j64hl2y3rq4d2chzmq/Tortuga-gen-7_3_26-17.42.m4a?rlkey=1fkzlq2jgpzeq4acu7hok7paq&st=nw1ki5vf&raw=1"
};

// ============================================================================
// DICCIONARIOS DE TRADUCCIÓN (ES / EN-GB)
// ============================================================================
const TRANSLATIONS = {
  es: {
    appVersion: "Proyecto Interdisciplinar v9.6",
    tabCompare: "Analizador ADN",
    tabMusic: "Sinfonía Genética",
    selectSubjects: "Selecciona los Sujetos a Comparar",
    subjectBase: "SUJETO A (BASE)",
    subjectTarget: "SUJETO B (OBJETIVO)",
    analysing: "ANALIZANDO...",
    scan: "ESCANEAR",
    dnaSequenceTitle: "SECUENCIA DE ADN MITOCONDRIAL (ARNr 12S)",
    match: "Igual",
    mutation: "Mutación",
    swipe: "Desliza",
    base: "BASE",
    comp: "COMP",
    didYouKnow: "¿SABÍAS QUÉ?",
    didYouKnowText: "El ADN mitocondrial (ARNr 12S) se usa para estudiar la evolución. Las letras rojas representan mutaciones reales ocurridas a lo largo de millones de años desde nuestro ancestro evolutivo común.",
    dataAnalysis: "ANÁLISIS DE DATOS",
    similarity: "Similitud",
    matches: "Coincidencias",
    differences: "Diferencias",
    traitCompare: "Comparación de Rasgos",
    lifespanLabel: "Vida",
    heightLabel: "Altura",
    selectComposition: "Selecciona una composición",
    playing: "Reproduciendo...",
    readyToPlay: "Listo para reproducir",
    missingUrl: "Falta la URL",
    decodedFiles: "Archivos Decodificados",
    analysingLive: "(Analizando en vivo)",
    symphonyTitle: "La Sinfonía de la Vida: Del ADN al Pentagrama",
    symphonyDesc: "¿Cómo suena el ADN? Las secuencias genéticas se han traducido a música utilizando el Cifrado Americano. Cada base nitrogenada tiene una equivalencia musical:",
    noteA: "La",
    noteT: "Silencio",
    noteC: "Do",
    noteG: "Sol",
    baseA: "Adenina",
    baseT: "Timina",
    baseC: "Citosina",
    baseG: "Guanina",
    heroSubtitle: "La Sinfonía de la Vida",
    heroDesc: "Un proyecto interdisciplinar que fusiona la biología y la música. Explora las diferencias genéticas y escucha la melodía oculta en el ADN mitocondrial.",
    initSequence: "INICIAR SECUENCIA",
    credits: "Diseñado y desarrollado por",
    switchLangTitle: "Cambiar a Inglés"
  },
  en: {
    appVersion: "Interdisciplinary Project v9.6",
    tabCompare: "DNA Analyser",
    tabMusic: "Genetic Symphony",
    selectSubjects: "Select Subjects to Compare",
    subjectBase: "SUBJECT A (BASE)",
    subjectTarget: "SUBJECT B (TARGET)",
    analysing: "ANALYSING...",
    scan: "SCAN",
    dnaSequenceTitle: "MITOCHONDRIAL DNA SEQUENCE (12S rRNA)",
    match: "Match",
    mutation: "Mutation",
    swipe: "Scroll",
    base: "BASE",
    comp: "COMP",
    didYouKnow: "DID YOU KNOW?",
    didYouKnowText: "Mitochondrial DNA (12S rRNA) is used to study evolution. Red letters represent real mutations that occurred over millions of years from our common evolutionary ancestor.",
    dataAnalysis: "DATA ANALYSIS",
    similarity: "Similarity",
    matches: "Matches",
    differences: "Differences",
    traitCompare: "Trait Comparison",
    lifespanLabel: "Lifespan",
    heightLabel: "Height",
    selectComposition: "Select a composition",
    playing: "Playing...",
    readyToPlay: "Ready to play",
    missingUrl: "Missing URL",
    decodedFiles: "Decoded Files",
    analysingLive: "(Analysing live)",
    symphonyTitle: "The Symphony of Life: From DNA to the Stave",
    symphonyDesc: "What does DNA sound like? Genetic sequences have been translated into music using standard letter notation. Each nitrogenous base has a musical equivalent:",
    noteA: "Note A",
    noteT: "Rest",
    noteC: "Note C",
    noteG: "Note G",
    baseA: "Adenine",
    baseT: "Thymine",
    baseC: "Cytosine",
    baseG: "Guanine",
    heroSubtitle: "The Symphony of Life",
    heroDesc: "An interdisciplinary project merging biology and music. Explore genetic differences and listen to the hidden melody in mitochondrial DNA.",
    initSequence: "INITIATE SEQUENCE",
    credits: "Designed and developed by",
    switchLangTitle: "Switch to Spanish"
  }
};

const getSpeciesData = (lang) => ({
  human: {
    id: 'human',
    name: lang === 'es' ? 'Ser Humano' : 'Human',
    scientific: 'Homo sapiens',
    emoji: '👫',
    color: 'from-blue-500 to-cyan-400',
    hex: '#06b6d4',
    stats: { 
      lifespan: lang === 'es' ? '79 años' : '79 years', 
      height: '1.7m' 
    },
    sequence: 'GTTAATGTAGCTTAATAACAAAGCAAAGCACTGAAAATGCTTAGATGGATAATTGTATCCCATAAACACAAAGGTTTGGTCCTGGCCTTTCTA',
    audioUrl: PUBLIC_AUDIO_URLS.human,
    facts: lang === 'es' ? [
      { icon: '🧬', title: 'Similitud Universal', text: 'El ADN humano es 99.9% idéntico entre cualquier par de personas. Esas pequeñas diferencias nos hacen únicos.' },
      { icon: '🌙', title: 'Longitud Estelar', text: 'Si desenrollaras el ADN de todas tus células, llegaría a la Luna y volvería miles de veces.' },
      { icon: '💧', title: 'Eficiencia', text: 'Tenemos unos 20,000 genes codificadores de proteínas, ¡sorprendentemente menos que una pulga de agua!' }
    ] : [
      { icon: '🧬', title: 'Universal Similarity', text: 'Human DNA is 99.9% identical between any two people. Those tiny differences make us unique.' },
      { icon: '🌙', title: 'Stellar Length', text: 'If you uncoiled the DNA from all your cells, it would reach the Moon and back thousands of times.' },
      { icon: '💧', title: 'Efficiency', text: 'We have about 20,000 protein-coding genes, surprisingly fewer than a water flea!' }
    ]
  },
  dog: {
    id: 'dog',
    name: lang === 'es' ? 'Perro' : 'Dog',
    scientific: 'Canis lupus familiaris',
    emoji: '🐕',
    color: 'from-amber-500 to-orange-400',
    hex: '#f59e0b',
    stats: { 
      lifespan: lang === 'es' ? '10-13 años' : '10-13 years', 
      height: lang === 'es' ? 'Varía' : 'Varies' 
    },
    sequence: 'GTTAATGTAGCTTAATTAATAAAGCAAGGCACTGAAAATGCCAAGATGAGTCGCACGACTCCATAAACATAAAGGTTTGGTCCTAGCCTTCCT',
    audioUrl: PUBLIC_AUDIO_URLS.dog,
    facts: lang === 'es' ? [
      { icon: '👃', title: 'Súper Olfato', text: 'Su increíble sentido del olfato está codificado por más de 800 genes de receptores olfativos.' },
      { icon: '🦴', title: 'Dieta Evolutiva', text: 'Tienen genes específicos (AMY2B) para digerir almidón, clave en su evolución junto a los humanos.' },
      { icon: '🐺', title: 'Código Lobo', text: 'Toda la asombrosa variedad de razas caninas proviene del mismo genoma base del lobo gris.' }
    ] : [
      { icon: '👃', title: 'Super Smell', text: 'Their incredible sense of smell is coded by over 800 olfactory receptor genes.' },
      { icon: '🦴', title: 'Evolutionary Diet', text: 'They possess specific genes (AMY2B) to digest starch, key in their evolution alongside humans.' },
      { icon: '🐺', title: 'Wolf Code', text: 'All the amazing variety of dog breeds stems from the same grey wolf base genome.' }
    ]
  },
  cat: {
    id: 'cat',
    name: lang === 'es' ? 'Gato' : 'Cat',
    scientific: 'Felis catus',
    emoji: '🐈',
    color: 'from-purple-500 to-pink-400',
    hex: '#d946ef',
    stats: { 
      lifespan: lang === 'es' ? '12-18 años' : '12-18 years', 
      height: '25cm' 
    },
    sequence: 'GGACTAATGACTAATCAGCCCATGATCACACATAACTGTGGTGTCATGCATTTGGTATTTTTTATTTTTAGGGGGTCGAACTTGCTATGACTC',
    audioUrl: PUBLIC_AUDIO_URLS.cat,
    facts: lang === 'es' ? [
      { icon: '🍬', title: 'Ceguera al Dulce', text: 'Una mutación en el gen Tas1r2 impide permanentemente que los felinos puedan saborear lo dulce.' },
      { icon: '👁️', title: 'Cazador Nocturno', text: 'Sus genes dictan una estructura ocular con un "tapetum lucidum" para amplificar la luz nocturna.' },
      { icon: '🤝', title: 'Parentesco Oculto', text: '¡Compartimos sorprendentemente cerca del 90% de nuestro ADN con los gatos domésticos!' }
    ] : [
      { icon: '🍬', title: 'Sweet Blindness', text: 'A mutation in the Tas1r2 gene permanently prevents felines from tasting sweetness.' },
      { icon: '👁️', title: 'Nocturnal Hunter', text: 'Their genes dictate an eye structure with a "tapetum lucidum" to amplify night light.' },
      { icon: '🤝', title: 'Hidden Kinship', text: 'We surprisingly share close to 90% of our DNA with domestic cats!' }
    ]
  },
  rabbit: {
    id: 'rabbit',
    name: lang === 'es' ? 'Conejo' : 'Rabbit',
    scientific: 'Oryctolagus cuniculus',
    emoji: '🐇',
    color: 'from-gray-400 to-slate-300',
    hex: '#94a3b8',
    stats: { 
      lifespan: lang === 'es' ? '9 años' : '9 years', 
      height: '40cm' 
    },
    sequence: 'GTTAATGTAGCTTAACAACAAAGCAAAGCACTGAAAATGCTTAGATGAGCCTTCCCGGCTCCATAAACATAAAGGTTTGGTCCTGGCCTTTTT',
    audioUrl: PUBLIC_AUDIO_URLS.rabbit,
    facts: lang === 'es' ? [
      { icon: '⚡', title: 'Salto Evolutivo', text: 'Sus genes de desarrollo óseo explican la densa y única estructura biomecánica de sus patas traseras.' },
      { icon: '🐇', title: 'Alta Fertilidad', text: 'Su genoma revela adaptaciones para ciclos reproductivos extremadamente rápidos como mecanismo de supervivencia.' },
      { icon: '🛡️', title: 'Héroe Médico', text: 'El genoma del conejo ha sido clave en la ciencia para entender el desarrollo del sistema inmune y anticuerpos.' }
    ] : [
      { icon: '⚡', title: 'Evolutionary Leap', text: 'Their bone development genes explain the dense and unique biomechanical structure of their hind legs.' },
      { icon: '🐇', title: 'High Fertility', text: 'Their genome reveals adaptations for extremely fast reproductive cycles as a survival mechanism.' },
      { icon: '🛡️', title: 'Medical Hero', text: 'The rabbit genome has been a key asset in science to understand immune system development and antibodies.' }
    ]
  },
  parrot: {
    id: 'parrot',
    name: lang === 'es' ? 'Loro' : 'Parrot',
    scientific: 'Psittacula roseata',
    emoji: '🦜',
    color: 'from-green-500 to-emerald-400',
    hex: '#10b981',
    stats: { 
      lifespan: lang === 'es' ? '50+ años' : '50+ years', 
      height: '30cm' 
    },
    sequence: 'GTCCCTGTAGCTTAAATCAAAGCATGGCACTGAAGATGCCAAGACGGAGCACCACCCCAAGGACAAAAGACTTAGTCCCAACCTTACCGTTAA',
    audioUrl: PUBLIC_AUDIO_URLS.parrot,
    facts: lang === 'es' ? [
      { icon: '🗣️', title: 'Aprendizaje Vocal', text: 'Poseen un núcleo de genes especializado para la imitación vocal, evolutivamente convergente con los humanos.' },
      { icon: '🌈', title: 'Visión Ultravioleta', text: 'Su genoma codifica receptores tetracromáticos, permitiéndoles ver colores UV que nosotros no podemos.' },
      { icon: '⏳', title: 'Código Antienvejecimiento', text: 'Tienen adaptaciones únicas en su ADN que les otorgan resistencia al daño celular y una vida muy larga.' }
    ] : [
      { icon: '🗣️', title: 'Vocal Learning', text: 'They possess a core of specialised genes for vocal imitation, evolutionarily convergent with humans.' },
      { icon: '🌈', title: 'Ultraviolet Vision', text: 'Their genome codes for tetrachromatic receptors, allowing them to see UV colours that we cannot perceive.' },
      { icon: '⏳', title: 'Anti-ageing Code', text: 'They feature unique DNA adaptations that grant them resistance to cellular damage and a very long life.' }
    ]
  },
  turtle: {
    id: 'turtle',
    name: lang === 'es' ? 'Tortuga' : 'Turtle',
    scientific: 'Chrysemys picta',
    emoji: '🐢',
    color: 'from-emerald-600 to-teal-500',
    hex: '#14b8a6',
    stats: { 
      lifespan: lang === 'es' ? '100+ años' : '100+ years', 
      height: lang === 'es' ? 'Varía' : 'Varies' 
    },
    sequence: 'GTTATTGTAGCTTATCACAAAGCACGGCACTGAAGTTGCCAAGATGGGTAATCAATATACCCCAAAAACACAAAGATTTGGTCCTAACCTTAC',
    audioUrl: PUBLIC_AUDIO_URLS.turtle,
    facts: lang === 'es' ? [
      { icon: '🛡️', title: 'Escudo Genético', text: 'Su genoma revela cómo, durante la evolución, las costillas y la columna se fusionaron en un caparazón.' },
      { icon: '🐢', title: 'Evolución Lenta', text: 'Poseen una de las tasas de mutación de ADN más lentas de todos los vertebrados del planeta.' },
      { icon: '💤', title: 'Modo Supervivencia', text: 'Tienen genes específicos que se activan para permitirles sobrevivir sin oxígeno durante la hibernación invernal.' }
    ] : [
      { icon: '🛡️', title: 'Genetic Shield', text: 'Their genome reveals how, during evolution, their ribs and spine fused to form a protective shell.' },
      { icon: '🐢', title: 'Slow Evolution', text: 'They possess one of the slowest DNA mutation rates among all vertebrates on the planet.' },
      { icon: '💤', title: 'Survival Mode', text: 'They have specific genes that activate to allow them to survive entirely without oxygen during winter hibernation.' }
    ]
  }
});

// --- 3D & UI COMPONENTS ---

const DNAHelix = () => (
  <div className="relative w-12 h-24 flex justify-center items-center overflow-hidden opacity-80 perspective-1000">
    <div className="w-full h-full animate-dna-spin relative">
      <div className="absolute left-1/2 -translate-x-1/2 w-1 h-full bg-gradient-to-b from-transparent via-blue-500 to-transparent animate-pulse"></div>
      {[...Array(6)].map((_, i) => (
        <div key={i} 
             className="absolute left-1/2 -translate-x-1/2 w-8 h-1 bg-cyan-400 rounded-full shadow-[0_0_10px_rgba(34,211,238,0.8)]"
             style={{
               top: `${i * 15 + 10}%`,
               animation: `spin 3s linear infinite`,
               animationDelay: `${i * -0.5}s`,
               opacity: 0.7
             }}
        />
      ))}
    </div>
    <style>{`
      @keyframes spin { 0% { transform: translateX(-50%) scaleX(1); z-index: 10; } 50% { transform: translateX(-50%) scaleX(0); z-index: 0; } 100% { transform: translateX(-50%) scaleX(1); z-index: 10; } }
      @keyframes dna-spin { from { transform: rotateY(0deg); } to { transform: rotateY(360deg); } }
    `}</style>
  </div>
);

const BigDNAHelix = () => (
  <div className="relative w-24 h-48 flex justify-center items-center overflow-hidden opacity-60 pointer-events-none perspective-1000">
    <div className="w-full h-full animate-[dna-spin_10s_linear_infinite] relative">
      <div className="absolute left-1/2 -translate-x-1/2 w-1.5 h-full bg-gradient-to-b from-transparent via-blue-500 to-transparent animate-pulse"></div>
      {[...Array(8)].map((_, i) => (
        <div key={i} 
             className="absolute left-1/2 -translate-x-1/2 w-16 h-1.5 bg-cyan-400 rounded-full shadow-[0_0_20px_rgba(34,211,238,0.9)]"
             style={{
               top: `${i * 12 + 8}%`,
               animation: `spin-big 3.5s linear infinite`,
               animationDelay: `${i * -0.4}s`,
               opacity: 0.8
             }}
        />
      ))}
    </div>
    <style>{`
      @keyframes spin-big { 0% { transform: translateX(-50%) scaleX(1); z-index: 10; } 50% { transform: translateX(-50%) scaleX(0); z-index: 0; } 100% { transform: translateX(-50%) scaleX(1); z-index: 10; } }
    `}</style>
  </div>
);

const SpeciesCard3D = ({ species, isSelected, onClick, label }) => {
  return (
    <div onClick={() => onClick(species.id)} className={`relative group cursor-pointer transition-all duration-500 perspective-1000 ${isSelected ? 'scale-105 z-10' : 'scale-95 opacity-60 hover:opacity-100'}`}>
      <div className={`relative w-full p-6 rounded-2xl border bg-slate-900/80 backdrop-blur-md transition-all duration-500 transform-style-3d ${isSelected ? `border-transparent shadow-[0_0_30px_rgba(59,130,246,0.3)]` : 'border-slate-700 hover:border-slate-500'}`}>
        {isSelected && <div className={`absolute inset-0 rounded-2xl bg-gradient-to-r ${species.color} opacity-20 blur-xl -z-10`}></div>}
        <div className="absolute -top-3 left-4 px-3 py-1 bg-slate-950 border border-slate-700 rounded-full text-[10px] font-bold tracking-widest text-slate-400 uppercase">
          {label}
        </div>

        <div className="flex flex-col items-center gap-4">
          <div className={`text-6xl filter drop-shadow-lg transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6`}>
            {species.emoji}
          </div>
          <div className="text-center">
            <h3 className="text-xl font-bold text-white tracking-tight">{species.name}</h3>
            <p className="text-xs text-slate-400 italic">{species.scientific}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

const SequenceViewer3D = ({ seq1, seq2, scanning, t }) => {
  const arr1 = seq1.split('');
  const arr2 = seq2.split('');

  return (
    <div className="relative overflow-hidden rounded-xl bg-slate-950 border border-slate-800 shadow-inner min-h-[160px] group">
      {scanning && <div className="absolute inset-y-0 w-2 bg-cyan-500/50 shadow-[0_0_20px_rgba(6,182,212,0.8)] z-20 animate-scan"></div>}
      
      {/* Indicador visual de Scroll */}
      <div className="absolute top-2 right-4 text-[10px] font-bold tracking-widest text-cyan-500/70 uppercase flex items-center gap-1 z-10 pointer-events-none animate-pulse transition-opacity duration-500">
         {t.swipe} <span className="text-sm leading-none">➔</span>
      </div>

      <div className="overflow-x-auto p-6 custom-scrollbar pb-6">
        <div className="flex font-mono text-lg min-w-max pb-2">
          <div className="flex flex-col gap-2 sticky left-0 z-10 pr-4 bg-slate-950 shadow-[10px_0_20px_-10px_rgba(0,0,0,1)]">
            <span className="h-10 flex items-center text-xs font-bold text-blue-400">{t.base}</span>
            <span className="h-4"></span>
            <span className="h-10 flex items-center text-xs font-bold text-amber-400">{t.comp}</span>
          </div>

          <div className="flex gap-1">
            {arr1.map((base1, i) => {
              const base2 = arr2[i];
              const isMatch = base1 === base2 && base2 !== undefined;
              const displayBase2 = base2 || '-';
              
              return (
                <div key={i} className="flex flex-col items-center gap-1 group/item relative">
                  <div className={`w-8 h-10 rounded flex items-center justify-center text-sm font-bold shadow-lg transition-all duration-300 ${scanning ? 'opacity-50' : 'opacity-100'} bg-slate-800 text-slate-300 border-b-2 border-slate-700 group-hover/item:translate-y-[-2px] group-hover/item:bg-blue-900 group-hover/item:border-blue-500`}>
                    {base1}
                  </div>
                  <div className={`h-4 w-[2px] transition-all duration-500 ${isMatch ? 'bg-slate-700' : 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.8)]'}`}></div>
                  <div className={`w-8 h-10 rounded flex items-center justify-center text-sm font-bold shadow-lg transition-all duration-300 ${scanning ? 'opacity-50' : 'opacity-100'} ${isMatch ? 'bg-slate-800 text-slate-300 border-t-2 border-slate-700' : 'bg-red-900/40 text-red-400 border-t-2 border-red-500 animate-pulse'} group-hover/item:translate-y-[2px]`}>
                    {displayBase2}
                  </div>
                  {!isMatch && !scanning && (
                     <div className="absolute -top-8 left-1/2 -translate-x-1/2 opacity-0 group-hover/item:opacity-100 transition-opacity bg-red-600 text-white text-[10px] px-2 py-1 rounded whitespace-nowrap pointer-events-none z-30 uppercase tracking-widest">
                       {t.mutation}
                     </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
      <style>{`
        @keyframes scan { 0% { left: 0%; opacity: 0; } 10% { opacity: 1; } 90% { opacity: 1; } 100% { left: 100%; opacity: 0; } }
        /* Estilos para la barra de scroll personalizada */
        .custom-scrollbar::-webkit-scrollbar { height: 10px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: rgba(15, 23, 42, 0.8); border-radius: 8px; margin-inline: 16px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(6, 182, 212, 0.4); border-radius: 8px; border: 2px solid rgba(15, 23, 42, 1); }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(6, 182, 212, 0.8); }
      `}</style>
    </div>
  );
};

const StatOrb = ({ label, value, color, delay }) => (
  <div className="flex flex-col items-center justify-center animate-in fade-in zoom-in duration-700 fill-mode-backwards" style={{ animationDelay: `${delay}ms` }}>
    <div className={`relative w-24 h-24 rounded-full border-4 border-slate-800 bg-slate-900 flex items-center justify-center shadow-xl mb-3 group`}>
      <div className={`absolute inset-0 rounded-full bg-gradient-to-tr ${color} opacity-20 blur-md group-hover:opacity-40 transition-opacity`}></div>
      <span className="text-2xl font-black text-white z-10">{value}</span>
    </div>
    <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500">{label}</span>
  </div>
);

// --- PARTICLE VISUALIZER CANVAS ---
const ParticleVisualizer = ({ species, isPlaying }) => {
  const canvasRef = useRef(null);
  const animationRef = useRef(null);
  const particlesRef = useRef([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    
    const offCanvas = document.createElement('canvas');
    offCanvas.width = 100;
    offCanvas.height = 100;
    const octx = offCanvas.getContext('2d');
    octx.font = '70px Arial';
    octx.textAlign = 'center';
    octx.textBaseline = 'middle';
    octx.fillText(species.emoji, 50, 50);

    const imgData = octx.getImageData(0, 0, 100, 100).data;
    const targetPoints = [];

    for (let y = 0; y < 100; y += 3) {
      for (let x = 0; x < 100; x += 3) {
        const alpha = imgData[(y * 100 + x) * 4 + 3];
        if (alpha > 50) {
          targetPoints.push({ x: (x * 3.5) + 25, y: (y * 3.5) + 25 });
        }
      }
    }

    targetPoints.sort((a, b) => a.y - b.y);

    const total = targetPoints.length;
    particlesRef.current = targetPoints.map((t, i) => {
      const strandOffset = (i % 2 === 0) ? 0 : Math.PI; 
      const verticalMap = 40 + (i / total) * (canvas.height - 80);
      const helixAngle = (i / total) * Math.PI * 12 + strandOffset;
      const hx = canvas.width / 2 + Math.sin(helixAngle) * 60;
      
      return {
        x: hx, 
        y: verticalMap,
        targetX: t.x,
        targetY: t.y,
        vx: 0,
        vy: 0,
        baseRadius: Math.random() * 1.5 + 1,
        angle: Math.random() * Math.PI * 2,
        speed: Math.random() * 0.04 + 0.01,
        offset: i
      };
    });

    let time = 0;

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      time += 1;
      
      let globalProgress = Math.min(time / 180, 1);

      particlesRef.current.forEach((p, i) => {
        const total = particlesRef.current.length;

        const strandOffset = (i % 2 === 0) ? 0 : Math.PI;
        const verticalMap = 40 + (i / total) * (canvas.height - 80);
        const currentAngle = (i / total) * Math.PI * 12 + (time * 0.03) + strandOffset;
        const hx = canvas.width / 2 + Math.sin(currentAngle) * 60;
        const hy = verticalMap;
        const hz = Math.cos(currentAngle);
        
        const stagger = (i / total) * 0.5; 
        let localProgress = (globalProgress - stagger) / 0.5;
        localProgress = Math.max(0, Math.min(1, localProgress));
        
        const smoothProgress = localProgress * localProgress * (3 - 2 * localProgress);

        const baseX = hx + (p.targetX - hx) * smoothProgress;
        const baseY = hy + (p.targetY - hy) * smoothProgress;

        let dx = baseX - p.x;
        let dy = baseY - p.y;
        
        const springForce = 0.15;
        p.vx += dx * springForce;
        p.vy += dy * springForce;

        if (isPlaying) {
           p.angle += p.speed;
           p.vx += Math.cos(p.angle) * 1.2;
           p.vy += Math.sin(p.angle) * 1.2;

           ctx.fillStyle = `hsl(${(time * 1.5 + p.offset * 0.2) % 360}, 80%, 65%)`;
           ctx.beginPath();
           const radiusPulse = Math.sin(time * 0.1 + p.offset * 0.1) * 1.5;
           
           let scale = 1;
           if (smoothProgress < 1) {
              scale = 0.5 + (hz + 1) * 0.5;
           }
           ctx.arc(p.x, p.y, Math.max(0.5, (p.baseRadius * scale) + radiusPulse), 0, Math.PI * 2);
           ctx.fill();

        } else {
           let scale = 1;
           if (smoothProgress < 1) {
              scale = 0.5 + (hz + 1) * 0.5;
              const baseColor = i % 2 === 0 ? '6, 182, 212' : '59, 130, 246';
              const alpha = 0.3 + (hz + 1) * 0.35;
              ctx.fillStyle = `rgba(${baseColor}, ${alpha})`;
           } else {
              ctx.fillStyle = species.hex; 
           }

           ctx.beginPath();
           ctx.arc(p.x, p.y, p.baseRadius * scale, 0, Math.PI * 2);
           ctx.fill();

           if (smoothProgress < 0.2 && i % 2 === 0 && i + 1 < total) {
              const pSibling = particlesRef.current[i+1];
              ctx.beginPath();
              ctx.moveTo(p.x, p.y);
              ctx.lineTo(pSibling.x, pSibling.y);
              ctx.strokeStyle = `rgba(6, 182, 212, ${0.2 * (1 - smoothProgress * 5)})`;
              ctx.lineWidth = 1;
              ctx.stroke();
           }
        }

        p.vx *= 0.82; 
        p.vy *= 0.82;
        p.x += p.vx;
        p.y += p.vy;
      });

      animationRef.current = window.requestAnimationFrame(render);
    };

    render();

    return () => {
      if (animationRef.current) window.cancelAnimationFrame(animationRef.current);
    };
  }, [species, isPlaying]);

  return (
    <div className="relative flex justify-center items-center w-full aspect-square max-w-[400px] mx-auto bg-slate-950/50 rounded-full border-4 border-slate-800 shadow-[inset_0_0_50px_rgba(0,0,0,0.8)] overflow-hidden">
      <div className={`absolute inset-0 bg-gradient-to-tr ${species.color} opacity-10 blur-2xl rounded-full`}></div>
      <canvas ref={canvasRef} width={400} height={400} className="relative z-10 w-full h-full" />
    </div>
  );
};

// --- COMPONENTES DE CURIOSIDADES INTERACTIVAS ---
const FactCard = ({ fact, species, isPlaying, delay }) => {
  return (
    <div 
      className={`relative group cursor-pointer rounded-2xl p-5 border bg-slate-900/60 backdrop-blur-md transition-all duration-500 overflow-hidden flex flex-col justify-start hover:-translate-y-2
        ${isPlaying ? 'border-transparent' : 'border-slate-800 hover:border-slate-600'}
      `}
      style={{
        animationDelay: `${delay}ms`,
        ...(isPlaying ? { boxShadow: `0 0 15px ${species.hex}40`, border: `1px solid ${species.hex}50` } : {})
      }}
    >
      <div className={`absolute inset-0 bg-gradient-to-br ${species.color} transition-opacity duration-700 ${isPlaying ? 'opacity-[0.08]' : 'opacity-0 group-hover:opacity-10'}`}></div>
      
      <div className="relative z-10 flex items-center gap-3 mb-3">
         <div className={`text-3xl filter drop-shadow-md transition-transform duration-300 ${isPlaying ? 'scale-110' : 'group-hover:scale-110 group-hover:rotate-12'}`}>
            {fact.icon}
         </div>
         <h4 className={`text-sm font-bold uppercase tracking-widest transition-colors ${isPlaying ? 'text-white' : 'text-slate-300 group-hover:text-white'}`}>
            {fact.title}
         </h4>
      </div>
      
      <p className="relative z-10 text-xs text-slate-400 leading-relaxed font-medium">
        {fact.text}
      </p>
    </div>
  );
};

// --- SINGLE MUSIC PLAYER COMPONENT ---
const SingleAudioPlayer = ({ species, t }) => {
  const audioRef = useRef(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    setIsPlaying(false);
    setProgress(0);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
  }, [species]);

  const togglePlay = () => {
    if (!audioRef.current || !species.audioUrl) return;

    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      const playPromise = audioRef.current.play();
      if (playPromise !== undefined) {
        playPromise.then(() => setIsPlaying(true)).catch(error => {
          console.warn("Error playing audio:", error);
          setIsPlaying(false); 
        });
      } else {
        setIsPlaying(true);
      }
    }
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      const current = audioRef.current.currentTime;
      const duration = audioRef.current.duration;
      if (duration > 0 && !isNaN(duration)) setProgress((current / duration) * 100);
    }
  };

  const handleEnded = () => {
    setIsPlaying(false);
    setProgress(0);
  };

  return (
    <div className="space-y-8">
      {/* SECCIÓN DEL REPRODUCTOR */}
      <div className="flex flex-col md:flex-row items-center justify-between bg-slate-900/80 border border-slate-800 p-6 rounded-2xl shadow-xl gap-8">
        <div className="w-full md:w-1/2 flex justify-center">
           <ParticleVisualizer species={species} isPlaying={isPlaying} />
        </div>

        <div className="w-full md:w-1/2 flex flex-col gap-6">
          <div>
            <h2 className="text-4xl font-black text-white flex items-center gap-3">
               <span className="text-5xl filter drop-shadow-lg">{species.emoji}</span>
               {species.name}
            </h2>
            <p className="text-sm text-slate-400 italic mt-1">{species.scientific}</p>
          </div>

          {species.audioUrl ? (
            <div className="flex flex-col gap-6 w-full max-w-sm">
              <div className="flex items-center gap-6">
                <button onClick={togglePlay} className={`w-20 h-20 rounded-full flex items-center justify-center transition-all duration-300 shadow-xl border-4 ${isPlaying ? `bg-slate-900 border-transparent text-white` : `bg-gradient-to-r ${species.color} border-transparent text-white hover:scale-105`}`} style={isPlaying ? { borderColor: species.hex, boxShadow: `0 0 20px ${species.hex}60` } : {}}>
                  {isPlaying ? <Pause size={32} /> : <Play size={32} className="ml-2" />}
                </button>
                
                <div className="flex-1">
                  <div className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">
                    {isPlaying ? t.playing : t.readyToPlay}
                  </div>
                  <div className="flex items-end gap-1 h-8 w-full opacity-80 overflow-hidden">
                    <style>{`@keyframes mini-eq { 0%, 100% { height: 30%; } 50% { height: 100%; } } .is-playing .mini-bar { animation: mini-eq 0.5s infinite ease-in-out; }`}</style>
                    <div className={`flex items-end gap-[2px] h-full w-full ${isPlaying ? 'is-playing' : ''}`}>
                      {[...Array(24)].map((_, i) => (
                        <div key={i} className="flex-1 rounded-t-sm mini-bar bg-slate-700" style={isPlaying ? { backgroundColor: species.hex, animationDelay: `${i * 0.05}s`, animationDuration: `${0.4 + (i%3)*0.1}s` } : { height: '20%' }}></div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="w-full h-3 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                 <div className={`h-full bg-gradient-to-r ${species.color} transition-all duration-100 ease-linear`} style={{ width: `${progress}%` }}></div>
              </div>
              
              <audio ref={audioRef} src={species.audioUrl} onTimeUpdate={handleTimeUpdate} onEnded={handleEnded} className="hidden" />
            </div>
          ) : (
            <div className="w-full max-w-sm flex flex-col items-center justify-center gap-4 py-6 bg-slate-950/50 rounded-xl border border-dashed border-slate-700">
               <Link size={32} className="text-slate-600 mb-1" />
               <div className="text-xs font-bold text-slate-400 uppercase tracking-widest text-center px-4">
                 {t.missingUrl}
               </div>
            </div>
          )}
        </div>
      </div>

      {/* SECCIÓN DE CURIOSIDADES INTERACTIVAS */}
      <div className="pt-4 animate-in fade-in slide-in-from-bottom-4 duration-700">
        <div className="flex items-center gap-2 mb-4">
           <Sparkles size={18} className={`${isPlaying ? 'text-yellow-400 animate-pulse' : 'text-slate-500'}`} />
           <h3 className={`text-sm font-bold uppercase tracking-widest ${isPlaying ? 'text-slate-200' : 'text-slate-500'}`}>
              {t.decodedFiles} {isPlaying && <span className="text-xs text-yellow-400 ml-2 animate-pulse">{t.analysingLive}</span>}
           </h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
           {species.facts.map((fact, index) => (
             <FactCard 
                key={index} 
                fact={fact} 
                species={species} 
                isPlaying={isPlaying} 
                delay={index * 150} 
             />
           ))}
        </div>
      </div>

      {/* Explicación de la traducción musical con variables de idioma centralizadas */}
      <div className="bg-purple-900/20 border border-purple-500/30 p-6 rounded-2xl flex flex-col md:flex-row gap-6 items-center mt-8">
         <div className="bg-purple-500/10 p-4 rounded-full"><Music size={40} className="text-purple-400" /></div>
         <div className="flex-1">
           <h3 className="text-xl font-bold text-purple-300 mb-2">{t.symphonyTitle}</h3>
           <p className="text-sm text-purple-200/80 leading-relaxed">
             {t.symphonyDesc}
           </p>
           <div className="flex flex-wrap gap-4 mt-4 text-xs font-mono font-bold">
             <div className="bg-slate-900 border border-slate-700 px-3 py-2 rounded-lg flex items-center gap-2">
               <span className="text-blue-400 text-lg">A</span> ({t.baseA}) = <span className="text-white">{t.noteA}</span>
             </div>
             <div className="bg-slate-900 border border-slate-700 px-3 py-2 rounded-lg flex items-center gap-2">
               <span className="text-slate-500 text-lg">T</span> ({t.baseT}) = <span className="text-white">{t.noteT}</span>
             </div>
             <div className="bg-slate-900 border border-slate-700 px-3 py-2 rounded-lg flex items-center gap-2">
               <span className="text-amber-400 text-lg">C</span> ({t.baseC}) = <span className="text-white">{t.noteC}</span>
             </div>
             <div className="bg-slate-900 border border-slate-700 px-3 py-2 rounded-lg flex items-center gap-2">
               <span className="text-emerald-400 text-lg">G</span> ({t.baseG}) = <span className="text-white">{t.noteG}</span>
             </div>
           </div>
         </div>
      </div>
    </div>
  );
};

// --- PANTALLA DE INICIO "WOW" ---
const HomeIntro = ({ onEnter, t, speciesList, lang, setLang }) => {
  return (
    <div className="fixed inset-0 z-50 bg-[#02050a] overflow-y-auto font-sans selection:bg-cyan-500/30 custom-scrollbar">
      
      {/* Botón de idioma integrado en la pantalla de bienvenida */}
      <div className="absolute top-4 right-4 md:top-6 md:right-6 z-40">
        <button 
          onClick={() => setLang(lang === 'es' ? 'en' : 'es')} 
          className="flex items-center gap-2 px-3 py-2 rounded-xl border border-slate-700 bg-slate-900/80 backdrop-blur-md hover:bg-slate-800 text-xs font-bold text-slate-300 transition-colors shadow-sm"
          title={t.switchLangTitle}
        >
          <Globe size={16} className={lang === 'en' ? 'text-cyan-400' : 'text-purple-400'} />
          {lang === 'es' ? 'EN (Inglés)' : 'ES (Español)'}
        </button>
      </div>

      {/* Background Ambience */}
      <div className="fixed inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 pointer-events-none mix-blend-overlay"></div>
      <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-cyan-900/20 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="fixed inset-0 pointer-events-none bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[length:100%_4px,3px_100%] z-10 opacity-30"></div>

      <div className="relative z-20 flex flex-col items-center justify-center min-h-screen py-12">
        {/* BLOQUE SUPERIOR: Órbita Holográfica */}
        <div className="relative flex items-center justify-center w-full h-[350px] md:h-[550px] shrink-0 mb-8 md:mb-12">
          
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[250px] h-[80px] md:w-[400px] md:h-[120px] bg-cyan-600/10 rounded-full blur-[20px] border border-cyan-500/20" style={{ transform: 'translate(-50%, -50%) rotateX(70deg)' }}></div>

          <div className="absolute top-1/2 left-1/2 w-[280px] md:w-[500px] h-[280px] md:h-[500px] -translate-x-1/2 -translate-y-1/2 pointer-events-none perspective-1000">
             <div className="w-full h-full animate-orbit relative">
                {speciesList.map((species, i) => {
                   const angle = (i / speciesList.length) * 360;
                   const radius = typeof window !== 'undefined' && window.innerWidth < 768 ? 130 : 240; 
                   const x = Math.cos(angle * Math.PI / 180) * radius;
                   const y = Math.sin(angle * Math.PI / 180) * radius;

                   return (
                     <div key={species.id} className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" style={{ transform: `translate(calc(-50% + ${x}px), calc(-50% + ${y}px))` }}>
                        <div className="animate-reverse-orbit flex flex-col items-center">
                           <div className={`w-12 h-20 md:h-28 bg-gradient-to-t ${species.color} opacity-30 blur-sm absolute bottom-0 clip-path-beam`}></div>
                           
                           <div className={`relative flex items-center justify-center w-16 h-16 md:w-20 md:h-20 rounded-full border border-slate-700/50 bg-slate-900/80 backdrop-blur-md animate-float`} style={{ animationDelay: `${i * 0.4}s`, boxShadow: `0 0 20px ${species.hex}60` }}>
                              <div className="absolute inset-0 rounded-full border border-white/20 opacity-30 animate-spin-slow"></div>
                              <div className="text-3xl md:text-4xl drop-shadow-[0_0_10px_rgba(255,255,255,0.3)]">
                                 {species.emoji}
                              </div>
                           </div>
                           
                           <div className="mt-3 md:mt-4 text-[9px] md:text-xs font-bold tracking-widest text-slate-200 uppercase bg-slate-950/90 px-3 py-1 rounded-full border border-slate-700/50 backdrop-blur-md shadow-[0_0_15px_rgba(0,0,0,0.5)]">
                             {species.name}
                           </div>
                        </div>
                     </div>
                   )
                })}
             </div>
          </div>

          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-0 mt-4">
            <BigDNAHelix />
          </div>
        </div>

        {/* BLOQUE INFERIOR: Títulos y Botón */}
        <div className="relative z-30 flex flex-col items-center text-center px-6 shrink-0">
          <h1 className="text-5xl md:text-7xl lg:text-8xl font-black text-transparent bg-clip-text bg-gradient-to-br from-cyan-300 via-blue-500 to-purple-600 tracking-tighter drop-shadow-2xl filter brightness-110">
            NEOGENO LAB
          </h1>
          
          <div className="mt-3 flex items-center justify-center gap-3 md:gap-4 text-cyan-400">
             <div className="h-[1px] w-8 md:w-16 bg-cyan-400/50"></div>
             <p className="text-xs md:text-lg font-medium tracking-[0.4em] uppercase">
               {t.heroSubtitle}
             </p>
             <div className="h-[1px] w-8 md:w-16 bg-cyan-400/50"></div>
          </div>

          <p className="mt-6 text-xs md:text-sm text-slate-400 max-w-xl mx-auto leading-relaxed">
            {t.heroDesc}
          </p>

          <button onClick={onEnter} className="mt-8 group relative px-8 py-4 bg-slate-900/80 overflow-hidden rounded-full font-bold tracking-[0.2em] text-cyan-400 border border-cyan-500/50 hover:text-white transition-colors duration-300 shadow-[0_0_30px_rgba(6,182,212,0.2)] hover:shadow-[0_0_50px_rgba(6,182,212,0.5)] backdrop-blur-md">
             <div className="absolute inset-0 w-0 bg-gradient-to-r from-cyan-600 to-blue-600 transition-all duration-[400ms] ease-out group-hover:w-full -z-10"></div>
             <span className="flex items-center gap-2">
               {t.initSequence} <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" />
             </span>
          </button>
        </div>
      </div>
      
      <style>{`
        .animate-orbit { animation: orbit 45s linear infinite; }
        .animate-reverse-orbit { animation: reverse-orbit 45s linear infinite; }
        .animate-spin-slow { animation: spin 8s linear infinite; }
        @keyframes orbit { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @keyframes reverse-orbit { from { transform: rotate(360deg); } to { transform: rotate(0deg); } }
        .clip-path-beam { clip-path: polygon(20% 0%, 80% 0%, 100% 100%, 0% 100%); }
        .animate-float { animation: float 4s ease-in-out infinite; }
        @keyframes float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-15px); } }
      `}</style>
    </div>
  )
}

// --- MAIN APP COMPONENT ---
export default function App() {
  const [lang, setLang] = useState('es'); 
  const t = TRANSLATIONS[lang];
  
  const currentData = useMemo(() => getSpeciesData(lang), [lang]);

  const [activeTab, setActiveTab] = useState('home'); 
  
  const [speciesA, setSpeciesA] = useState('human');
  const [speciesB, setSpeciesB] = useState('cat');
  const [isScanning, setIsScanning] = useState(false);
  const [showResults, setShowResults] = useState(true);
  const [musicSpeciesId, setMusicSpeciesId] = useState('human');

  const dataA = currentData[speciesA];
  const dataB = currentData[speciesB];
  const activeMusicSpecies = currentData[musicSpeciesId];

  const handleScan = () => {
    setIsScanning(true);
    setShowResults(false);
    setTimeout(() => { setIsScanning(false); setShowResults(true); }, 1500);
  };

  const stats = useMemo(() => {
    let matches = 0;
    const length = Math.min(dataA.sequence.length, dataB.sequence.length);
    for (let i = 0; i < length; i++) {
      if (dataA.sequence[i] === dataB.sequence[i]) matches++;
    }
    const similarity = ((matches / length) * 100).toFixed(1);
    return { matches, mismatches: length - matches, similarity, length };
  }, [dataA, dataB]);

  if (activeTab === 'home') {
    return <HomeIntro onEnter={() => setActiveTab('compare')} t={t} speciesList={Object.values(currentData)} lang={lang} setLang={setLang} />;
  }

  return (
    <div className="min-h-screen bg-[#0a0f1c] text-slate-200 font-sans selection:bg-cyan-500/30 overflow-x-hidden pb-20 animate-in fade-in duration-1000">
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl"></div>
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20"></div>
      </div>

      <nav className="relative z-10 border-b border-slate-800 bg-slate-950/50 backdrop-blur-md sticky top-0">
        <div className="max-w-6xl mx-auto px-4 py-3 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => setActiveTab('home')}>
            <DNAHelix />
            <div>
              <h1 className="text-2xl font-black bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-blue-600 tracking-tighter hover:brightness-125 transition-all">
                NEO<span className="text-white">GENO</span> LAB
              </h1>
              <p className="text-[10px] uppercase tracking-[0.2em] text-slate-500 font-bold">{t.appVersion}</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4 overflow-x-auto custom-scrollbar pb-1 md:pb-0">
            {/* TABS */}
            <div className="flex bg-slate-900 border border-slate-800 p-1 rounded-xl">
              <button onClick={() => setActiveTab('compare')} className={`flex whitespace-nowrap items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'compare' ? 'bg-slate-800 text-cyan-400 shadow-md' : 'text-slate-500 hover:text-slate-300'}`}>
                <Dna size={16} /> {t.tabCompare}
              </button>
              <button onClick={() => setActiveTab('music')} className={`flex whitespace-nowrap items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'music' ? 'bg-slate-800 text-purple-400 shadow-md' : 'text-slate-500 hover:text-slate-300'}`}>
                <Music size={16} /> {t.tabMusic}
              </button>
            </div>
            
            {/* LANGUAGE TOGGLE */}
            <button 
              onClick={() => setLang(lang === 'es' ? 'en' : 'es')} 
              className="flex items-center gap-2 px-3 py-2 rounded-xl border border-slate-700 bg-slate-900 hover:bg-slate-800 text-xs font-bold text-slate-300 transition-colors shadow-sm"
              title={t.switchLangTitle}
            >
              <Globe size={16} className={lang === 'en' ? 'text-cyan-400' : 'text-purple-400'} />
              {lang === 'es' ? 'EN' : 'ES'}
            </button>
          </div>
        </div>
      </nav>

      <main className="relative z-10 max-w-6xl mx-auto px-4 py-8 space-y-12">
        {activeTab === 'compare' && (
          <div className="animate-in fade-in slide-in-from-bottom-5 duration-500 space-y-12">
            <section>
              <div className="flex justify-between items-end mb-6">
                <h2 className="text-xl font-bold text-white flex items-center gap-2 uppercase">
                  <RefreshCw className="text-cyan-500" /> {t.selectSubjects}
                </h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-[1fr,auto,1fr] gap-8 items-center">
                <div className="space-y-4">
                  <SpeciesCard3D species={dataA} isSelected={true} label={t.subjectBase} onClick={() => {}} />
                  <div className="flex gap-2 overflow-x-auto pb-2 custom-scrollbar">
                    {Object.values(currentData).map(s => (
                      <button key={`A-${s.id}`} onClick={() => { setSpeciesA(s.id); setShowResults(false); }} className={`flex-shrink-0 w-10 h-10 rounded-lg flex items-center justify-center text-xl border transition-all ${speciesA === s.id ? 'bg-blue-600 border-blue-400 text-white shadow-lg scale-110' : 'bg-slate-800 border-slate-700 text-slate-500 hover:bg-slate-700'}`}>
                        {s.emoji}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col items-center justify-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center font-black italic text-slate-600">VS</div>
                  <button onClick={handleScan} disabled={isScanning} className={`px-8 py-3 rounded-full font-bold tracking-widest transition-all duration-300 transform ${isScanning ? 'bg-slate-800 text-slate-500 cursor-wait' : 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white hover:scale-105 hover:shadow-[0_0_20px_rgba(6,182,212,0.6)] active:scale-95'}`}>
                    {isScanning ? t.analysing : t.scan}
                  </button>
                </div>

                <div className="space-y-4">
                  <SpeciesCard3D species={dataB} isSelected={true} label={t.subjectTarget} onClick={() => {}} />
                  <div className="flex gap-2 overflow-x-auto pb-2 custom-scrollbar justify-end">
                    {Object.values(currentData).map(s => (
                      <button key={`B-${s.id}`} onClick={() => { setSpeciesB(s.id); setShowResults(false); }} className={`flex-shrink-0 w-10 h-10 rounded-lg flex items-center justify-center text-xl border transition-all ${speciesB === s.id ? 'bg-amber-600 border-amber-400 text-white shadow-lg scale-110' : 'bg-slate-800 border-slate-700 text-slate-500 hover:bg-slate-700'}`}>
                        {s.emoji}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            <section className={`transition-all duration-700 ${showResults ? 'opacity-100 translate-y-0' : 'opacity-50 translate-y-10 grayscale blur-sm pointer-events-none'}`}>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-slate-300 flex items-center gap-2">
                      <Activity size={18} className="text-cyan-400" /> {t.dnaSequenceTitle}
                    </h3>
                    <div className="flex gap-4 text-[10px] uppercase font-bold tracking-wider">
                        <span className="flex items-center gap-1 text-slate-500"><span className="w-2 h-2 rounded-full bg-slate-700 inline-block"></span> {t.match}</span>
                        <span className="flex items-center gap-1 text-red-400"><span className="w-2 h-2 rounded-full bg-red-500 animate-pulse inline-block"></span> {t.mutation}</span>
                    </div>
                  </div>
                  <SequenceViewer3D seq1={dataA.sequence} seq2={dataB.sequence} scanning={isScanning} t={t} />
                  <div className="p-4 rounded-xl bg-blue-900/20 border border-blue-500/30 flex items-start gap-3">
                      <Info size={20} className="text-blue-400 mt-1 flex-shrink-0" />
                      <div>
                        <h4 className="font-bold text-blue-200 text-sm">{t.didYouKnow}</h4>
                        <p className="text-sm text-blue-300/80 leading-relaxed mt-1">
                          {t.didYouKnowText}
                        </p>
                      </div>
                  </div>
                </div>

                <div className="bg-slate-900/50 rounded-2xl p-6 border border-slate-800">
                  <h3 className="font-bold text-slate-300 mb-6 flex items-center gap-2">
                    <Search size={18} className="text-cyan-400" /> {t.dataAnalysis}
                  </h3>
                  <div className="grid grid-cols-2 lg:grid-cols-1 gap-6">
                    <div className="flex items-center justify-between lg:justify-start lg:gap-8">
                      <StatOrb label={t.similarity} value={`${stats.similarity}%`} color="from-emerald-400 to-green-600" delay={100} />
                    </div>
                    <div className="space-y-4">
                        <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 flex justify-between items-center">
                          <span className="text-xs font-bold text-slate-400 uppercase">{t.matches}</span>
                          <span className="text-xl font-mono text-cyan-400">{stats.matches} bp</span>
                        </div>
                        <div className="bg-slate-950 p-4 rounded-xl border border-red-900/30 flex justify-between items-center group">
                          <span className="text-xs font-bold text-slate-400 uppercase group-hover:text-red-400 transition-colors">{t.differences}</span>
                          <span className="text-xl font-mono text-red-500">{stats.mismatches} bp</span>
                        </div>
                    </div>
                  </div>
                  <div className="mt-8 pt-6 border-t border-slate-800">
                    <h4 className="text-xs font-bold text-slate-500 uppercase mb-4 flex items-center gap-2">
                      <GitCompare size={14} /> {t.traitCompare}
                    </h4>
                    <div className="space-y-3">
                      <div className="bg-slate-800/30 p-3 rounded-lg border border-slate-700/50">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-base">{dataA.emoji}</span>
                          <span className="font-bold text-xs text-blue-400">{dataA.name} ({t.base})</span>
                        </div>
                        <div className="grid grid-cols-2 gap-2 text-xs">
                          <div className="bg-slate-900/50 p-1.5 rounded text-center"><span className="block text-slate-500 text-[9px] uppercase">{t.lifespanLabel}</span><span className="font-bold text-slate-300">{dataA.stats.lifespan}</span></div>
                          <div className="bg-slate-900/50 p-1.5 rounded text-center"><span className="block text-slate-500 text-[9px] uppercase">{t.heightLabel}</span><span className="font-bold text-slate-300">{dataA.stats.height}</span></div>
                        </div>
                      </div>
                      <div className="bg-slate-800/30 p-3 rounded-lg border border-slate-700/50">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-base">{dataB.emoji}</span>
                          <span className="font-bold text-xs text-amber-400">{dataB.name} ({t.comp})</span>
                        </div>
                        <div className="grid grid-cols-2 gap-2 text-xs">
                          <div className="bg-slate-900/50 p-1.5 rounded text-center"><span className="block text-slate-500 text-[9px] uppercase">{t.lifespanLabel}</span><span className="font-bold text-slate-300">{dataB.stats.lifespan}</span></div>
                          <div className="bg-slate-900/50 p-1.5 rounded text-center"><span className="block text-slate-500 text-[9px] uppercase">{t.heightLabel}</span><span className="font-bold text-slate-300">{dataB.stats.height}</span></div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          </div>
        )}

        {activeTab === 'music' && (
          <section className="animate-in fade-in slide-in-from-bottom-5 duration-500 space-y-8">
            <div className="bg-slate-900/50 border border-slate-800 p-4 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-4">
               <h2 className="text-sm font-bold text-purple-400 uppercase tracking-widest flex items-center gap-2">
                 <Headphones size={18} /> {t.selectComposition}
               </h2>
               <div className="flex gap-3 overflow-x-auto pb-2 md:pb-0 w-full md:w-auto custom-scrollbar">
                 {Object.values(currentData).map(s => (
                   <button key={`M-${s.id}`} onClick={() => setMusicSpeciesId(s.id)} className={`flex items-center gap-2 px-4 py-2 rounded-xl border transition-all whitespace-nowrap ${musicSpeciesId === s.id ? `bg-gradient-to-r ${s.color} border-transparent text-white shadow-lg scale-105` : 'bg-slate-800 border-slate-700 text-slate-400 hover:bg-slate-700'}`}>
                     <span className="text-lg">{s.emoji}</span>
                     <span className="font-bold text-sm hidden sm:block">{s.name}</span>
                   </button>
                 ))}
               </div>
            </div>

            <SingleAudioPlayer species={activeMusicSpecies} t={t} />

            <div className="bg-purple-900/20 border border-purple-500/30 p-6 rounded-2xl flex flex-col md:flex-row gap-6 items-center mt-8">
               <div className="bg-purple-500/10 p-4 rounded-full"><Music size={40} className="text-purple-400" /></div>
               <div className="flex-1">
                 <h3 className="text-xl font-bold text-purple-300 mb-2">{t.symphonyTitle}</h3>
                 <p className="text-sm text-purple-200/80 leading-relaxed">
                   {t.symphonyDesc}
                 </p>
                 <div className="flex flex-wrap gap-4 mt-4 text-xs font-mono font-bold">
                   <div className="bg-slate-900 border border-slate-700 px-3 py-2 rounded-lg flex items-center gap-2">
                     <span className="text-blue-400 text-lg">A</span> ({t.baseA}) = <span className="text-white">{t.noteA}</span>
                   </div>
                   <div className="bg-slate-900 border border-slate-700 px-3 py-2 rounded-lg flex items-center gap-2">
                     <span className="text-slate-500 text-lg">T</span> ({t.baseT}) = <span className="text-white">{t.noteT}</span>
                   </div>
                   <div className="bg-slate-900 border border-slate-700 px-3 py-2 rounded-lg flex items-center gap-2">
                     <span className="text-amber-400 text-lg">C</span> ({t.baseC}) = <span className="text-white">{t.noteC}</span>
                   </div>
                   <div className="bg-slate-900 border border-slate-700 px-3 py-2 rounded-lg flex items-center gap-2">
                     <span className="text-emerald-400 text-lg">G</span> ({t.baseG}) = <span className="text-white">{t.noteG}</span>
                   </div>
                 </div>
               </div>
            </div>
          </section>
        )}
      </main>

      {/* --- FOOTER PRINCIPAL (Interior de la App) --- */}
      <footer className="relative z-10 border-t border-slate-800/50 bg-slate-950/50 backdrop-blur-md py-6 mt-12">
        <div className="max-w-6xl mx-auto px-4 text-center">
          <p className="text-[10px] md:text-xs text-slate-500 font-bold tracking-[0.2em] uppercase">
            {t.credits} <span className="text-cyan-400">Emma Fernández Valente</span> • 4º ESO
          </p>
        </div>
      </footer>

    </div>
  );
}