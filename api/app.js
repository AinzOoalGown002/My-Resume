const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const admin = require('firebase-admin');

/* =========================================================
   CONFIGURAÇÕES PRIVADAS (RODAM SOMENTE NO SERVIDOR)
   ========================================================= */
const ADMIN_EMAIL = 'bruno.rodrigues.00216@gmail.com';

const CREATOR_ADMINS = [
  { fullName: 'Bruno Rodrigues', email: 'bruno.nakano.002@gmail.com' },
  { fullName: 'Letícia Regina Pinheiro', email: 'Leticiavidotop24@gmail.com' }
];

const CREATOR_PHOTO_FILES = [
  'b64_foto_1.jpg',
  'b64_foto_2.jpg',
  'b64_foto_3.jpg',
  'b64_foto_4.jpg',
  'b64_foto_5.jpg',
  'b64_foto_6.jpg',
  'b64_foto_7.jpg'
];

const ADMIN_ASSETS = {
  icon: 'especial_icon.jpg',
  image: 'nosso_preciso_futuro.jpg'
};

const COLLECTIONS = {
  PENDING: 'pending_users',
  APPROVED: 'approved_users',
  RESUMES: 'resumes'
};

const MAX_RESUMES_PER_USER = 20;
const MAX_USER_DOC_BYTES = 500 * 1024; // 500 KB por conta

/* =========================================================
   INICIALIZAÇÃO DO FIREBASE ADMIN (PRIVADO)
   ========================================================= */
let dbInstance = null;

function getDb() {
  if (dbInstance) return dbInstance;

  if (!admin.apps.length) {
    const raw = process.env.FIREBASE_SERVICE_ACCOUNT;
    if (!raw) {
      throw new Error('Variável FIREBASE_SERVICE_ACCOUNT não configurada na Vercel.');
    }
    const creds = JSON.parse(raw);
    if (creds.private_key) {
      creds.private_key = creds.private_key.replace(/\\n/g, '\n');
    }
    admin.initializeApp({
      credential: admin.credential.cert(creds)
    });
  }

  dbInstance = admin.firestore();
  return dbInstance;
}

/* =========================================================
   UTILITÁRIOS DE SEGURANÇA, ARQUIVOS PRIVADOS E E-MAIL
   ========================================================= */
function normalizeEmail(email) {
  return String(email || '').trim().toLowerCase();
}

function findCreatorAdmin(email) {
  const target = normalizeEmail(email);
  return CREATOR_ADMINS.find((a) => normalizeEmail(a.email) === target) || null;
}

function isCreatorAdmin(email) {
  return Boolean(findCreatorAdmin(email));
}

function safeEqual(a, b) {
  const bufA = Buffer.from(String(a || ''));
  const bufB = Buffer.from(String(b || ''));
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function getSigningSecret() {
  const secret = process.env.SESSION_SECRET || process.env.ADMIN_PASSWORD;
  if (!secret) {
    throw new Error('Variável ADMIN_PASSWORD não configurada na Vercel.');
  }
  return secret;
}

function signToken(payload) {
  const data = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSigningSecret())
    .update(data)
    .digest('base64url');
  return `${data}.${sig}`;
}

function verifyToken(token) {
  if (!token || typeof token !== 'string' || !token.includes('.')) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;

  const [data, sig] = parts;
  const expected = crypto
    .createHmac('sha256', getSigningSecret())
    .update(data)
    .digest('base64url');

  if (!safeEqual(sig, expected)) return null;

  try {
    const payload = JSON.parse(Buffer.from(data, 'base64url').toString('utf8'));
    if (payload.exp && Date.now() > payload.exp) return null;
    return payload;
  } catch {
    return null;
  }
}

function extractBearerToken(req) {
  const auth = String(req.headers.authorization || '');
  return auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
}

function parseBody(req) {
  if (!req.body) return {};
  if (typeof req.body === 'string') {
    try {
      return JSON.parse(req.body);
    } catch {
      return {};
    }
  }
  return req.body;
}

function getQueryParam(req, name) {
  if (req.query && req.query[name] !== undefined) {
    return String(req.query[name]);
  }
  try {
    const url = new URL(req.url, 'http://localhost');
    return url.searchParams.get(name) || '';
  } catch {
    return '';
  }
}

function findPrivateFile(targetName) {
  const candidateDirs = [
    path.join(process.cwd(), 'api', '_private'),
    path.join(__dirname, '_private'),
    path.join(process.cwd(), '_private')
  ];

  const targetLower = String(targetName || '').toLowerCase();
  const targetBase = targetLower.replace(/\.[^.]+$/, '');

  for (const dir of candidateDirs) {
    if (!fs.existsSync(dir)) continue;

    const exactPath = path.join(dir, targetName);
    if (fs.existsSync(exactPath)) return exactPath;

    try {
      const files = fs.readdirSync(dir);
      const exactCaseInsensitive = files.find((f) => f.toLowerCase() === targetLower);
      if (exactCaseInsensitive) return path.join(dir, exactCaseInsensitive);

      const sameBase = files.find((f) => f.toLowerCase().replace(/\.[^.]+$/, '') === targetBase);
      if (sameBase) return path.join(dir, sameBase);
    } catch {
      // Continua procurando no próximo diretório
    }
  }

  return null;
}

function getMimeType(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  if (ext === '.png') return 'image/png';
  if (ext === '.webp') return 'image/webp';
  if (ext === '.gif') return 'image/gif';
  if (ext === '.svg') return 'image/svg+xml';
  return 'image/jpeg';
}

function sendPrivateImage(res, fileName, isPublic = false) {
  const filePath = findPrivateFile(fileName);
  if (!filePath) {
    return res.status(404).json({ error: `Imagem não encontrada: ${fileName}` });
  }
  const buffer = fs.readFileSync(filePath);
  res.setHeader('Content-Type', getMimeType(filePath));
  res.setHeader('Cache-Control', isPublic ? 'public, max-age=3600' : 'private, no-store');
  return res.status(200).send(buffer);
}

function buildDecisionEmail(user, accepted) {
  const lang = ['en', 'pt', 'it'].includes(user.lang) ? user.lang : 'en';
  const name = user.fullName || '';

  const templates = {
    en: {
      accepted: {
        subject: 'Registration Approved! Your access to B64 & L64 is now active',
        message:
          `Hello, ${name}!\n\n` +
          `Great news: your registration has been approved by B64 & L64!\n` +
          `You can now access the website using your name and email to create, update, and download your resumes whenever you need.\n\n` +
          `Welcome aboard!\n` +
          `B64 & L64`
      },
      rejected: {
        subject: 'Update on your B64 & L64 access request',
        message:
          `Hello, ${name}.\n\n` +
          `Thank you very much for your interest in joining our resume platform.\n` +
          `At this moment, your login request was declined and access could not be granted.\n\n` +
          `Please don't be discouraged! If you are truly interested and would like to appeal this decision, feel completely free to send me an email telling me a little bit about yourself and why I should approve your registration. I will read your message with great care and attention to decide whether to reconsider!\n\n` +
          `My contact email: ${ADMIN_EMAIL}\n\n` +
          `Warm regards,\n` +
          `B64 & L64`
      }
    },
    pt: {
      accepted: {
        subject: 'Cadastro Aceito! Seu acesso ao B64 & L64 foi liberado',
        message:
          `Olá, ${name}!\n\n` +
          `Temos uma ótima notícia: o seu cadastro foi aceito por B64 & L64!\n` +
          `Você já pode acessar o site usando o seu nome e e-mail para criar, atualizar e baixar seus currículos sempre que precisar.\n\n` +
          `Seja muito bem-vindo(a)!\n` +
          `B64 & L64`
      },
      rejected: {
        subject: 'Sobre sua solicitação de acesso ao B64 & L64',
        message:
          `Olá, ${name}.\n\n` +
          `Agradecemos muito o seu interesse em fazer parte da nossa plataforma de currículos.\n` +
          `No momento, o seu login foi recusado e o acesso não pôde ser liberado.\n\n` +
          `Mas não desanime! Se você realmente tiver interesse e quiser recorrer dessa decisão, fique totalmente à vontade para me mandar um e-mail contando um pouquinho sobre você e explicando por que eu deveria aceitar o seu cadastro. Vou ler sua mensagem com muita atenção e carinho para decidir se volto atrás!\n\n` +
          `Meu e-mail para contato: ${ADMIN_EMAIL}\n\n` +
          `Um grande abraço,\n` +
          `B64 & L64`
      }
    },
    it: {
      accepted: {
        subject: 'Registrazione Approvata! Il tuo accesso a B64 & L64 è ora attivo',
        message:
          `Ciao, ${name}!\n\n` +
          `Abbiamo un’ottima notizia: la tua registrazione è stata approvata da B64 & L64!\n` +
          `Ora puoi accedere al sito utilizzando il tuo nome e la tua email per creare, aggiornare e scaricare i tuoi curriculum ogni volta che vuoi.\n\n` +
          `Benvenuto/a a bordo!\n` +
          `B64 & L64`
      },
      rejected: {
        subject: 'Aggiornamento sulla tua richiesta di accesso a B64 & L64',
        message:
          `Ciao, ${name}.\n\n` +
          `Ti ringraziamo molto per l’interesse dimostrato verso la nostra piattaforma di curriculum.\n` +
          `Al momento, la tua richiesta di accesso è stata rifiutata e non è stato possibile abilitare il tuo account.\n\n` +
          `Ma non scoraggiarti! Se sei davvero interessato/a e desideri fare ricorso contro questa decisione, sentiti completamente libero/a di inviarmi un’email raccontandomi un po’ di te e spiegandomi perché dovrei accettare la tua registrazione. Leggerò il tuo messaggio con grande attenzione e piacere per valutare se tornare indietro sulla mia decisione!\n\n` +
          `La mia email di contatto: ${ADMIN_EMAIL}\n\n` +
          `Un caro saluto,\n` +
          `B64 & L64`
      }
    }
  };

  const chosen = accepted ? templates[lang].accepted : templates[lang].rejected;
  return {
    email: user.email,
    langCode: lang.toUpperCase(),
    subject: chosen.subject,
    message: chosen.message
  };
}

async function isEmailAuthorized(db, email) {
  const norm = normalizeEmail(email);
  if (!norm) return false;
  if (isCreatorAdmin(norm)) return true;
  const snap = await db.collection(COLLECTIONS.APPROVED).doc(norm).get();
  return snap.exists;
}

/* =========================================================
   ROTEADOR PRINCIPAL (/api/app)
   ========================================================= */
module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'private, no-store');

  try {
    /* ---------- GET: IDIOMA POR PAÍS E IMAGENS ---------- */
    if (req.method === 'GET') {
      const action = getQueryParam(req, 'action');

      // Detecção automática de idioma pela geolocalização da Vercel (BR -> pt, IT -> it, resto -> en)
      if (action === 'detect_lang') {
        const country = String(req.headers['x-vercel-ip-country'] || '').trim().toUpperCase();
        let lang = null;
        if (country === 'BR') lang = 'pt';
        else if (country === 'IT') lang = 'it';
        else if (country) lang = 'en';

        return res.status(200).json({ lang, country });
      }

      // Fotos do slideshow "Conheça o belo criador deste site" (liberadas sem precisar de login)
      if (action === 'creator_photo') {
        const idx = parseInt(getQueryParam(req, 'i'), 10);
        if (Number.isNaN(idx) || idx < 0 || idx >= CREATOR_PHOTO_FILES.length) {
          return res.status(400).json({ error: 'Índice inválido.' });
        }
        return sendPrivateImage(res, CREATOR_PHOTO_FILES[idx], true);
      }

      // Imagens secretas do painel de permissões (protegidas por senha de admin)
      if (action === 'admin_asset') {
        const token = extractBearerToken(req);
        const session = verifyToken(token);
        if (!session || session.role !== 'admin') {
          return res.status(401).json({ error: 'Não autorizado.' });
        }
        const fileKey = getQueryParam(req, 'file');
        const fileName = ADMIN_ASSETS[fileKey];
        if (!fileName) {
          return res.status(400).json({ error: 'Arquivo inválido.' });
        }
        return sendPrivateImage(res, fileName, false);
      }

      return res.status(400).json({ error: 'Ação inválida.' });
    }

    /* ---------- POST: LOGIN, CADASTRO, CURRÍCULOS E ADMIN ---------- */
    if (req.method !== 'POST') {
      return res.status(405).json({ error: 'Método não permitido.' });
    }

    const body = parseBody(req);
    const action = String(body.action || '');
    const db = getDb();

    /* --- 1. SOLICITAÇÃO DE CADASTRO --- */
    if (action === 'register') {
      const fullName = String(body.fullName || '').trim().slice(0, 120);
      const rawEmail = String(body.email || '').trim().slice(0, 160);
      const email = normalizeEmail(rawEmail);
      const lang = ['en', 'pt', 'it'].includes(body.lang) ? body.lang : 'en';

      if (!fullName || !email || !email.includes('@')) {
        return res.status(400).json({ error: 'Dados inválidos.' });
      }

      const [approvedSnap, pendingSnap] = await Promise.all([
        db.collection(COLLECTIONS.APPROVED).doc(email).get(),
        db.collection(COLLECTIONS.PENDING).doc(email).get()
      ]);

      if (isCreatorAdmin(email) || approvedSnap.exists) {
        return res.status(200).json({ status: 'already_approved' });
      }

      if (pendingSnap.exists) {
        return res.status(200).json({ status: 'already_pending' });
      }

      await db.collection(COLLECTIONS.PENDING).doc(email).set({
        id: Date.now().toString(),
        fullName,
        email,
        displayEmail: rawEmail,
        lang,
        requestedAt: new Date().toISOString()
      });

      return res.status(200).json({ status: 'created' });
    }

    /* --- 2. LOGIN DO USUÁRIO --- */
    if (action === 'login') {
      const fullName = String(body.fullName || '').trim().slice(0, 120);
      const rawEmail = String(body.email || '').trim().slice(0, 160);
      const email = normalizeEmail(rawEmail);

      if (!email) {
        return res.status(400).json({ error: 'E-mail inválido.' });
      }

      const creator = findCreatorAdmin(email);
      if (creator) {
        const user = {
          fullName: fullName || creator.fullName,
          email: normalizeEmail(creator.email),
          displayEmail: creator.email,
          isAdmin: true
        };
        const token = signToken({
          role: 'user',
          email: user.email,
          isAdmin: true,
          exp: Date.now() + 30 * 24 * 60 * 60 * 1000
        });
        return res.status(200).json({
          status: 'ok',
          user,
          token,
          creatorPhotosCount: CREATOR_PHOTO_FILES.length
        });
      }

      const [approvedSnap, pendingSnap] = await Promise.all([
        db.collection(COLLECTIONS.APPROVED).doc(email).get(),
        db.collection(COLLECTIONS.PENDING).doc(email).get()
      ]);

      if (approvedSnap.exists) {
        const matched = approvedSnap.data() || {};
        const user = {
          fullName: fullName || matched.fullName || email,
          email,
          displayEmail: matched.displayEmail || rawEmail || email,
          isAdmin: false
        };
        const token = signToken({
          role: 'user',
          email: user.email,
          isAdmin: false,
          exp: Date.now() + 30 * 24 * 60 * 60 * 1000
        });
        return res.status(200).json({
          status: 'ok',
          user,
          token,
          creatorPhotosCount: CREATOR_PHOTO_FILES.length
        });
      }

      if (pendingSnap.exists) {
        return res.status(200).json({ status: 'pending' });
      }

      return res.status(200).json({ status: 'not_found' });
    }

    /* --- 3. CURRÍCULOS DO USUÁRIO LOGADO --- */
    if (action === 'get_resumes' || action === 'save_resumes') {
      const session = verifyToken(extractBearerToken(req));
      if (!session || session.role !== 'user' || !session.email) {
        return res.status(401).json({ error: 'Sessão expirada.' });
      }

      const email = normalizeEmail(session.email);
      const allowed = await isEmailAuthorized(db, email);
      if (!allowed) {
        return res.status(403).json({ error: 'Acesso removido.' });
      }

      const ref = db.collection(COLLECTIONS.RESUMES).doc(email);

      if (action === 'get_resumes') {
        const snap = await ref.get();
        const items = snap.exists && Array.isArray(snap.data().items) ? snap.data().items : [];
        return res.status(200).json({
          items,
          maxResumes: MAX_RESUMES_PER_USER,
          creatorPhotosCount: CREATOR_PHOTO_FILES.length
        });
      }

      if (action === 'save_resumes') {
        const items = Array.isArray(body.items) ? body.items : null;
        if (!items) {
          return res.status(400).json({ error: 'Lista de currículos inválida.' });
        }

        const existingSnap = await ref.get();
        const existingCount =
          existingSnap.exists && Array.isArray(existingSnap.data().items)
            ? existingSnap.data().items.length
            : 0;

        if (items.length > MAX_RESUMES_PER_USER && items.length >= existingCount) {
          return res.status(400).json({
            code: 'MAX_RESUMES',
            max: MAX_RESUMES_PER_USER,
            error: `Limite máximo de ${MAX_RESUMES_PER_USER} currículos atingido.`
          });
        }

        const serialized = JSON.stringify(items);
        if (Buffer.byteLength(serialized, 'utf8') > MAX_USER_DOC_BYTES) {
          return res.status(400).json({
            code: 'MAX_SIZE',
            error: 'Limite de armazenamento da conta atingido. Exclua versões antigas.'
          });
        }

        await ref.set({
          email,
          items: JSON.parse(serialized),
          updatedAt: new Date().toISOString()
        });

        return res.status(200).json({ ok: true });
      }
    }

    /* --- 4. LOGIN DO PAINEL ADMINISTRATIVO --- */
    if (action === 'admin_login') {
      const adminPassword = process.env.ADMIN_PASSWORD;
      if (!adminPassword) {
        return res.status(500).json({ error: 'ADMIN_PASSWORD não configurada na Vercel.' });
      }

      if (!safeEqual(body.password, adminPassword)) {
        return res.status(401).json({ ok: false, error: 'Senha incorreta.' });
      }

      const token = signToken({
        role: 'admin',
        exp: Date.now() + 12 * 60 * 60 * 1000
      });

      return res.status(200).json({ ok: true, token });
    }

    /* --- 5. ROTAS PROTEGIDAS DO PAINEL ADMIN --- */
    if (action.startsWith('admin_')) {
      const session = verifyToken(extractBearerToken(req));
      if (!session || session.role !== 'admin') {
        return res.status(401).json({ error: 'Sessão administrativa inválida ou expirada.' });
      }

      if (action === 'admin_list') {
        const [pendingSnap, approvedSnap, resumesSnap] = await Promise.all([
          db.collection(COLLECTIONS.PENDING).get(),
          db.collection(COLLECTIONS.APPROVED).get(),
          db.collection(COLLECTIONS.RESUMES).get()
        ]);

        const usageMap = {};
        resumesSnap.docs.forEach((docSnap) => {
          const data = docSnap.data() || {};
          const items = Array.isArray(data.items) ? data.items : [];
          usageMap[normalizeEmail(docSnap.id)] = {
            resumeCount: items.length,
            resumeBytes: Buffer.byteLength(JSON.stringify(items), 'utf8')
          };
        });

        const enrichUsage = (email) => {
          const stats = usageMap[normalizeEmail(email)] || { resumeCount: 0, resumeBytes: 0 };
          return {
            resumeCount: stats.resumeCount,
            resumeBytes: stats.resumeBytes
          };
        };

        const creators = CREATOR_ADMINS.map((a) => ({
          fullName: a.fullName,
          email: a.email,
          ...enrichUsage(a.email)
        }));

        const pending = pendingSnap.docs
          .map((d) => d.data())
          .filter((u) => u && !isCreatorAdmin(u.email))
          .sort((a, b) => String(a.requestedAt || '').localeCompare(String(b.requestedAt || '')));

        const approved = approvedSnap.docs
          .map((d) => d.data())
          .filter((u) => u && !isCreatorAdmin(u.email))
          .map((u) => ({ ...u, ...enrichUsage(u.email) }))
          .sort((a, b) => String(a.approvedAt || '').localeCompare(String(b.approvedAt || '')));

        return res.status(200).json({
          creators,
          pending,
          approved,
          maxResumes: MAX_RESUMES_PER_USER,
          maxBytes: MAX_USER_DOC_BYTES
        });
      }

      if (action === 'admin_approve') {
        const email = normalizeEmail(body.email);
        if (!email) return res.status(400).json({ error: 'E-mail inválido.' });

        const pendingRef = db.collection(COLLECTIONS.PENDING).doc(email);
        const pendingSnap = await pendingRef.get();
        const user = pendingSnap.exists
          ? pendingSnap.data()
          : { fullName: body.fullName || '', email, displayEmail: body.displayEmail || email, lang: body.lang || 'en' };

        await db.collection(COLLECTIONS.APPROVED).doc(email).set({
          fullName: user.fullName || '',
          email,
          displayEmail: user.displayEmail || email,
          lang: user.lang || 'en',
          approvedAt: new Date().toISOString()
        });
        await pendingRef.delete();

        return res.status(200).json({
          ok: true,
          emailData: buildDecisionEmail(user, true)
        });
      }

      if (action === 'admin_reject') {
        const email = normalizeEmail(body.email);
        if (!email) return res.status(400).json({ error: 'E-mail inválido.' });

        const pendingRef = db.collection(COLLECTIONS.PENDING).doc(email);
        const pendingSnap = await pendingRef.get();
        const user = pendingSnap.exists
          ? pendingSnap.data()
          : { fullName: body.fullName || '', email, displayEmail: body.displayEmail || email, lang: body.lang || 'en' };

        await pendingRef.delete();

        return res.status(200).json({
          ok: true,
          emailData: buildDecisionEmail(user, false)
        });
      }

      if (action === 'admin_remove') {
        const email = normalizeEmail(body.email);
        if (!email || isCreatorAdmin(email)) {
          return res.status(400).json({ error: 'Operação não permitida.' });
        }
        await db.collection(COLLECTIONS.APPROVED).doc(email).delete();
        return res.status(200).json({ ok: true });
      }
    }

    return res.status(400).json({ error: 'Ação desconhecida.' });
  } catch (err) {
    console.error('Erro em /api/app:', err);
    return res.status(500).json({ error: 'Erro interno no servidor.' });
  }
};