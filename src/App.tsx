import { useState, useEffect, useCallback } from 'react';
import { 
  Music, ChevronRight, ChevronLeft, Hand, Star, 
  Volume2, Settings, Eye, Type, CheckCircle2, 
  Heart, Zap, Trophy, ArrowDown, ArrowUp,
  Circle, Play, RotateCcw, Sparkles
} from 'lucide-react';

// ─── Types ───────────────────────────────────────────────────────
type Section = 'welcome' | 'hold' | 'tuning' | 'first-chord' | 'strumming' | 'second-chord' | 'switching' | 'first-song' | 'practice' | 'done';

interface AccessibilitySettings {
  highContrast: boolean;
  textScale: 'text-scale-1' | 'text-scale-1-25' | 'text-scale-1-5';
  reducedMotion: boolean;
}

// ─── Chord Diagram Component ────────────────────────────────────
function ChordDiagram({ 
  name, 
  fingers, 
  strings,
  isOpen = false,
  color = 'var(--primary)'
}: { 
  name: string; 
  fingers: { string: number; fret: number; finger: number }[];
  strings?: { muted: boolean; open: boolean }[];
  isOpen?: boolean;
  color?: string;
}) {
  const stringNames = ['G', 'C', 'E', 'A'];
  const fretCount = 4;
  const width = 160;
  const height = 200;
  const padding = 30;
  const stringSpacing = (width - padding * 2) / 3;
  const fretSpacing = (height - padding * 2 - 30) / fretCount;

  const fingerColors = ['var(--finger-1)', 'var(--finger-2)', 'var(--finger-3)', 'var(--finger-4)'];

  return (
    <div className="flex flex-col items-center" role="img" aria-label={`${name} chord diagram`}>
      <div className="text-xl font-bold mb-2" style={{ color }}>{name}</div>
      <svg width={width} height={height} className="block">
        {/* Nut (top bar) */}
        <rect x={padding - 2} y={padding - 2} width={stringSpacing * 3 + 4} height={4} fill="var(--text)" rx={2} />
        
        {/* Fret lines */}
        {Array.from({ length: fretCount + 1 }).map((_, i) => (
          <line
            key={`fret-${i}`}
            x1={padding}
            y1={padding + i * fretSpacing}
            x2={padding + stringSpacing * 3}
            y2={padding + i * fretSpacing}
            className="chord-fret"
          />
        ))}
        
        {/* String lines */}
        {Array.from({ length: 4 }).map((_, i) => (
          <line
            key={`string-${i}`}
            x1={padding + i * stringSpacing}
            y1={padding}
            x2={padding + i * stringSpacing}
            y2={padding + fretSpacing * fretCount}
            className="chord-string"
          />
        ))}

        {/* String labels */}
        {stringNames.map((name, i) => (
          <text
            key={`label-${i}`}
            x={padding + i * stringSpacing}
            y={height - 5}
            textAnchor="middle"
            className="text-xs font-bold"
            fill="var(--text)"
          >
            {name}
          </text>
        ))}

        {/* Finger positions */}
        {fingers.map((f, i) => (
          <g key={`finger-${i}`}>
            <circle
              cx={padding + (f.string - 1) * stringSpacing}
              cy={padding + (f.fret - 0.5) * fretSpacing}
              r={12}
              fill={fingerColors[f.finger - 1]}
              stroke="white"
              strokeWidth={2}
            />
            <text
              x={padding + (f.string - 1) * stringSpacing}
              y={padding + (f.fret - 0.5) * fretSpacing + 5}
              textAnchor="middle"
              fill="white"
              className="text-sm font-bold"
            >
              {f.finger}
            </text>
          </g>
        ))}

        {/* Open string indicators */}
        {isOpen && strings?.map((s, i) => s.open && (
          <circle
            key={`open-${i}`}
            cx={padding + i * stringSpacing}
            cy={padding - 12}
            r={6}
            fill="none"
            stroke="var(--success)"
            strokeWidth={2}
          />
        ))}
      </svg>
    </div>
  );
}

// ─── Hand Diagram Component ─────────────────────────────────────
function HandDiagram({ side, highlighted }: { side: 'left' | 'right'; highlighted?: number[] }) {
  const fingerLabels = ['Thumb', 'Index (1)', 'Middle (2)', 'Ring (3)', 'Pinky (4)'];
  const fingerColors = ['var(--finger-1)', 'var(--finger-2)', 'var(--finger-3)', 'var(--finger-4)', 'var(--accent)'];
  
  return (
    <div className="flex flex-col items-center gap-3">
      <div className="text-6xl" role="img" aria-label={`${side} hand illustration`}>
        {side === 'left' ? '🤚' : '✋'}
      </div>
      <div className="text-sm font-semibold">{side === 'left' ? 'Left Hand' : 'Right Hand'} (Fretting)</div>
      <div className="flex flex-wrap gap-2 justify-center">
        {fingerLabels.map((label, i) => (
          <div
            key={i}
            className={`px-3 py-1.5 rounded-full text-sm font-bold text-white transition-all ${
              highlighted?.includes(i) ? 'scale-110 shadow-lg' : 'opacity-70'
            }`}
            style={{ backgroundColor: fingerColors[i] }}
          >
            {label}
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Strumming Pattern Visualizer ───────────────────────────────
function StrumPattern({ pattern, isPlaying, onPlay }: { 
  pattern: ('down' | 'up' | 'rest')[]; 
  isPlaying: boolean;
  onPlay: () => void;
}) {
  const [currentBeat, setCurrentBeat] = useState(-1);

  useEffect(() => {
    if (!isPlaying) {
      setCurrentBeat(-1);
      return;
    }
    let beat = 0;
    const interval = setInterval(() => {
      setCurrentBeat(beat % pattern.length);
      beat++;
      if (beat >= pattern.length * 3) {
        clearInterval(interval);
        setCurrentBeat(-1);
      }
    }, 600);
    return () => clearInterval(interval);
  }, [isPlaying, pattern.length]);

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex gap-2 items-end">
        {pattern.map((dir, i) => (
          <div
            key={i}
            className={`flex flex-col items-center p-3 rounded-xl border-3 transition-all duration-200 ${
              currentBeat === i ? 'scale-110 shadow-xl border-2' : 'border border-gray-200'
            }`}
            style={{
              backgroundColor: currentBeat === i ? (dir === 'down' ? '#dbeafe' : dir === 'up' ? '#fef3c7' : '#f3f4f6') : 'var(--card-bg)',
              borderColor: currentBeat === i ? (dir === 'down' ? 'var(--finger-2)' : dir === 'up' ? 'var(--finger-4)' : '#9ca3af') : undefined,
            }}
          >
            {dir === 'down' && <ArrowDown className="w-8 h-8 text-blue-500" />}
            {dir === 'up' && <ArrowUp className="w-8 h-8 text-amber-500" />}
            {dir === 'rest' && <Circle className="w-8 h-8 text-gray-400" />}
            <span className="text-xs font-bold mt-1">
              {dir === 'down' ? 'Down' : dir === 'up' ? 'Up' : 'Rest'}
            </span>
          </div>
        ))}
      </div>
      <button
        onClick={onPlay}
        className="touch-target flex items-center gap-2 px-6 py-3 rounded-full font-bold text-white shadow-lg hover:shadow-xl transition-all"
        style={{ backgroundColor: 'var(--primary)' }}
        aria-label={isPlaying ? 'Stop pattern' : 'Play strumming pattern'}
      >
        {isPlaying ? <RotateCcw className="w-5 h-5" /> : <Play className="w-5 h-5" />}
        {isPlaying ? 'Restart' : 'Watch Pattern'}
      </button>
    </div>
  );
}

// ─── Progress Tracker ───────────────────────────────────────────
function ProgressTracker({ currentSection, sections }: { currentSection: Section; sections: Section[] }) {
  const currentIndex = sections.indexOf(currentSection);
  const progress = ((currentIndex) / (sections.length - 1)) * 100;

  return (
    <div className="w-full" role="progressbar" aria-valuenow={Math.round(progress)} aria-valuemin={0} aria-valuemax={100} aria-label="Tutorial progress">
      <div className="flex justify-between text-sm font-semibold mb-2">
        <span>Your Progress</span>
        <span>{Math.round(progress)}%</span>
      </div>
      <div className="h-4 rounded-full bg-gray-200 overflow-hidden">
        <div
          className="h-full rounded-full progress-fill"
          style={{ width: `${progress}%`, backgroundColor: 'var(--success)' }}
        />
      </div>
    </div>
  );
}

// ─── Accessibility Toolbar ──────────────────────────────────────
function AccessibilityToolbar({ settings, onToggle }: { 
  settings: AccessibilitySettings; 
  onToggle: (key: keyof AccessibilitySettings) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2 items-center p-3 rounded-xl" style={{ backgroundColor: 'var(--card-bg)', border: '2px solid #e5e7eb' }} role="toolbar" aria-label="Accessibility settings">
      <Settings className="w-5 h-5 mr-1" aria-hidden="true" />
      <span className="font-bold text-sm mr-2">Settings:</span>
      
      <button
        onClick={() => onToggle('highContrast')}
        className={`touch-target flex items-center gap-2 px-4 py-2 rounded-lg font-semibold text-sm transition-all ${
          settings.highContrast ? 'text-white' : ''
        }`}
        style={{ 
          backgroundColor: settings.highContrast ? 'var(--primary)' : '#f3f4f6',
          color: settings.highContrast ? 'white' : 'var(--text)',
        }}
        aria-pressed={settings.highContrast}
      >
        <Eye className="w-4 h-4" />
        High Contrast
      </button>
      
      <button
        onClick={() => {
          const scales: AccessibilitySettings['textScale'][] = ['text-scale-1', 'text-scale-1-25', 'text-scale-1-5'];
          const currentIdx = scales.indexOf(settings.textScale);
          const nextScale = scales[(currentIdx + 1) % scales.length];
          onToggle('textScale');
          document.documentElement.className = document.documentElement.className.replace(/text-scale-\S+/, nextScale);
        }}
        className="touch-target flex items-center gap-2 px-4 py-2 rounded-lg font-semibold text-sm"
        style={{ backgroundColor: '#f3f4f6', color: 'var(--text)' }}
        aria-label={`Text size: ${settings.textScale === 'text-scale-1' ? 'Normal' : settings.textScale === 'text-scale-1-25' ? 'Large' : 'Extra Large'}`}
      >
        <Type className="w-4 h-4" />
        Text: {settings.textScale === 'text-scale-1' ? 'Normal' : settings.textScale === 'text-scale-1-25' ? 'Large' : 'XL'}
      </button>
    </div>
  );
}

// ─── Tip Box Component ──────────────────────────────────────────
function TipBox({ children, type = 'tip' }: { children: React.ReactNode; type?: 'tip' | 'warning' | 'success' }) {
  const colors = {
    tip: { bg: '#eff6ff', border: '#3b82f6', icon: '💡' },
    warning: { bg: '#fef3c7', border: '#f59e0b', icon: '⚠️' },
    success: { bg: '#ecfdf5', border: '#10b981', icon: '✅' },
  };
  const c = colors[type];
  
  return (
    <div 
      className="p-4 rounded-xl border-l-4 my-4"
      style={{ backgroundColor: c.bg, borderLeftColor: c.border }}
      role="note"
    >
      <div className="flex items-start gap-3">
        <span className="text-2xl" aria-hidden="true">{c.icon}</span>
        <div className="font-medium">{children}</div>
      </div>
    </div>
  );
}

// ─── Step Card Component ────────────────────────────────────────
function StepCard({ number, title, children, active = false }: { 
  number: number; 
  title: string; 
  children: React.ReactNode;
  active?: boolean;
}) {
  return (
    <div 
      className={`p-5 rounded-2xl border-2 transition-all ${active ? 'shadow-lg scale-[1.02]' : ''}`}
      style={{ 
        backgroundColor: 'var(--card-bg)', 
        borderColor: active ? 'var(--primary)' : '#e5e7eb' 
      }}
    >
      <div className="flex items-center gap-3 mb-3">
        <div 
          className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-lg"
          style={{ backgroundColor: 'var(--primary)' }}
          aria-hidden="true"
        >
          {number}
        </div>
        <h3 className="text-xl font-bold">{title}</h3>
      </div>
      <div className="ml-13 pl-0">{children}</div>
    </div>
  );
}

// ─── Main App ───────────────────────────────────────────────────
export default function App() {
  const [currentSection, setCurrentSection] = useState<Section>('welcome');
  const [settings, setSettings] = useState<AccessibilitySettings>({
    highContrast: false,
    textScale: 'text-scale-1',
    reducedMotion: false,
  });
  const [isPlaying, setIsPlaying] = useState(false);
  const [completedSteps, setCompletedSteps] = useState<Set<string>>(new Set());

  const sections: Section[] = ['welcome', 'hold', 'tuning', 'first-chord', 'strumming', 'second-chord', 'switching', 'first-song', 'practice', 'done'];
  
  const currentIndex = sections.indexOf(currentSection);

  const goNext = useCallback(() => {
    if (currentIndex < sections.length - 1) {
      setCurrentSection(sections[currentIndex + 1]);
      setCompletedSteps(prev => new Set([...prev, currentSection]));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [currentIndex, sections, currentSection]);

  const goPrev = useCallback(() => {
    if (currentIndex > 0) {
      setCurrentSection(sections[currentIndex - 1]);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [currentIndex, sections]);

  const toggleSetting = useCallback((key: keyof AccessibilitySettings) => {
    setSettings(prev => {
      const next = { ...prev };
      if (key === 'highContrast') {
        next.highContrast = !prev.highContrast;
        document.documentElement.classList.toggle('high-contrast', next.highContrast);
      } else if (key === 'textScale') {
        const scales: AccessibilitySettings['textScale'][] = ['text-scale-1', 'text-scale-1-25', 'text-scale-1-5'];
        const idx = scales.indexOf(prev.textScale);
        next.textScale = scales[(idx + 1) % scales.length];
        document.documentElement.className = document.documentElement.className.replace(/text-scale-\S+/g, '');
        document.documentElement.classList.add(next.textScale);
      } else if (key === 'reducedMotion') {
        next.reducedMotion = !prev.reducedMotion;
      }
      return next;
    });
  }, []);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault();
        goNext();
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        goPrev();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [goNext, goPrev]);

  return (
    <div className="min-h-screen" style={{ backgroundColor: 'var(--bg)', color: 'var(--text)' }}>
      {/* Skip to content */}
      <a href="#main-content" className="skip-link">Skip to main content</a>

      {/* Header */}
      <header className="sticky top-0 z-50 shadow-md" style={{ backgroundColor: 'var(--card-bg)' }}>
        <div className="max-w-4xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-3">
              <span className="text-3xl" aria-hidden="true">🎵</span>
              <div>
                <h1 className="text-xl font-bold" style={{ color: 'var(--primary)' }}>Uke Starter</h1>
                <p className="text-xs opacity-70">Your friendly ukulele guide</p>
              </div>
            </div>
            <AccessibilityToolbar settings={settings} onToggle={toggleSetting} />
          </div>
          <div className="mt-3">
            <ProgressTracker currentSection={currentSection} sections={sections} />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main id="main-content" className="max-w-4xl mx-auto px-4 py-8">
        
        {/* ─── WELCOME ───────────────────────────────────────── */}
        {currentSection === 'welcome' && (
          <section aria-labelledby="welcome-heading" className="space-y-8">
            <div className="text-center space-y-4 py-8">
              <div className="text-7xl mb-4" aria-hidden="true">🎸</div>
              <h2 id="welcome-heading" className="text-4xl font-bold" style={{ color: 'var(--primary)' }}>
                Welcome to Your Ukulele Journey!
              </h2>
              <p className="text-xl max-w-2xl mx-auto leading-relaxed">
                Hey there! 🌟 You're about to learn how to play the ukulele — one of the most fun and friendly instruments ever. 
                We'll go <strong>super slow</strong>, take breaks whenever you need, and celebrate every tiny win!
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="p-6 rounded-2xl space-y-3" style={{ backgroundColor: 'var(--card-bg)', border: '2px solid #e5e7eb' }}>
                <h3 className="text-xl font-bold flex items-center gap-2">
                  <Heart className="w-6 h-6 text-red-500" /> Why Ukulele is Great
                </h3>
                <ul className="space-y-2 text-lg">
                  <li className="flex items-start gap-2"><span aria-hidden="true">✨</span> Only 4 strings (guitar has 6!)</li>
                  <li className="flex items-start gap-2"><span aria-hidden="true">✨</span> Soft nylon strings — easy on your fingers</li>
                  <li className="flex items-start gap-2"><span aria-hidden="true">✨</span> Small and lightweight — easy to hold</li>
                  <li className="flex items-start gap-2"><span aria-hidden="true">✨</span> You can play songs after just 1 chord!</li>
                </ul>
              </div>

              <div className="p-6 rounded-2xl space-y-3" style={{ backgroundColor: 'var(--card-bg)', border: '2px solid #e5e7eb' }}>
                <h3 className="text-xl font-bold flex items-center gap-2">
                  <Zap className="w-6 h-6 text-amber-500" /> How This Tutorial Works
                </h3>
                <ul className="space-y-2 text-lg">
                  <li className="flex items-start gap-2"><span aria-hidden="true">📖</span> Small steps — one thing at a time</li>
                  <li className="flex items-start gap-2"><span aria-hidden="true">🎨</span> Color-coded everything</li>
                  <li className="flex items-start gap-2"><span aria-hidden="true">⏸️</span> Go at YOUR pace — no rush</li>
                  <li className="flex items-start gap-2"><span aria-hidden="true">🏆</span> Celebrate every step forward</li>
                </ul>
              </div>
            </div>

            <TipBox type="tip">
              <strong>Remember:</strong> There's no "wrong" speed. If something feels hard, that's totally normal! 
              Even professional musicians had to start somewhere. Take breaks whenever you need to. 💪
            </TipBox>

            <div className="text-center">
              <p className="text-lg mb-4 font-medium">Ready when you are! Use the button below or arrow keys to navigate.</p>
            </div>
          </section>
        )}

        {/* ─── HOLDING THE UKULELE ───────────────────────────── */}
        {currentSection === 'hold' && (
          <section aria-labelledby="hold-heading" className="space-y-8">
            <h2 id="hold-heading" className="text-3xl font-bold flex items-center gap-3">
              <Hand className="w-8 h-8" style={{ color: 'var(--primary)' }} />
              Holding Your Ukulele
            </h2>
            
            <p className="text-xl leading-relaxed">
              Before we make any sounds, let's get comfy holding your uke! There's no perfect way — just find what feels good for YOUR body.
            </p>

            <div className="space-y-6">
              <StepCard number={1} title="Sit Down Comfortably" active>
                <p className="text-lg">
                  Sit in a chair where your feet can rest flat on the floor. Sit up tall but relaxed — like you're about to watch your favorite show! 📺
                </p>
              </StepCard>

              <StepCard number={2} title="Rest the Uke on Your Lap">
                <p className="text-lg">
                  Place the body of the ukulele on your lap (the big curved part). The neck should point slightly upward.
                </p>
                <div className="text-4xl text-center py-4" aria-hidden="true">🎸 → ↗️</div>
                <TipBox type="tip">
                  <strong>Using a strap?</strong> That's awesome! A strap holds the uke for you so your hands can focus on playing. Many players use straps — it's not cheating!
                </TipBox>
              </StepCard>

              <StepCard number={3} title="Your Right Arm">
                <p className="text-lg">
                  Rest your <strong>right forearm</strong> gently on the top edge of the uke body. Your right hand should hang over the sound hole (the round hole in the middle).
                </p>
                <div className="flex items-center gap-4 p-4 rounded-xl" style={{ backgroundColor: '#fef3c7' }}>
                  <span className="text-3xl" aria-hidden="true">👉</span>
                  <p className="font-medium">This hand does the <strong>strumming</strong> — it sweeps up and down over the strings!</p>
                </div>
              </StepCard>

              <StepCard number={4} title="Your Left Hand">
                <p className="text-lg">
                  Your <strong>left hand</strong> wraps around the neck of the ukulele. Your thumb rests on the back of the neck, and your fingers curve over the strings.
                </p>
                <HandDiagram side="left" />
                <TipBox type="warning">
                  <strong>Coordination tip:</strong> Don't grip too hard! Think of holding the neck like you're holding a baby bird — firm enough so it doesn't fly away, but gentle enough not to hurt it. 🐦
                </TipBox>
              </StepCard>
            </div>

            <TipBox type="success">
              <strong>Check!</strong> Can you hold the uke without it sliding? Does your left hand feel relaxed? Great job! 
              It's okay if it feels weird at first — your muscles are learning something new!
            </TipBox>
          </section>
        )}

        {/* ─── TUNING ────────────────────────────────────────── */}
        {currentSection === 'tuning' && (
          <section aria-labelledby="tuning-heading" className="space-y-8">
            <h2 id="tuning-heading" className="text-3xl font-bold flex items-center gap-3">
              <Volume2 className="w-8 h-8" style={{ color: 'var(--primary)' }} />
              The 4 Strings
            </h2>

            <p className="text-xl leading-relaxed">
              Your ukulele has 4 strings. Each one has a name and makes a different note. Let's learn them!
            </p>

            <div className="p-6 rounded-2xl" style={{ backgroundColor: 'var(--card-bg)', border: '2px solid #e5e7eb' }}>
              <h3 className="text-xl font-bold mb-4 text-center">String Names (from top to bottom as you look down)</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { name: 'G', color: '#ef4444', note: '4th string (closest to ceiling)', emoji: '🔴' },
                  { name: 'C', color: '#3b82f6', note: '3rd string', emoji: '🔵' },
                  { name: 'E', color: '#10b981', note: '2nd string', emoji: '🟢' },
                  { name: 'A', color: '#f59e0b', note: '1st string (closest to floor)', emoji: '🟡' },
                ].map((s) => (
                  <div key={s.name} className="text-center p-4 rounded-xl" style={{ backgroundColor: `${s.color}15`, border: `3px solid ${s.color}` }}>
                    <div className="text-4xl mb-2">{s.emoji}</div>
                    <div className="text-3xl font-bold" style={{ color: s.color }}>{s.name}</div>
                    <div className="text-sm mt-1 font-medium">{s.note}</div>
                  </div>
                ))}
              </div>
            </div>

            <TipBox type="tip">
              <strong>Easy memory trick:</strong> "<strong>G</strong>ood <strong>C</strong>ats <strong>E</strong>at <strong>A</strong>pples" — or make up your own silly sentence! The funnier, the easier to remember. 😄
            </TipBox>

            <div className="p-6 rounded-2xl" style={{ backgroundColor: 'var(--card-bg)', border: '2px solid #e5e7eb' }}>
              <h3 className="text-xl font-bold mb-4">🎵 About Tuning</h3>
              <p className="text-lg mb-4">
                Before playing, your uke needs to be "in tune" — meaning each string plays the right note. 
                Ask a parent or teacher to help you with a tuning app (they're free!). 
              </p>
              <TipBox>
                <strong>Don't worry about tuning perfectly right now.</strong> As long as your uke sounds roughly right, you can practice! 
                We'll get into tuning later. The important thing is you're here and trying! 🌟
              </TipBox>
            </div>

            <div className="p-6 rounded-2xl" style={{ backgroundColor: 'var(--card-bg)', border: '2px solid #e5e7eb' }}>
              <h3 className="text-xl font-bold mb-4">🔢 The Frets</h3>
              <p className="text-lg mb-4">
                The metal bars across the neck are called <strong>frets</strong>. The spaces between them are numbered:
              </p>
              <div className="flex items-center justify-center gap-1 p-4 rounded-xl" style={{ backgroundColor: '#f3f4f6' }}>
                <div className="text-center px-3 py-2 rounded bg-white shadow">
                  <div className="text-xs font-bold">Open</div>
                  <div className="text-sm">(no finger)</div>
                </div>
                <div className="w-1 h-12 bg-gray-800"></div>
                <div className="text-center px-3 py-2 rounded bg-white shadow">
                  <div className="text-xs font-bold">1st fret</div>
                  <div className="text-sm">(space 1)</div>
                </div>
                <div className="w-1 h-12 bg-gray-800"></div>
                <div className="text-center px-3 py-2 rounded bg-white shadow">
                  <div className="text-xs font-bold">2nd fret</div>
                  <div className="text-sm">(space 2)</div>
                </div>
                <div className="w-1 h-12 bg-gray-800"></div>
                <div className="text-center px-3 py-2 rounded bg-white shadow">
                  <div className="text-xs font-bold">3rd fret</div>
                  <div className="text-sm">(space 3)</div>
                </div>
              </div>
              <p className="text-lg mt-4">
                When we say "put your finger on the 2nd fret," we mean press the string down in the space <strong>just before</strong> the 2nd metal bar.
              </p>
            </div>
          </section>
        )}

        {/* ─── FIRST CHORD: C MAJOR ──────────────────────────── */}
        {currentSection === 'first-chord' && (
          <section aria-labelledby="chord-heading" className="space-y-8">
            <h2 id="chord-heading" className="text-3xl font-bold flex items-center gap-3">
              <Music className="w-8 h-8" style={{ color: 'var(--primary)' }} />
              Your First Chord: C Major
            </h2>

            <p className="text-xl leading-relaxed">
              A <strong>chord</strong> is when you press down certain strings and strum them all together. 
              The C Major chord only uses <strong>ONE finger</strong> — it's the easiest chord there is! 🎉
            </p>

            <div className="flex flex-col md:flex-row items-center gap-8 p-6 rounded-2xl" style={{ backgroundColor: 'var(--card-bg)', border: '2px solid var(--primary)' }}>
              <div className="flex-1">
                <h3 className="text-xl font-bold mb-4">How to play C Major:</h3>
                <div className="space-y-4">
                  <StepCard number={1} title="Use your ring finger (finger 3)" active>
                    <p className="text-lg">Your <span style={{ color: 'var(--finger-3)' }} className="font-bold">ring finger</span> (the one next to your pinky)</p>
                  </StepCard>
                  <StepCard number={2} title="Press the A string at the 3rd fret">
                    <p className="text-lg">The A string is the <span style={{ color: 'var(--finger-4)' }} className="font-bold">bottom string</span> (closest to the floor). Press it down just before the 3rd metal bar.</p>
                  </StepCard>
                  <StepCard number={3} title="Press with your fingertip">
                    <p className="text-lg">Use the very tip of your finger, pressing straight down. Your finger should be curved like a little arch. 🌈</p>
                  </StepCard>
                </div>
              </div>
              <div className="flex-shrink-0">
                <ChordDiagram
                  name="C"
                  fingers={[{ string: 4, fret: 3, finger: 3 }]}
                  isOpen={true}
                  strings={[{ muted: false, open: true }, { muted: false, open: true }, { muted: false, open: true }, { muted: false, open: false }]}
                />
              </div>
            </div>

            <TipBox type="warning">
              <strong>Coordination tip:</strong> If your finger keeps slipping, try these tricks:
              <ul className="mt-2 space-y-1 list-disc list-inside">
                <li>Make sure your fingernail is trimmed short</li>
                <li>Press closer to the metal bar (not in the middle of the space)</li>
                <li>Curve your finger more — think "making a cave" with your finger</li>
                <li>It's okay to use your middle finger instead if that's easier!</li>
              </ul>
            </TipBox>

            <div className="p-6 rounded-2xl" style={{ backgroundColor: '#ecfdf5', border: '2px solid #10b981' }}>
              <h3 className="text-xl font-bold mb-2 flex items-center gap-2">
                <CheckCircle2 className="w-6 h-6 text-green-500" /> Sound Check!
              </h3>
              <p className="text-lg">
                Strum all 4 strings slowly with your thumb. Does it sound clear and happy? 🎶 
                If any string buzzes or sounds muted, adjust your finger position a tiny bit and try again.
              </p>
              <p className="text-lg mt-3 font-medium">
                🎉 If it sounds good — <strong>CONGRATULATIONS!</strong> You just played your first chord!
              </p>
            </div>
          </section>
        )}

        {/* ─── STRUMMING ─────────────────────────────────────── */}
        {currentSection === 'strumming' && (
          <section aria-labelledby="strum-heading" className="space-y-8">
            <h2 id="strum-heading" className="text-3xl font-bold flex items-center gap-3">
              <Music className="w-8 h-8" style={{ color: 'var(--primary)' }} />
              Strumming Basics
            </h2>

            <p className="text-xl leading-relaxed">
              Now let's learn how to strum! Your right hand sweeps across the strings to make music. 
              There are two directions: <strong>down</strong> and <strong>up</strong>.
            </p>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="p-6 rounded-2xl text-center" style={{ backgroundColor: '#dbeafe', border: '3px solid #3b82f6' }}>
                <ArrowDown className="w-16 h-16 mx-auto mb-3 text-blue-500" />
                <h3 className="text-2xl font-bold text-blue-700">Down Strum ↓</h3>
                <p className="text-lg mt-2">
                  Use your <strong>thumb</strong> or the back of your index finger nail to sweep <strong>downward</strong> across all strings (from the G string toward the A string).
                </p>
                <div className="mt-3 text-3xl">👇</div>
              </div>
              <div className="p-6 rounded-2xl text-center" style={{ backgroundColor: '#fef3c7', border: '3px solid #f59e0b' }}>
                <ArrowUp className="w-16 h-16 mx-auto mb-3 text-amber-500" />
                <h3 className="text-2xl font-bold text-amber-700">Up Strum ↑</h3>
                <p className="text-lg mt-2">
                  Use the pad of your index finger (or thumb) to sweep <strong>upward</strong> across all strings (from the A string toward the G string).
                </p>
                <div className="mt-3 text-3xl">👆</div>
              </div>
            </div>

            <TipBox type="tip">
              <strong>Coordination tip:</strong> Start with ONLY down strums! Don't worry about up strums yet. 
              Just practice going down across all 4 strings in one smooth motion. 
              Think of it like brushing crumbs off a table — gentle and smooth! 🧹
            </TipBox>

            <div className="p-6 rounded-2xl space-y-4" style={{ backgroundColor: 'var(--card-bg)', border: '2px solid #e5e7eb' }}>
              <h3 className="text-xl font-bold">Simple Practice Pattern: 4 Down Strums</h3>
              <p className="text-lg">Count out loud: <strong>"1, 2, 3, 4"</strong> — one strum per number. Go SLOWLY!</p>
              <StrumPattern 
                pattern={['down', 'down', 'down', 'down']} 
                isPlaying={isPlaying}
                onPlay={() => setIsPlaying(!isPlaying)}
              />
            </div>

            <div className="p-6 rounded-2xl space-y-4" style={{ backgroundColor: 'var(--card-bg)', border: '2px solid #e5e7eb' }}>
              <h3 className="text-xl font-bold">Next Level: Down-Up Pattern</h3>
              <p className="text-lg">Once down strums feel easy, try alternating: <strong>"Down, Up, Down, Up"</strong></p>
              <StrumPattern 
                pattern={['down', 'up', 'down', 'up']} 
                isPlaying={isPlaying}
                onPlay={() => setIsPlaying(!isPlaying)}
              />
            </div>

            <TipBox type="success">
              <strong>Practice tip:</strong> Put on a song you like and try to strum along with the beat! 
              Even if you can't play chords yet, just getting used to the strumming motion is progress! 🎵
            </TipBox>
          </section>
        )}

        {/* ─── SECOND CHORD: A MINOR ─────────────────────────── */}
        {currentSection === 'second-chord' && (
          <section aria-labelledby="chord2-heading" className="space-y-8">
            <h2 id="chord2-heading" className="text-3xl font-bold flex items-center gap-3">
              <Star className="w-8 h-8" style={{ color: 'var(--primary)' }} />
              Your Second Chord: A Minor
            </h2>

            <p className="text-xl leading-relaxed">
              Awesome — you know C Major! Now let's learn <strong>A Minor (Am)</strong>. 
              It also only uses <strong>ONE finger</strong>, and it's in a similar spot. Easy! 😊
            </p>

            <div className="flex flex-col md:flex-row items-center gap-8 p-6 rounded-2xl" style={{ backgroundColor: 'var(--card-bg)', border: '2px solid var(--primary)' }}>
              <div className="flex-1">
                <h3 className="text-xl font-bold mb-4">How to play A Minor:</h3>
                <div className="space-y-4">
                  <StepCard number={1} title="Use your middle finger (finger 2)" active>
                    <p className="text-lg">Your <span style={{ color: 'var(--finger-2)' }} className="font-bold">middle finger</span></p>
                  </StepCard>
                  <StepCard number={2} title="Press the G string at the 2nd fret">
                    <p className="text-lg">The G string is the <span style={{ color: 'var(--finger-1)' }} className="font-bold">top string</span> (closest to the ceiling). Press just before the 2nd metal bar.</p>
                  </StepCard>
                  <StepCard number={3} title="Strum all strings!">
                    <p className="text-lg">All 4 strings ring out. Nice and clear! 🎶</p>
                  </StepCard>
                </div>
              </div>
              <div className="flex-shrink-0">
                <ChordDiagram
                  name="Am"
                  fingers={[{ string: 1, fret: 2, finger: 2 }]}
                  isOpen={true}
                  strings={[{ muted: false, open: false }, { muted: false, open: true }, { muted: false, open: true }, { muted: false, open: true }]}
                />
              </div>
            </div>

            <div className="p-6 rounded-2xl" style={{ backgroundColor: 'var(--card-bg)', border: '2px solid #e5e7eb' }}>
              <h3 className="text-xl font-bold mb-4">Compare your two chords:</h3>
              <div className="flex justify-center gap-8 flex-wrap">
                <ChordDiagram
                  name="C"
                  fingers={[{ string: 4, fret: 3, finger: 3 }]}
                  isOpen={true}
                  strings={[{ muted: false, open: true }, { muted: false, open: true }, { muted: false, open: true }, { muted: false, open: false }]}
                  color="var(--finger-3)"
                />
                <div className="flex items-center text-4xl" aria-hidden="true">↔️</div>
                <ChordDiagram
                  name="Am"
                  fingers={[{ string: 1, fret: 2, finger: 2 }]}
                  isOpen={true}
                  strings={[{ muted: false, open: false }, { muted: false, open: true }, { muted: false, open: true }, { muted: false, open: true }]}
                  color="var(--finger-2)"
                />
              </div>
              <TipBox type="tip">
                <strong>Notice:</strong> C uses your ring finger on the BOTTOM string, and Am uses your middle finger on the TOP string. 
                They use different fingers AND different strings — so they feel quite different! That's good news for learning.
              </TipBox>
            </div>
          </section>
        )}

        {/* ─── SWITCHING CHORDS ──────────────────────────────── */}
        {currentSection === 'switching' && (
          <section aria-labelledby="switch-heading" className="space-y-8">
            <h2 id="switch-heading" className="text-3xl font-bold flex items-center gap-3">
              <Zap className="w-8 h-8" style={{ color: 'var(--primary)' }} />
              Switching Between Chords
            </h2>

            <p className="text-xl leading-relaxed">
              Now for the real magic — switching between C and Am! This is where coordination practice comes in. 
              Let's break it down into tiny, easy steps.
            </p>

            <div className="space-y-6">
              <StepCard number={1} title="Start with C Major" active>
                <p className="text-lg">Place your ring finger for the C chord. Strum once. Let it ring. 🎵</p>
              </StepCard>

              <StepCard number={2} title="Lift your finger OFF the strings">
                <p className="text-lg">Just lift it up — don't move it anywhere yet. All strings are now "open."</p>
              </StepCard>

              <StepCard number={3} title="Move to the Am position">
                <p className="text-lg">Now place your middle finger on the G string, 2nd fret. Take your time — there's no timer! ⏰</p>
              </StepCard>

              <StepCard number={4} title="Strum Am">
                <p className="text-lg">Strum all strings. Hear the difference? That's the sound of progress! 🌟</p>
              </StepCard>
            </div>

            <div className="p-6 rounded-2xl" style={{ backgroundColor: '#fef3c7', border: '2px solid #f59e0b' }}>
              <h3 className="text-xl font-bold mb-3 flex items-center gap-2">
                <Sparkles className="w-6 h-6 text-amber-500" /> Coordination Tips for Switching
              </h3>
              <ul className="space-y-3 text-lg">
                <li className="flex items-start gap-2">
                  <span className="text-xl" aria-hidden="true">🐌</span>
                  <span><strong>Go SUPER slow.</strong> Like, slower than you think you need to. Speed comes later!</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-xl" aria-hidden="true">👀</span>
                  <span><strong>Watch your fingers.</strong> It's totally fine to look at your hands while learning!</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-xl" aria-hidden="true">🔄</span>
                  <span><strong>Repeat the same switch</strong> over and over. Your muscles are building memory!</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-xl" aria-hidden="true">🎯</span>
                  <span><strong>Hover first.</strong> Before pressing down, hover your finger over the right spot. Then press.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-xl" aria-hidden="true">💪</span>
                  <span><strong>It gets easier FAST.</strong> The first few times feel impossible. By tomorrow, it'll feel way better!</span>
                </li>
              </ul>
            </div>

            <TipBox type="warning">
              <strong>If switching feels really hard:</strong> Try this exercise WITHOUT strumming. Just practice putting your finger down and picking it up, over and over. 
              This builds the muscle memory without the pressure of making it sound perfect. You can add strumming later!
            </TipBox>

            <div className="p-6 rounded-2xl text-center" style={{ backgroundColor: '#ecfdf5', border: '2px solid #10b981' }}>
              <h3 className="text-xl font-bold mb-2">🏆 Mini Achievement Unlocked!</h3>
              <p className="text-lg">You can now switch between TWO chords! That's something most beginners can't do yet. You're doing amazing!</p>
            </div>
          </section>
        )}

        {/* ─── FIRST SONG ────────────────────────────────────── */}
        {currentSection === 'first-song' && (
          <section aria-labelledby="song-heading" className="space-y-8">
            <h2 id="song-heading" className="text-3xl font-bold flex items-center gap-3">
              <Music className="w-8 h-8" style={{ color: 'var(--primary)' }} />
              Your First Song! 🎉
            </h2>

            <p className="text-xl leading-relaxed">
              You know two chords — that's enough to play a REAL song! Let's play a simple version using just C and Am.
            </p>

            <div className="p-6 rounded-2xl" style={{ backgroundColor: 'var(--card-bg)', border: '3px solid var(--primary)' }}>
              <h3 className="text-2xl font-bold mb-4 text-center">🎵 "Row, Row, Row Your Boat" (Simplified)</h3>
              <p className="text-center text-lg mb-6 opacity-70">One chord per line — strum each chord 4 times</p>
              
              <div className="space-y-4 text-xl">
                <div className="p-4 rounded-xl" style={{ backgroundColor: '#ecfdf5', border: '2px solid #10b981' }}>
                  <span className="font-bold text-lg" style={{ color: 'var(--finger-3)' }}>[C]</span>
                  <p className="mt-1">Row, row, row your boat,</p>
                </div>
                <div className="p-4 rounded-xl" style={{ backgroundColor: '#ecfdf5', border: '2px solid #10b981' }}>
                  <span className="font-bold text-lg" style={{ color: 'var(--finger-3)' }}>[C]</span>
                  <p className="mt-1">Gently down the stream.</p>
                </div>
                <div className="p-4 rounded-xl" style={{ backgroundColor: '#eff6ff', border: '2px solid #3b82f6' }}>
                  <span className="font-bold text-lg" style={{ color: 'var(--finger-2)' }}>[Am]</span>
                  <p className="mt-1">Merrily, merrily, merrily, merrily,</p>
                </div>
                <div className="p-4 rounded-xl" style={{ backgroundColor: '#ecfdf5', border: '2px solid #10b981' }}>
                  <span className="font-bold text-lg" style={{ color: 'var(--finger-3)' }}>[C]</span>
                  <p className="mt-1">Life is but a dream!</p>
                </div>
              </div>
            </div>

            <TipBox type="tip">
              <strong>How to practice this song:</strong>
              <ol className="mt-2 space-y-1 list-decimal list-inside">
                <li>First, just play the chords in order without singing</li>
                <li>Then try switching slowly — it's okay if there's a pause between chords!</li>
                <li>When you're comfortable, try singing along</li>
                <li>Speed it up gradually — but slow is fine forever if you want!</li>
              </ol>
            </TipBox>

            <div className="p-6 rounded-2xl" style={{ backgroundColor: 'var(--card-bg)', border: '2px solid #e5e7eb' }}>
              <h3 className="text-xl font-bold mb-4">🎵 Another Easy Song: "Mary Had a Little Lamb"</h3>
              <div className="space-y-3 text-lg">
                <div className="p-3 rounded-lg" style={{ backgroundColor: '#ecfdf5' }}>
                  <span className="font-bold" style={{ color: 'var(--finger-3)' }}>[C]</span> Mary had a little lamb,
                </div>
                <div className="p-3 rounded-lg" style={{ backgroundColor: '#ecfdf5' }}>
                  <span className="font-bold" style={{ color: 'var(--finger-3)' }}>[C]</span> little lamb, little lamb,
                </div>
                <div className="p-3 rounded-lg" style={{ backgroundColor: '#ecfdf5' }}>
                  <span className="font-bold" style={{ color: 'var(--finger-3)' }}>[C]</span> Mary had a little lamb,
                </div>
                <div className="p-3 rounded-lg" style={{ backgroundColor: '#eff6ff' }}>
                  <span className="font-bold" style={{ color: 'var(--finger-2)' }}>[Am]</span> its fleece was white as snow!
                </div>
              </div>
            </div>

            <TipBox type="success">
              <strong>YOU'RE PLAYING SONGS!</strong> 🎉 Most people take weeks to get to this point. 
              The fact that you can switch between chords and play a song means you're already a musician!
            </TipBox>
          </section>
        )}

        {/* ─── PRACTICE PLAN ─────────────────────────────────── */}
        {currentSection === 'practice' && (
          <section aria-labelledby="practice-heading" className="space-y-8">
            <h2 id="practice-heading" className="text-3xl font-bold flex items-center gap-3">
              <Trophy className="w-8 h-8" style={{ color: 'var(--primary)' }} />
              Your Practice Plan
            </h2>

            <p className="text-xl leading-relaxed">
              Here's a simple daily practice routine. Do as much or as little as feels right — even 5 minutes counts!
            </p>

            <div className="space-y-4">
              <div className="p-5 rounded-2xl flex items-start gap-4" style={{ backgroundColor: 'var(--card-bg)', border: '2px solid #e5e7eb' }}>
                <div className="text-3xl flex-shrink-0" aria-hidden="true">🤚</div>
                <div>
                  <h3 className="text-xl font-bold">1. Warm Up (1-2 min)</h3>
                  <p className="text-lg">Hold the uke. Strum open strings (no fingers down). Just get comfortable.</p>
                </div>
              </div>

              <div className="p-5 rounded-2xl flex items-start gap-4" style={{ backgroundColor: 'var(--card-bg)', border: '2px solid #e5e7eb' }}>
                <div className="text-3xl flex-shrink-0" aria-hidden="true">🎯</div>
                <div>
                  <h3 className="text-xl font-bold">2. Practice C Major (2 min)</h3>
                  <p className="text-lg">Put your finger down, strum, check the sound. Repeat 5 times.</p>
                </div>
              </div>

              <div className="p-5 rounded-2xl flex items-start gap-4" style={{ backgroundColor: 'var(--card-bg)', border: '2px solid #e5e7eb' }}>
                <div className="text-3xl flex-shrink-0" aria-hidden="true">🎯</div>
                <div>
                  <h3 className="text-xl font-bold">3. Practice Am (2 min)</h3>
                  <p className="text-lg">Same thing — put finger down, strum, check. Repeat 5 times.</p>
                </div>
              </div>

              <div className="p-5 rounded-2xl flex items-start gap-4" style={{ backgroundColor: 'var(--card-bg)', border: '2px solid #e5e7eb' }}>
                <div className="text-3xl flex-shrink-0" aria-hidden="true">🔄</div>
                <div>
                  <h3 className="text-xl font-bold">4. Switch Between Chords (3 min)</h3>
                  <p className="text-lg">C → Am → C → Am. Go as slow as you need. Celebrate each clean switch!</p>
                </div>
              </div>

              <div className="p-5 rounded-2xl flex items-start gap-4" style={{ backgroundColor: 'var(--card-bg)', border: '2px solid #e5e7eb' }}>
                <div className="text-3xl flex-shrink-0" aria-hidden="true">🎵</div>
                <div>
                  <h3 className="text-xl font-bold">5. Play a Song (3 min)</h3>
                  <p className="text-lg">Try "Row Your Boat" or "Mary Had a Little Lamb." Have FUN with it!</p>
                </div>
              </div>
            </div>

            <div className="p-6 rounded-2xl" style={{ backgroundColor: '#fef3c7', border: '2px solid #f59e0b' }}>
              <h3 className="text-xl font-bold mb-3">📅 Practice Tips for YOUR Brain & Body</h3>
              <ul className="space-y-3 text-lg">
                <li className="flex items-start gap-2">
                  <span aria-hidden="true">🧠</span>
                  <span><strong>Short sessions beat long ones.</strong> 10 minutes daily is better than 1 hour once a week!</span>
                </li>
                <li className="flex items-start gap-2">
                  <span aria-hidden="true">😴</span>
                  <span><strong>Your brain practices while you sleep!</strong> If something feels impossible today, try again tomorrow. It'll be easier!</span>
                </li>
                <li className="flex items-start gap-2">
                  <span aria-hidden="true">🎉</span>
                  <span><strong>Celebrate tiny wins.</strong> Got one clear-sounding chord? That's a WIN! 🏆</span>
                </li>
                <li className="flex items-start gap-2">
                  <span aria-hidden="true">🤲</span>
                  <span><strong>Shake out your hands</strong> if they feel tired or cramped. Stretch your fingers!</span>
                </li>
                <li className="flex items-start gap-2">
                  <span aria-hidden="true">📱</span>
                  <span><strong>It's okay to use aids!</strong> Finger strengtheners, grips, or even tape markers on frets can help.</span>
                </li>
              </ul>
            </div>

            <div className="p-6 rounded-2xl" style={{ backgroundColor: 'var(--card-bg)', border: '2px solid #e5e7eb' }}>
              <h3 className="text-xl font-bold mb-3">🛠️ Helpful Tools & Adaptations</h3>
              <ul className="space-y-3 text-lg">
                <li className="flex items-start gap-2">
                  <span aria-hidden="true">🎸</span>
                  <span><strong>Ukulele strap</strong> — holds the instrument so your hands are free to focus on playing</span>
                </li>
                <li className="flex items-start gap-2">
                  <span aria-hidden="true">📍</span>
                  <span><strong>Fret markers/stickers</strong> — colored dots on the neck to show you where to put fingers</span>
                </li>
                <li className="flex items-start gap-2">
                  <span aria-hidden="true">🖐️</span>
                  <span><strong>Finger picks or thumb pick</strong> — can make strumming easier if fingers slip</span>
                </li>
                <li className="flex items-start gap-2">
                  <span aria-hidden="true">🪑</span>
                  <span><strong>Ukulele stand or holder</strong> — keeps it accessible so you can grab it anytime</span>
                </li>
                <li className="flex items-start gap-2">
                  <span aria-hidden="true">📲</span>
                  <span><strong>Tuning app</strong> — "GuitarTuna" is free and super easy to use</span>
                </li>
              </ul>
            </div>
          </section>
        )}

        {/* ─── COMPLETION ────────────────────────────────────── */}
        {currentSection === 'done' && (
          <section aria-labelledby="done-heading" className="space-y-8 text-center py-8">
            <div className="text-7xl mb-4 gentle-pulse" aria-hidden="true">🏆</div>
            <h2 id="done-heading" className="text-4xl font-bold" style={{ color: 'var(--primary)' }}>
              You Did It! 🎉
            </h2>
            <p className="text-xl max-w-2xl mx-auto leading-relaxed">
              You've learned how to hold the ukulele, play two chords, switch between them, AND play real songs! 
              That's an incredible achievement. Be SO proud of yourself!
            </p>

            <div className="grid md:grid-cols-3 gap-4 max-w-2xl mx-auto">
              <div className="p-4 rounded-xl" style={{ backgroundColor: 'var(--card-bg)', border: '2px solid #10b981' }}>
                <div className="text-3xl mb-2">🎸</div>
                <div className="font-bold">Holding</div>
                <CheckCircle2 className="w-6 h-6 mx-auto text-green-500 mt-1" />
              </div>
              <div className="p-4 rounded-xl" style={{ backgroundColor: 'var(--card-bg)', border: '2px solid #10b981' }}>
                <div className="text-3xl mb-2">🎵</div>
                <div className="font-bold">2 Chords</div>
                <CheckCircle2 className="w-6 h-6 mx-auto text-green-500 mt-1" />
              </div>
              <div className="p-4 rounded-xl" style={{ backgroundColor: 'var(--card-bg)', border: '2px solid #10b981' }}>
                <div className="text-3xl mb-2">🎶</div>
                <div className="font-bold">Songs!</div>
                <CheckCircle2 className="w-6 h-6 mx-auto text-green-500 mt-1" />
              </div>
            </div>

            <div className="p-6 rounded-2xl max-w-2xl mx-auto" style={{ backgroundColor: '#ecfdf5', border: '2px solid #10b981' }}>
              <h3 className="text-xl font-bold mb-3">What's Next?</h3>
              <ul className="space-y-2 text-lg text-left">
                <li>🎯 Learn 1-2 more chords (F Major and G7 are great next steps!)</li>
                <li>🎵 Learn more songs with the chords you know</li>
                <li>🎤 Play for someone — even just your pet! 🐕</li>
                <li>📺 Watch other uke tutorials on YouTube for new ideas</li>
                <li>🌟 Remember: every expert was once a beginner!</li>
              </ul>
            </div>

            <div className="p-6 rounded-2xl max-w-2xl mx-auto" style={{ backgroundColor: 'var(--card-bg)', border: '2px solid #e5e7eb' }}>
              <h3 className="text-xl font-bold mb-3">💬 A Note Just For You</h3>
              <p className="text-lg leading-relaxed">
                Learning an instrument with coordination challenges takes extra courage and patience — 
                and you showed up for it. That says something amazing about you. 
                The ukulele doesn't care how fast you go or how "perfect" you sound. 
                It just wants to be played. And you're playing it. 🎸💛
              </p>
              <p className="text-lg mt-3 font-bold" style={{ color: 'var(--primary)' }}>
                Keep going. You've got this! 🌟
              </p>
            </div>

            <button
              onClick={() => setCurrentSection('welcome')}
              className="touch-target px-8 py-4 rounded-full font-bold text-white text-lg shadow-lg hover:shadow-xl transition-all"
              style={{ backgroundColor: 'var(--primary)' }}
            >
              <RotateCcw className="w-5 h-5 inline mr-2" />
              Start Over & Practice Again
            </button>
          </section>
        )}

        {/* ─── Navigation ────────────────────────────────────── */}
        <nav className="flex justify-between items-center mt-12 pt-8 border-t-2" style={{ borderColor: '#e5e7eb' }} aria-label="Tutorial navigation">
          <button
            onClick={goPrev}
            disabled={currentIndex === 0}
            className="touch-target flex items-center gap-2 px-6 py-3 rounded-full font-bold text-lg transition-all disabled:opacity-30 disabled:cursor-not-allowed"
            style={{ 
              backgroundColor: currentIndex === 0 ? '#e5e7eb' : 'var(--card-bg)',
              color: 'var(--text)',
              border: '2px solid #e5e7eb'
            }}
            aria-label="Go to previous section"
          >
            <ChevronLeft className="w-5 h-5" />
            Back
          </button>

          <div className="text-sm font-medium opacity-70">
            Step {currentIndex + 1} of {sections.length}
            <span className="sr-only"> — use arrow keys to navigate</span>
          </div>

          <button
            onClick={goNext}
            disabled={currentIndex === sections.length - 1}
            className="touch-target flex items-center gap-2 px-6 py-3 rounded-full font-bold text-lg text-white shadow-lg hover:shadow-xl transition-all disabled:opacity-30 disabled:cursor-not-allowed"
            style={{ backgroundColor: 'var(--primary)' }}
            aria-label="Go to next section"
          >
            {currentIndex === sections.length - 2 ? 'Finish!' : 'Next'}
            <ChevronRight className="w-5 h-5" />
          </button>
        </nav>
      </main>

      {/* Footer */}
      <footer className="mt-16 py-8 text-center text-sm opacity-70" style={{ borderTop: '1px solid #e5e7eb' }}>
        <p>Made with 💛 for aspiring ukulele players everywhere</p>
        <p className="mt-1">Use arrow keys ← → to navigate between sections</p>
      </footer>
    </div>
  );
}
