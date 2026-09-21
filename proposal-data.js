/* ============================================================
   Shared between builder.html and proposal.html.

   A proposal is a plain object. It travels inside the link itself
   (base64url in the hash), so there is no server, no database and
   nothing to deploy when Nik sends a new offer.
   ============================================================ */

const PROPOSAL_VERSION = 1;

/* Ready-made blocks — the parts that repeat in every offer. */
const STD_BLOCKS = {
  included: {
    label: 'מה כלול בכל ריל',
    render: {
      title: 'מה כלול בכל ריל',
      checks: [
        'ניקוי ושיפור סאונד',
        'מוזיקת רקע ואפקטים',
        'עריכת צבע',
        'בירולים (B-Roll)',
        'קאטים ומעברים',
        'כתוביות',
        'עד 3 סבבי תיקונים',
      ],
    },
  },
  broll: {
    label: 'הסבר בירול (B-Roll)',
    render: {
      title: 'B-Roll — מה זה בפועל',
      lead: 'חומר ויזואלי קצר שמוכנס מעל או בין הצילום הראשי, כדי לחזק את מה שנאמר בלי לשבור את הזרימה — למשל טקסט על המסך, תמונה רלוונטית או קליפ קצר — ואז חזרה לצילום הראשי.',
      caption: 'תוספת שתומכת בדיבור מול המצלמה — לא תחליף לו.',
      track: [
        { kind: 'צילום ראשי', text: 'מדברים מול המצלמה' },
        { kind: 'בירול', text: 'טקסט על המסך, תמונה או קליפ קצר', highlight: true },
        { kind: 'צילום ראשי', text: 'חזרה לצילום' },
      ],
    },
  },
  process: {
    label: 'תהליך העבודה',
    render: {
      title: 'מהצילום ועד הקובץ הסופי',
      steps: [
        { title: 'העברת חומר גלם', text: 'לתיקיית Google Drive משותפת, מיד אחרי הצילום. קבצים כבדים במיוחד — ב-WeTransfer.' },
        { title: 'טיוטה ראשונה', text: 'עד יומיים עסקים מרגע קבלת החומר.' },
        { title: 'הערות ב-Frame.io', text: 'ישירות על ציר הזמן, מהטלפון או מהדפדפן — בלי התקנה.' },
        { title: 'תיקונים', text: 'כל סבב מוחזר תוך 48 שעות. עד 3 סבבים כלולים.' },
        { title: 'קובץ סופי', text: 'נשלח מוכן להעלאה, מיד אחרי האישור.' },
      ],
    },
  },
  gear: {
    label: 'המלצת ציוד',
    render: {
      title: 'המלצת ציוד',
      lead: 'לא כלול במחיר — לפי בקשה אשלח קישורים ותמונות למוצרים ספציפיים.',
      cards: [
        { title: 'טלפון', text: 'iPhone 15 / 16 / 17 — חדש מ-2,200 ₪' },
        { title: 'מיקרופון Lavalier', text: 'DJI Mic · 500–700 ₪' },
        { title: 'טבעת תאורה', text: '100–250 ₪' },
        { title: 'מעמד לטלפון', text: '80–150 ₪' },
      ],
    },
  },
};

/* A starter offer, so a new proposal is never a blank page. */
function defaultProposal() {
  const today = new Date();
  const date = `${String(today.getDate()).padStart(2, '0')}.${String(today.getMonth() + 1).padStart(2, '0')}.${today.getFullYear()}`;
  return {
    v: PROPOSAL_VERSION,
    client: '',
    title: 'הצעת שירות — עריכת וידאו',
    subtitle: '',
    date,
    intro: '',
    blocks: [
      {
        k: 'item',
        t: 'ריל בודד',
        p: '150 ₪',
        u: 'לריל',
        d: 'עריכה מלאה, מוכן להעלאה.',
        f: ['ניקוי סאונד, מוזיקה ואפקטים', 'כתוביות ועריכת צבע', 'עד 3 סבבי תיקונים'],
        n: '',
        hl: false,
      },
      {
        k: 'item',
        t: 'חבילה שבועית',
        p: '600 ₪',
        u: 'לשבוע · 4 רילסים',
        d: '4 רילסים ערוכים במלואם, בניהול פרויקט Frame.io קבוע.',
        f: ['קצב שבועי מסודר מראש', 'תשלום בסוף כל שבוע לפי מה שנמסר'],
        n: '≈ 2,400–2,550 ₪ לחודש.',
        hl: true,
      },
      {
        k: 'item',
        t: 'משיכת רילסים מחומר ארוך',
        p: '80 ₪',
        u: 'לשעת עבודה',
        d: 'מעבר על הרצאה או שיעור, איתור הרגעים החזקים וחיתוך גס.',
        f: ['רשימת מועמדים לאישור לפני עריכה מלאה'],
        n: '',
        hl: false,
      },
      { k: 'std', id: 'included' },
      { k: 'std', id: 'process' },
    ],
    summary: true,
    clientPage: '',
    whatsapp: '972584226979',
    closing: 'נתחיל?',
  };
}

function emptyBlock(kind) {
  if (kind === 'item') return { k: 'item', t: '', p: '', u: '', d: '', f: [], n: '', hl: false };
  if (kind === 'text') return { k: 'text', t: '', body: '', n: '' };
  return { k: 'std', id: kind };
}

/* ---------- Link encoding ---------- */

function encodeProposal(data) {
  const json = JSON.stringify(data);
  const bytes = new TextEncoder().encode(json);
  let binary = '';
  bytes.forEach((b) => { binary += String.fromCharCode(b); });
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function decodeProposal(encoded) {
  const base64 = encoded.replace(/-/g, '+').replace(/_/g, '/');
  const binary = atob(base64);
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  const data = JSON.parse(new TextDecoder().decode(bytes));
  if (!data || typeof data !== 'object') throw new Error('bad proposal');
  data.blocks = Array.isArray(data.blocks) ? data.blocks : [];
  return data;
}

function proposalUrl(data, base) {
  const origin = base || (location.origin + location.pathname.replace(/[^/]*$/, ''));
  return `${origin}proposal.html#p=${encodeProposal(data)}`;
}

/* ---------- Small helpers ---------- */

function safeUrl(value) {
  const url = String(value == null ? '' : value).trim();
  return /^https?:\/\//i.test(url) ? url : '';
}

function digitsOnly(value) {
  return String(value == null ? '' : value).replace(/\D/g, '');
}

function linesToList(text) {
  return String(text == null ? '' : text)
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
}
