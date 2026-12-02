import { useEffect, useState } from 'react';

type Tab = 'home' | 'collection' | 'shop';
type Mood = 'idle' | 'happy' | 'hungry';
type Theme = 'light' | 'dark';

const STORAGE_KEY = 'sosohan-world-v1'; // 기존 사용자 저장 데이터 유지
const THEME_KEY = 'sosohan-theme';

interface SaveData {
  stars: number;
  affection: number;
  snacks: number;
}

const initial: SaveData = { stars: 120, affection: 20, snacks: 3 };

function loadGame(): SaveData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...initial };
    const data: unknown = JSON.parse(raw);
    if (typeof data !== 'object' || data === null) return { ...initial };
    const record = data as Partial<SaveData>;
    const values = [record.stars, record.affection, record.snacks];
    if (!values.every((value) => typeof value === 'number' && Number.isFinite(value) && value >= 0)) {
      return { ...initial };
    }
    return {
      stars: Math.floor(record.stars!),
      affection: Math.min(100, Math.floor(record.affection!)),
      snacks: Math.floor(record.snacks!),
    };
  } catch {
    return { ...initial };
  }
}

function loadTheme(): Theme {
  try {
    return localStorage.getItem(THEME_KEY) === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

function Creature({ mood }: { mood: Mood }) {
  return (
    <svg className={`creature creature-${mood}`} viewBox="0 0 300 285" role="img" aria-label="귀여운 데이지 꽃 캐릭터">
      {/* 그림자 */}
      <ellipse cx="150" cy="265" rx="70" ry="10" fill="#8a9b73" opacity="0.2" />
      {/* 줄기와 잎사귀 */}
      <path d="M150 170 L150 255" stroke="#77AE74" strokeWidth="13" strokeLinecap="round" />
      <ellipse cx="117" cy="220" rx="34" ry="15" fill="#92C88B" transform="rotate(30 117 220)" />
      <ellipse cx="183" cy="230" rx="34" ry="15" fill="#92C88B" transform="rotate(-30 183 230)" />
      {/* 꽃잎 8장 */}
      {Array.from({ length: 8 }, (_, i) => (
        <ellipse key={i} cx="150" cy="88" rx="26" ry="43" fill="#FFFDF8" stroke="#E7DDD2" strokeWidth="2" transform={`rotate(${i * 45} 150 140)`} />
      ))}
      {/* 얼굴과 볼터치 */}
      <circle cx="150" cy="140" r="49" fill="#F7D76B" stroke="#E5BF55" strokeWidth="3" />
      <circle cx="116" cy="151" r="11" fill="#F4AAA4" opacity="0.7" />
      <circle cx="184" cy="151" r="11" fill="#F4AAA4" opacity="0.7" />
      {mood === 'happy' ? (
        <g stroke="#685449" strokeWidth="4" strokeLinecap="round" fill="none">
          <path d="M121 133 Q132 122 143 133" />
          <path d="M157 133 Q168 122 179 133" />
          <path d="M139 151 Q150 168 161 151" />
        </g>
      ) : (
        <g fill="#685449">
          <circle cx="132" cy="133" r="5" />
          <circle cx="168" cy="133" r="5" />
          <path
            d={mood === 'hungry' ? 'M145 154 Q150 147 155 154' : 'M141 153 Q150 162 159 153'}
            stroke="#685449" strokeWidth="3" strokeLinecap="round" fill="none"
          />
        </g>
      )}
      {/* 행복할 때 나타나는 하트 */}
      {mood === 'happy' && (
        <g fill="#F18FA8">
          <path className="daisy-heart heart-1" d="M65 93 C50 78 34 96 65 117 C96 96 80 78 65 93Z" />
          <path className="daisy-heart heart-2" d="M231 76 C219 64 205 81 231 99 C257 81 243 64 231 76Z" />
          <path className="daisy-heart heart-3" d="M247 140 C238 130 226 145 247 161 C268 145 256 130 247 140Z" />
        </g>
      )}
    </svg>
  );
}

const entries = [
  { name: '데이지', found: true, icon: '🌼' },
  { name: '민들레', found: false, icon: '?' },
  { name: '튤립', found: false, icon: '?' },
];

export default function App() {
  const [save, setSave] = useState<SaveData>(loadGame);
  const [tab, setTab] = useState<Tab>('home');
  const [mood, setMood] = useState<Mood>('idle');
  const [theme, setTheme] = useState<Theme>(loadTheme);
  const [notice, setNotice] = useState('데이지가 너를 기다리고 있어요.');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try { localStorage.setItem(THEME_KEY, theme); } catch { /* 저장 제한 시 세션에서만 전환 */ }
  }, [theme]);

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(save)); } catch { /* 저장 제한 시 세션만 유지 */ }
  }, [save]);

  useEffect(() => {
    if (mood !== 'happy') return;
    const timer = window.setTimeout(() => setMood('idle'), 1500);
    return () => window.clearTimeout(timer);
  }, [mood]);

  const pet = () => {
    setSave((previous) => ({ ...previous, affection: Math.min(100, previous.affection + 4) }));
    setMood('happy');
    setNotice('데이지가 기분 좋아졌어요! ♡');
  };

  const feed = () => {
    if (save.snacks < 1) {
      setMood('hungry');
      setNotice('간식이 없어요. 상점에서 구입할 수 있어요.');
      return;
    }
    setSave((previous) => ({ ...previous, snacks: previous.snacks - 1, affection: Math.min(100, previous.affection + 8) }));
    setMood('happy');
    setNotice('냠냠! 데이지가 맛있게 먹었어요.');
  };

  const buySnack = () => {
    if (save.stars < 30) {
      setNotice('별사탕이 부족해요.');
      return;
    }
    setSave((previous) => ({ ...previous, stars: previous.stars - 30, snacks: previous.snacks + 1 }));
    setNotice('간식을 1개 구입했어요.');
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand"><span className="brand-dot">✿</span> 소소한 세상 <span className="edition">첫 번째 놀이터</span></div>
        <div className="topbar-controls">
          <div className="currency" aria-label={`별사탕 ${save.stars}개`}>✦ <strong>{save.stars}</strong> <span>별사탕</span></div>
          <button
            type="button"
            className="theme-toggle"
            onClick={() => setTheme((prev) => prev === 'light' ? 'dark' : 'light')}
            aria-label={theme === 'light' ? '다크모드 켜기' : '라이트모드 켜기'}
            title={theme === 'light' ? '다크모드' : '라이트모드'}
          >
            {theme === 'light' ? '🌙' : '☀️'}
          </button>
        </div>
      </header>

      <div className="content">
        <main className="game-card">
          {tab === 'home' ? (
            <>
              <div className="scene-heading">
                <span className="eyebrow">MY LITTLE FRIEND</span>
                <h1>안녕! 좋은 하루야!</h1>
                <p>직접 가꾸는 조그마한 정원</p>
              </div>
              <div className="scene">
                <div className="cloud cloud-one" />
                <div className="cloud cloud-two" />
                <span className="plant plant-left">✿</span>
                <span className="plant plant-right">❀</span>
                <div className="creature-wrap"><Creature mood={mood} /></div>
                <div className="scene-ground" />
              </div>
              <div className="friend-summary">
                <div>
                  <span className="tag">첫 번째 친구</span>
                  <h2>데이지 <span className="level">Lv. 1</span></h2>
                  <p aria-live="polite">{notice}</p>
                </div>
                <div className="affection">
                  <span>친밀도 ♡ {save.affection}/100</span>
                  <div className="meter"><div style={{ width: `${save.affection}%` }} /></div>
                </div>
              </div>
              <div className="actions">
                <button type="button" onClick={pet}>♡ 쓰다듬기</button>
                <button type="button" onClick={feed}>◌ 간식 주기 <small>({save.snacks})</small></button>
              </div>
            </>
          ) : tab === 'collection' ? (
            <section className="secondary-panel">
              <span className="eyebrow">COLLECTION</span>
              <h1>친구 도감</h1>
              <p>새로운 친구들을 만나면 도감이 채워져요.</p>
              <div className="entry-grid">
                {entries.map((entry) => (
                  <div className={`entry ${entry.found ? '' : 'unknown'}`} key={entry.name}>
                    <div className="entry-icon">{entry.icon}</div>
                    <strong>{entry.found ? entry.name : '???'}</strong>
                    <span>{entry.found ? '발견 완료' : '아직 만나지 못했어요'}</span>
                  </div>
                ))}
              </div>
              <p className="helper">도감 확장 및 캐릭터 획득 시스템은 다음 개발 단계에서 추가해요.</p>
            </section>
          ) : (
            <section className="secondary-panel">
              <span className="eyebrow">LITTLE SHOP</span>
              <h1>작은 상점</h1>
              <p>데이지에게 줄 간식을 준비해 보세요.</p>
              <div className="shop-product">
                <span className="product-icon">🍪</span>
                <div><strong>동글 쿠키</strong><p>데이지의 친밀도 +8</p></div>
                <button type="button" onClick={buySnack}>✦ 30</button>
              </div>
              <p className="helper">별사탕은 첫 화면 테스트용으로 120개 지급돼요. 자동 생산은 다음 단계에서 구현해요.</p>
            </section>
          )}
        </main>
        <nav className="bottom-nav" aria-label="주요 메뉴">
          <button className={tab === 'home' ? 'active' : ''} onClick={() => setTab('home')} aria-current={tab === 'home' ? 'page' : undefined}><span>⌂</span>놀이터</button>
          <button className={tab === 'collection' ? 'active' : ''} onClick={() => setTab('collection')} aria-current={tab === 'collection' ? 'page' : undefined}><span>▦</span>도감</button>
          <button className={tab === 'shop' ? 'active' : ''} onClick={() => setTab('shop')} aria-current={tab === 'shop' ? 'page' : undefined}><span>▣</span>상점</button>
        </nav>
        <footer>작고 귀여운 하루의 쉼표 · v0.2 프로토타입</footer>
      </div>
    </div>
  );
}
