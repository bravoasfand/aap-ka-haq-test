import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { App as Native } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import data from '../content/rights.json';
import tax from '../content/taxonomy.json';
import type { Lang, Right, Taxonomy } from './types';
import { createSearch, matchDepartments, rightsFor } from './search';
import unclePortrait from './assets/uncle-portrait.png';
import '@fontsource/noto-nastaliq-urdu/arabic-400.css';
import '@fontsource/noto-nastaliq-urdu/arabic-700.css';
import './styles.css';

const rights = data as Right[];
const labels = tax as Taxonomy;
const search = createSearch(rights, labels);

const load = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
const store = (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* storage unavailable */ } };

const UI = {
  en: {
    name: 'Aap Ka Haq',
    tag: 'Know Your Rights. Understand the Law.',
    find: 'Search: police, hospital, FBR, NADRA...',
    home: 'Home',
    browse: 'Browse',
    saved: 'Saved',
    about: 'About',
    back: 'Back',
    popularDepts: 'Popular Departments',
    browseDepts: 'Browse Departments',
    commonSituations: 'Common Citizen Situations',
    savedShortcut: 'Saved Rights',
    savedCount: (n: number) => `${n} saved ${n === 1 ? 'right' : 'rights'}`,
    seeAll: 'See all',
    institutions: 'By Department',
    situations: 'By Situation',
    categories: 'By Category',
    articles: 'Constitution Articles',
    save: 'Save',
    unsave: 'Remove',
    savedBadge: 'Saved',
    officer: 'Show Officer',
    secRight: '1. Your Right',
    secMeaning: '2. What This Means',
    secDo: '3. What You Can Do',
    secSay: '4. What You Can Say',
    secLaw: '5. Relevant Law / Article',
    secSource: '6. Official Source',
    ex: 'Conditions & Exceptions',
    none: 'No specific exception is listed in this summary.',
    complaint: 'Complaint Channel',
    noComplaint: 'No complaint channel has been verified yet.',
    review: 'Needs legal review',
    source: 'Source-verified',
    done: 'Lawyer-reviewed',
    deptSpecific: 'Department-specific',
    constitutional: 'Constitutional',
    more: 'Rights at',
    gap: 'Department-specific documents, fees and procedures are listed only where verified.',
    checked: 'Last verified',
    src: 'Official source (opens browser)',
    gazette: 'Gazette: 27th Amendment (opens browser)',
    empty: 'Nothing found. Try police, hospital, FBR, NADRA, or school.',
    noSaved: 'No saved rights yet. Open any right and tap Save to keep it handy offline.',
    other: 'اردو',
    initiativeSub: 'Initiative & Acknowledgement',
    initiativeName: 'Patron & Civic Initiative',
    initiativeRole: 'Public Awareness & Citizen Rights Initiative',
    aboutIntroTitle: 'About Aap Ka Haq',
    aboutIntro: 'Aap Ka Haq is an offline-first civic-information app designed to help citizens in Pakistan understand their constitutional and statutory rights in plain English and Urdu. This is an independent public-awareness tool, not an official government application.',
    aboutBio: 'This initiative is dedicated to supporting accessible legal literacy for everyday citizens—helping people know what the law says when interacting with public offices, hospitals, police stations, and service departments.',
    aboutSourcesTitle: 'Verified Official Sources',
    note: 'General legal information, not legal advice. Coverage is partial; check the jurisdiction shown on each right. In an emergency, contact a qualified lawyer.'
  },
  ur: {
    name: 'آپ کا حق',
    tag: 'اپنے حقوق جانیں، قانون سمجھیں',
    find: 'تلاش کریں: پولیس، ہسپتال، ایف بی آر، نادرا...',
    home: 'ہوم',
    browse: 'فہرست',
    saved: 'محفوظ',
    about: 'تعارف',
    back: 'واپس',
    popularDepts: 'اہم سرکاری محکمے',
    browseDepts: 'محکموں کے لحاظ سے دیکھیں',
    commonSituations: 'عام شہری صورتِ حال',
    savedShortcut: 'محفوظ حقوق',
    savedCount: (n: number) => `${n} محفوظ حقوق`,
    seeAll: 'سب دیکھیں',
    institutions: 'محکمے کے لحاظ سے',
    situations: 'صورتِ حال کے لحاظ سے',
    categories: 'قسم کے لحاظ سے',
    articles: 'آئین کے آرٹیکل',
    save: 'محفوظ کریں',
    unsave: 'ہٹائیں',
    savedBadge: 'محفوظ',
    officer: 'افسر کو دکھائیں',
    secRight: '1. آپ کا حق',
    secMeaning: '2. اس کا مطلب',
    secDo: '3. آپ کیا کر سکتے ہیں',
    secSay: '4. آپ کیا کہہ سکتے ہیں',
    secLaw: '5. متعلقہ قانون / آرٹیکل',
    secSource: '6. سرکاری ماخذ',
    ex: 'شرائط اور مستثنیات',
    none: 'اس خلاصے میں کوئی مخصوص استثنا درج نہیں۔',
    complaint: 'شکایت کا ذریعہ',
    noComplaint: 'ابھی کسی شکایت کے ذریعے کی تصدیق نہیں ہوئی۔',
    review: 'قانونی جانچ باقی',
    source: 'ماخذ سے تصدیق شدہ',
    done: 'وکیل سے تصدیق شدہ',
    deptSpecific: 'محکمے کا حق',
    constitutional: 'آئینی حق',
    more: 'حقوق:',
    gap: 'محکمے کے کاغذات، فیس اور طریقہ کار صرف تصدیق شدہ صورت میں درج ہیں۔',
    checked: 'آخری تصدیق',
    src: 'سرکاری ماخذ (انٹرنیٹ درکار)',
    gazette: 'گزٹ: 27ویں ترمیم (انٹرنیٹ درکار)',
    empty: 'کچھ نہیں ملا۔ پولیس، ہسپتال، ایف بی آر یا نادرا لکھیں۔',
    noSaved: 'ابھی کوئی حق محفوظ نہیں۔ کسی بھی حق کو کھول کر محفوظ کریں۔',
    other: 'English',
    initiativeSub: 'اقدام اور تشکر',
    initiativeName: 'سرپرست و عوامی اقدام',
    initiativeRole: 'عوامی آگاہی اور شہری حقوق کا اقدام',
    aboutIntroTitle: 'آپ کا حق کا تعارف',
    aboutIntro: 'آپ کا حق ایک آف لائن شہری معلومات کی ایپ ہے جو پاکستان کے شہریوں کو سادہ اردو اور انگریزی میں ان کے آئینی اور قانونی حقوق سمجھنے میں مدد دیتی ہے۔ یہ ایک آزاد عوامی آگاہی کا منصوبہ ہے، کوئی سرکاری ایپ نہیں۔',
    aboutBio: 'یہ اقدام عام شہریوں تک قانونی آگاہی پہنچانے کے لیے وقف ہے تاکہ لوگ سرکاری دفاتر، ہسپتالوں اور تھانوں میں اپنے بنیادی حقوق جان سکیں۔',
    aboutSourcesTitle: 'تصدیق شدہ سرکاری مآخذ',
    note: 'یہ عمومی معلومات ہیں، قانونی مشورہ نہیں۔ ہر حق پر درج علاقہ دیکھیں۔ ہنگامی صورت میں وکیل سے رابطہ کریں۔'
  }
};

const byArticle = rights
  .filter(r => r.kind === 'constitutional')
  .sort((a, b) => a.reference.provision.localeCompare(b.reference.provision, 'en', { numeric: true }));

const POPULAR_DEPTS = ['police', 'nadra', 'hospital', 'fbr', 'court', 'land'] as const;

/* Original Aap Ka Haq SVG Logo (Scales of Justice + Shield) */
function AppLogo({ size = 38 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <rect width="64" height="64" rx="16" fill="#0B5D43" stroke="#C5A45A" strokeWidth="2.5" />
      <path d="M32 13L49 19.5V31.5C49 41.5 41.8 49.5 32 53C22.2 49.5 15 41.5 15 31.5V19.5L32 13Z" stroke="#C5A45A" strokeWidth="2.2" strokeLinejoin="round" />
      <path d="M32 21V43M26 43H38M21 26H43" stroke="#F8F7F0" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M21 26L17.5 34H24.5L21 26Z" stroke="#C5A45A" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M43 26L39.5 34H46.5L43 26Z" stroke="#C5A45A" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  );
}

/* Simple Line Icons */
function Icon({ name }: { name: 'home' | 'browse' | 'saved' | 'about' | 'search' | 'shield' | 'dept' | 'back' | 'bookmark' }) {
  const props = { width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true };
  switch (name) {
    case 'home': return <svg {...props}><path d="M3 10.5L12 3l9 7.5V21a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" /></svg>;
    case 'browse': return <svg {...props}><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></svg>;
    case 'saved': return <svg {...props}><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" /></svg>;
    case 'about': return <svg {...props}><circle cx="12" cy="12" r="9" /><path d="M12 16v-4M12 8h.01" /></svg>;
    case 'search': return <svg {...props}><circle cx="11" cy="11" r="7" /><path d="M21 21l-4.35-4.35" /></svg>;
    case 'shield': return <svg {...props}><path d="M12 3l7 3v5c0 5-3 8.5-7 10-4-1.5-7-5-7-10V6l7-3z" /></svg>;
    case 'dept': return <svg {...props}><path d="M3 21h18M5 21V7l7-4 7 4v14M9 11h1M14 11h1M9 15h1M14 15h1" /></svg>;
    case 'back': return <svg {...props}><path d="M19 12H5M12 19l-7-7 7-7" /></svg>;
    case 'bookmark': return <svg {...props}><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" /></svg>;
  }
}

function App() {
  const [lang, setLang] = useState<Lang>(load('lang') === 'ur' ? 'ur' : 'en');
  const [saved, setSaved] = useState<string[]>(() => {
    try { const v = JSON.parse(load('saved') ?? '[]'); return Array.isArray(v) ? v : []; } catch { return []; }
  });
  const [q, setQ] = useState('');
  const [path, setPath] = useState(location.hash.slice(2));
  const t = UI[lang];

  useEffect(() => {
    const onHash = () => { setPath(location.hash.slice(2)); window.scrollTo(0, 0); };
    addEventListener('hashchange', onHash);
    const back = Capacitor.isNativePlatform() ? Native.addListener('backButton', () => {
      if (location.hash && location.hash !== '#/') history.back(); else void Native.exitApp();
    }) : null;
    return () => { removeEventListener('hashchange', onHash); void back?.then(h => h.remove()); };
  }, []);

  useEffect(() => {
    store('lang', lang);
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ur' ? 'rtl' : 'ltr';
  }, [lang]);

  const [page = '', a, b] = path.split('/');
  const right = rights.find(r => r.id === a);
  const label = (kind: 'institutions' | 'situations' | 'categories', id: string) =>
    labels[kind][id]?.[lang === 'en' ? 0 : 1] ?? id;

  const toggleSave = (id: string) => {
    const next = saved.includes(id) ? saved.filter(x => x !== id) : [...saved, id];
    setSaved(next);
    store('saved', JSON.stringify(next));
  };

  const statusBadge = (r: Right) => {
    const cls = r.verification.status === 'needs-legal-review' ? 'badge warn' : 'badge ok';
    const text = r.verification.status === 'lawyer-reviewed' ? t.done : r.verification.status === 'source-verified' ? t.source : t.review;
    return <span className={cls}>{text}</span>;
  };

  const refText = (r: Right) => <bdi lang="en" dir="ltr">{r.reference.law}, {r.reference.provision}</bdi>;

  const renderRightCards = (items: Right[], emptyMsg: string, showRemove = false) => {
    if (!items.length) return <div className="empty-state">{emptyMsg}</div>;
    return (
      <div className="card-list">
        {items.map(r => {
          const isConst = r.kind === 'constitutional';
          return (
            <div key={r.id} className={`right-card ${isConst ? 'constitutional' : ''}`}>
              <a href={`#/r/${r.id}`} style={{ textDecoration: 'none', color: 'inherit', display: 'block' }}>
                <div className="right-card-top">
                  <strong>{r.title[lang]}</strong>
                </div>
                <p className="right-card-desc">{r.summary[lang]}</p>
                <div className="badges">
                  <span className={`badge kind ${isConst ? 'const' : ''}`}>
                    {isConst ? t.constitutional : t.deptSpecific}
                  </span>
                  <span className="badge"><bdi dir="ltr">{r.reference.provision}</bdi></span>
                  <span className="badge"><bdi dir="ltr">{r.jurisdictions.join(', ')}</bdi></span>
                  {statusBadge(r)}
                </div>
              </a>
              {showRemove && (
                <div style={{ marginTop: 10 }}>
                  <button className="btn-secondary" style={{ minHeight: 38, padding: '6px 12px', fontSize: '0.85rem' }} onClick={() => toggleSave(r.id)}>
                    {t.unsave}
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    );
  };

  const renderSearchResults = () => {
    const depts = q.trim() ? matchDepartments(q, labels) : [];
    if (depts.length) {
      return (
        <>
          {depts.map(id => (
            <section key={id} style={{ marginTop: 16 }}>
              <div className="section-head">
                <h2>{t.more} {label('institutions', id)}</h2>
                <a className="section-link" href={`#/browse/institutions/${id}`}>{t.seeAll}</a>
              </div>
              <p style={{ fontSize: '0.86rem', color: 'var(--muted)', margin: '0 0 10px' }}>{t.gap}</p>
              {renderRightCards(rightsFor(rights, id), t.empty)}
            </section>
          ))}
        </>
      );
    }
    return <div style={{ marginTop: 14 }}>{renderRightCards(search(q), t.empty)}</div>;
  };

  let body;
  if (page === 'officer' && right) {
    body = (
      <section className="officer-card">
        <button className="back-btn" onClick={() => history.back()}><Icon name="back" /> {t.back}</button>
        <p lang="ur" dir="rtl" className="officer-quote">{right.sayToOfficer.ur}</p>
        <p lang="en" dir="ltr" className="officer-quote">{right.sayToOfficer.en}</p>
        <h3>{refText(right)}</h3>
        <p lang="en" dir="ltr" style={{ fontSize: '0.95rem', color: 'var(--muted)' }}>{right.officialText}</p>
        {right.exceptions.map((e, i) => <p key={i} style={{ fontSize: '0.9rem' }}>{e[lang]}</p>)}
        <div className="badges" style={{ marginTop: 12 }}>{statusBadge(right)}</div>
      </section>
    );
  } else if (page === 'r' && right) {
    const isSaved = saved.includes(right.id);
    body = (
      <article>
        <button className="back-btn" onClick={() => history.back()}><Icon name="back" /> {t.back}</button>
        <div className="detail-header">
          <h2>{right.title[lang]}</h2>
          <div className="badges">
            <span className={`badge kind ${right.kind === 'constitutional' ? 'const' : ''}`}>
              {right.kind === 'constitutional' ? t.constitutional : t.deptSpecific}
            </span>
            <span className="badge"><bdi dir="ltr">{right.jurisdictions.join(', ')}</bdi></span>
            {statusBadge(right)}
          </div>
          <div className="detail-actions">
            <button className="btn-primary" onClick={() => { location.hash = `#/officer/${right.id}`; }}>
              <Icon name="shield" /> {t.officer}
            </button>
            <button className="btn-secondary" aria-pressed={isSaved} onClick={() => toggleSave(right.id)}>
              <Icon name="bookmark" /> {isSaved ? t.unsave : t.save}
            </button>
          </div>
        </div>

        <section className="detail-section">
          <h3>{t.secRight}</h3>
          <p>{right.summary[lang]}</p>
        </section>

        <section className="detail-section">
          <h3>{t.secMeaning}</h3>
          <p>{right.guidance[lang]}</p>
        </section>

        <section className="detail-section">
          <h3>{t.secDo}</h3>
          <p style={{ marginBottom: 8 }}><strong>{t.ex}:</strong></p>
          {right.exceptions.length ? right.exceptions.map((e, i) => <p key={i} style={{ marginBottom: 6 }}>{e[lang]}</p>) : <p>{t.none}</p>}
          <p style={{ marginTop: 10 }}>
            <strong>{t.complaint}:</strong>{' '}
            {right.complaint ? <a href={right.complaint.url} target="_blank" rel="noreferrer">{right.complaint.name[lang]}</a> : t.noComplaint}
          </p>
        </section>

        <section className="detail-section">
          <h3>{t.secSay}</h3>
          <blockquote className="say-box">{right.sayToOfficer[lang]}</blockquote>
        </section>

        <section className="detail-section">
          <h3>{t.secLaw}</h3>
          <p style={{ fontWeight: 700, marginBottom: 6 }}>{refText(right)}</p>
          <p lang="en" dir="ltr" style={{ fontSize: '0.92rem', color: 'var(--muted)' }}>{right.officialText}</p>
        </section>

        <section className="detail-section">
          <h3>{t.secSource}</h3>
          <p>{right.source.title} — {right.source.publisher}</p>
          <p style={{ fontSize: '0.85rem', color: 'var(--muted)', marginTop: 4 }}>
            {t.checked}: <bdi dir="ltr">{right.lastVerified}</bdi> · <bdi dir="ltr">{right.jurisdictions.join(', ')}</bdi>
          </p>
          <p style={{ marginTop: 8 }}><a href={right.source.url} target="_blank" rel="noreferrer">{t.src}</a></p>
          {right.amendment && <p style={{ marginTop: 4 }}><a href={right.amendment.url} target="_blank" rel="noreferrer">{t.gazette}</a></p>}
        </section>
      </article>
    );
  } else if (page === 'browse') {
    const kind = a as 'institutions' | 'situations' | 'categories';
    if (a === 'articles') {
      body = (
        <>
          <button className="back-btn" onClick={() => history.back()}><Icon name="back" /> {t.back}</button>
          <div className="section-head"><h2>{t.articles}</h2></div>
          {renderRightCards(byArticle, t.empty)}
        </>
      );
    } else if (b && labels[kind]?.[b]) {
      const items = kind === 'institutions'
        ? rightsFor(rights, b)
        : rights.filter(r => kind === 'categories' ? r.category === b : r.situations.includes(b));
      body = (
        <>
          <button className="back-btn" onClick={() => history.back()}><Icon name="back" /> {t.back}</button>
          <div className="section-head"><h2>{label(kind, b)}</h2></div>
          {kind === 'institutions' && <p style={{ fontSize: '0.86rem', color: 'var(--muted)', margin: '0 0 12px' }}>{t.gap}</p>}
          {renderRightCards(items, t.empty)}
        </>
      );
    } else {
      body = (
        <>
          <a className="saved-banner" href="#/browse/articles" style={{ marginTop: 0 }}>
            <strong>{t.articles}</strong>
            <span className="badge ok">{byArticle.length}</span>
          </a>
          <div className="section-head"><h2>{t.institutions}</h2></div>
          <div className="dept-grid">
            {Object.keys(labels.institutions).map(id => (
              <a className="dept-card" key={id} href={`#/browse/institutions/${id}`}>
                <span className="dept-icon"><Icon name="dept" /></span>
                <strong>{label('institutions', id)}</strong>
              </a>
            ))}
          </div>
          {(['situations', 'categories'] as const).map(k => (
            <section key={k}>
              <div className="section-head"><h2>{t[k]}</h2></div>
              <div className="chips">
                {Object.keys(labels[k]).map(id => (
                  <a className="chip" key={id} href={`#/browse/${k}/${id}`}>{label(k, id)}</a>
                ))}
              </div>
            </section>
          ))}
        </>
      );
    }
  } else if (page === 'saved') {
    const savedItems = rights.filter(r => saved.includes(r.id));
    body = (
      <>
        <div className="section-head"><h2>{t.saved}</h2></div>
        {renderRightCards(savedItems, t.noSaved, true)}
      </>
    );
  } else if (page === 'about') {
    const sources = [...new Map(rights.map(r => [r.source.url, r.source])).values()];
    body = (
      <>
        <section className="about-card">
          <div className="about-profile">
            <img className="about-avatar" src={unclePortrait} alt={t.initiativeName} />
            <div>
              <h2 style={{ margin: 0, fontSize: '1.15rem' }}>{t.initiativeName}</h2>
              <p style={{ margin: '2px 0 0', fontSize: '0.88rem', color: 'var(--muted)' }}>{t.initiativeRole}</p>
              <span className="badge kind" style={{ marginTop: 6 }}>{t.initiativeSub}</span>
            </div>
          </div>
          <p style={{ margin: 0, fontSize: '0.94rem' }}>{t.aboutBio}</p>
        </section>

        <section className="about-card">
          <h2 style={{ margin: '0 0 8px', fontSize: '1.1rem' }}>{t.aboutIntroTitle}</h2>
          <p style={{ margin: 0, fontSize: '0.94rem' }}>{t.aboutIntro}</p>
        </section>

        <section className="about-card">
          <h2 style={{ margin: '0 0 8px', fontSize: '1.1rem' }}>{t.aboutSourcesTitle}</h2>
          {sources.map(s => (
            <div className="source-item" key={s.url} lang="en" dir="ltr">
              <a href={s.url} target="_blank" rel="noreferrer" style={{ fontWeight: 600 }}>{s.title}</a>
              <div style={{ color: 'var(--muted)', fontSize: '0.82rem' }}>{s.publisher} {s.editionDate ?? ''}</div>
            </div>
          ))}
        </section>
      </>
    );
  } else {
    /* Home Screen */
    body = (
      <>
        <section className="hero">
          <div className="hero-brand">
            <AppLogo size={46} />
            <div>
              <h1>{t.name}</h1>
              <p>{t.tag}</p>
            </div>
          </div>
          <div className="search-box">
            <span className="search-icon"><Icon name="search" /></span>
            <input
              className="search-input"
              type="search"
              value={q}
              onChange={e => setQ(e.target.value)}
              placeholder={t.find}
              aria-label={t.find}
            />
          </div>
        </section>

        {q.trim() ? (
          renderSearchResults()
        ) : (
          <>
            <div className="section-head">
              <h2>{t.popularDepts}</h2>
              <a className="section-link" href="#/browse">{t.seeAll}</a>
            </div>
            <div className="dept-grid">
              {POPULAR_DEPTS.map(id => (
                <a className="dept-card" key={id} href={`#/browse/institutions/${id}`}>
                  <span className="dept-icon"><Icon name="dept" /></span>
                  <strong>{label('institutions', id)}</strong>
                </a>
              ))}
            </div>

            <div className="section-head">
              <h2>{t.commonSituations}</h2>
            </div>
            <div className="chips">
              {Object.keys(labels.situations).map(id => (
                <a className="chip" key={id} href={`#/browse/situations/${id}`}>
                  {label('situations', id)}
                </a>
              ))}
            </div>

            <a className="saved-banner" href="#/saved">
              <div>
                <strong>{t.savedShortcut}</strong>
                <div style={{ fontSize: '0.84rem', color: 'var(--muted)' }}>{t.savedCount(saved.length)}</div>
              </div>
              <Icon name="bookmark" />
            </a>
          </>
        )}
      </>
    );
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="profile-pill" href="#/about">
          <img className="profile-avatar" src={unclePortrait} alt={t.initiativeName} />
          <div className="profile-meta">
            <span className="profile-name">{t.initiativeName}</span>
            <span className="profile-sub">{t.initiativeSub}</span>
          </div>
        </a>
        <button className="lang-btn" lang={lang === 'en' ? 'ur' : 'en'} onClick={() => setLang(lang === 'en' ? 'ur' : 'en')}>
          {t.other}
        </button>
      </header>

      <main>{body}</main>
      <footer className="disclaimer">{t.note}</footer>

      <nav className="bottom-nav" aria-label="Main navigation">
        {([
          ['', t.home, 'home'],
          ['browse', t.browse, 'browse'],
          ['saved', t.saved, 'saved'],
          ['about', t.about, 'about']
        ] as const).map(([p, name, icon]) => (
          <a key={p} href={`#/${p}`} aria-current={page === p ? 'page' : undefined}>
            <Icon name={icon} />
            <span>{name}</span>
          </a>
        ))}
      </nav>
    </div>
  );
}

createRoot(document.getElementById('root')!).render(<App />);
