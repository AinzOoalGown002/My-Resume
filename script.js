/* =========================================================
   CONFIGURAÇÕES PRINCIPAIS — EDITE AQUI SE PRECISAR
   ========================================================= */
const CONFIG = {
  // E-mail exibido na mensagem de recurso quando alguém é recusado
  ADMIN_EMAIL: 'bruno.rodrigues.00216@gmail.com',

  // Senha para abrir a página permissoes.html
  ADMIN_PASSWORD: 'Tohru_002*',

  // Criadores e Administradores pré-cadastrados (acesso permanente, não podem ser removidos)
  CREATOR_ADMINS: [
    { fullName: 'Bruno Rodrigues', email: 'bruno.nakano.002@gmail.com' },
    { fullName: 'Letícia Regina Pinheiro', email: 'Leticiavidotop24@gmail.com' }
  ],

  // Fotos do slideshow do botão "Conheça o belo criador deste site"
  CREATOR_PHOTOS: [
    'img/b64_foto_1.jpg',
    'img/b64_foto_2.jpg',
    'img/b64_foto_3.jpg',
    'img/b64_foto_4.jpg',
    'img/b64_foto_5.jpg',
    'img/b64_foto_6.jpg',
    'img/b64_foto_7.jpg'
  ],

  // Imagens do botão circular e da tela cheia em permissoes.html
  ADMIN_SECRET_ICON: 'img/especial_icon.jpg',
  ADMIN_SECRET_IMAGE: 'img/nosso_preciso_futuro.jpg',

  // Configuração do Firebase (Banco na nuvem)
  FIREBASE: {
    apiKey: 'AIzaSyB22LojpR7XYGNqvgu_h8eZJ6u6hZhWcgg',
    authDomain: 'b64-l64-resume.firebaseapp.com',
    projectId: 'b64-l64-resume',
    storageBucket: 'b64-l64-resume.firebasestorage.app',
    messagingSenderId: '602882109441',
    appId: '1:602882109441:web:2ee222a66f350b988f5000'
  },

  // Opcional: para envio 100% automático de e-mail sem abrir seu aplicativo de e-mail
  EMAILJS: {
    enabled: false,
    publicKey: 'SUA_PUBLIC_KEY',
    serviceId: 'SEU_SERVICE_ID',
    templateId: 'SEU_TEMPLATE_ID'
  }
};

/* =========================================================
   CHAVES DE ARMAZENAMENTO LOCAL E COLEÇÕES DO FIRESTORE
   ========================================================= */
const KEYS = {
  PENDING: 'b64_pending_users',
  APPROVED: 'b64_approved_users',
  CURRENT_USER: 'b64_current_user',
  RESUMES: 'b64_resumes_by_email',
  LANG: 'b64_lang',
  ADMIN_SESSION: 'b64_admin_unlocked',
  CLOUD_MIGRATED: 'b64_cloud_migrated_v1'
};

const COLLECTIONS = {
  PENDING: 'pending_users',
  APPROVED: 'approved_users',
  RESUMES: 'resumes'
};

// Escala progressiva de tamanhos de fonte (sobe/desce de 1 em 1 degrau)
const FONT_SIZE_STEPS = [10, 11, 12, 13, 14, 15, 16, 18, 20, 22, 24, 26];

/* =========================================================
   ESTILOS INJETADOS PARA O EDITOR RICO E AVISO DE DATA
   ========================================================= */
function injectRichEditorStyles() {
  if (document.getElementById('b64-rich-editor-styles')) return;
  const style = document.createElement('style');
  style.id = 'b64-rich-editor-styles';
  style.textContent = `
    .balloon-toolbar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px;
      user-select: none;
      -webkit-user-select: none;
    }

    .toolbar-divider {
      width: 1px;
      height: 22px;
      background: rgba(202, 138, 4, 0.35);
      margin: 0 2px;
      flex-shrink: 0;
    }

    .tool-btn.format-btn {
      min-width: 36px;
      padding: 6px 10px;
      justify-content: center;
      font-size: 14px;
      line-height: 1.1;
      touch-action: manipulation;
    }

    .tool-btn.format-btn.active {
      background: #facc15;
      border-color: #ca8a04;
      color: #1f1b16;
      box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.12);
    }

    .font-size-badge {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 32px;
      padding: 4px 6px;
      border-radius: 8px;
      background: rgba(250, 204, 21, 0.22);
      border: 1px solid rgba(202, 138, 4, 0.35);
      color: #5c4b14;
      font-size: 12px;
      font-weight: 700;
      font-variant-numeric: tabular-nums;
      pointer-events: none;
    }

    .balloon-rich-editor {
      width: 100%;
      min-height: 110px;
      padding: 10px 4px;
      border: none;
      outline: none;
      background: transparent;
      color: #1f1b16;
      font-family: inherit;
      font-size: 14px;
      line-height: 1.6;
      white-space: pre-wrap;
      word-break: break-word;
      box-sizing: border-box;
    }

    .balloon-rich-editor.is-empty::before {
      content: attr(data-placeholder);
      color: #9a9183;
      pointer-events: none;
      display: block;
    }

    .balloon-rich-editor b,
    .balloon-rich-editor strong {
      font-weight: 700;
    }

    .date-cursor-hint {
      flex-basis: 100%;
      width: 100%;
      margin: 2px 0 0 0;
      font-size: 12px;
      font-style: italic;
      color: #6b5f49;
      line-height: 1.4;
    }
  `;
  document.head.appendChild(style);
}

/* =========================================================
   CAMADA DE BANCO DE DADOS NA NUVEM (FIREBASE FIRESTORE)
   ========================================================= */
const CLOUD = {
  ready: false,
  db: null,
  api: null
};

async function initCloudDB() {
  if (CLOUD.ready) return true;
  try {
    const [appMod, fsMod] = await Promise.all([
      import('https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js'),
      import('https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js')
    ]);

    const app = appMod.initializeApp(CONFIG.FIREBASE);
    CLOUD.db = fsMod.getFirestore(app);
    CLOUD.api = fsMod;
    CLOUD.ready = true;

    await migrateLocalDataToCloudOnce();
    return true;
  } catch (err) {
    console.error('Erro ao conectar no Firebase Firestore (usando fallback local):', err);
    CLOUD.ready = false;
    return false;
  }
}

function sanitizeForFirestore(obj) {
  return JSON.parse(JSON.stringify(obj));
}

async function cloudGetPendingUsers() {
  if (!CLOUD.ready) return readJSON(KEYS.PENDING, []);
  try {
    const snap = await CLOUD.api.getDocs(CLOUD.api.collection(CLOUD.db, COLLECTIONS.PENDING));
    const list = snap.docs.map((d) => d.data());
    list.sort((a, b) => String(a.requestedAt || '').localeCompare(String(b.requestedAt || '')));
    return list;
  } catch (err) {
    console.error('Erro ao buscar pendentes:', err);
    return readJSON(KEYS.PENDING, []);
  }
}

async function cloudAddPendingUser(user) {
  const email = normalizeEmail(user.email);
  const payload = sanitizeForFirestore({ ...user, email });

  if (CLOUD.ready) {
    await CLOUD.api.setDoc(CLOUD.api.doc(CLOUD.db, COLLECTIONS.PENDING, email), payload);
  } else {
    const pending = readJSON(KEYS.PENDING, []);
    if (!pending.some((u) => normalizeEmail(u.email) === email)) {
      pending.push(payload);
      writeJSON(KEYS.PENDING, pending);
    }
  }
}

async function cloudDeletePendingUser(email) {
  const norm = normalizeEmail(email);
  if (CLOUD.ready) {
    await CLOUD.api.deleteDoc(CLOUD.api.doc(CLOUD.db, COLLECTIONS.PENDING, norm));
  }
  const updated = readJSON(KEYS.PENDING, []).filter((u) => normalizeEmail(u.email) !== norm);
  writeJSON(KEYS.PENDING, updated);
}

async function cloudGetApprovedUsers() {
  if (!CLOUD.ready) return readJSON(KEYS.APPROVED, []);
  try {
    const snap = await CLOUD.api.getDocs(CLOUD.api.collection(CLOUD.db, COLLECTIONS.APPROVED));
    const list = snap.docs.map((d) => d.data());
    list.sort((a, b) => String(a.approvedAt || '').localeCompare(String(b.approvedAt || '')));
    return list;
  } catch (err) {
    console.error('Erro ao buscar aprovados:', err);
    return readJSON(KEYS.APPROVED, []);
  }
}

async function cloudSaveApprovedUser(user) {
  const email = normalizeEmail(user.email);
  const payload = sanitizeForFirestore({ ...user, email });

  if (CLOUD.ready) {
    await CLOUD.api.setDoc(CLOUD.api.doc(CLOUD.db, COLLECTIONS.APPROVED, email), payload);
  } else {
    const approved = readJSON(KEYS.APPROVED, []);
    if (!approved.some((u) => normalizeEmail(u.email) === email)) {
      approved.push(payload);
      writeJSON(KEYS.APPROVED, approved);
    }
  }
}

async function cloudDeleteApprovedUser(email) {
  const norm = normalizeEmail(email);
  if (CLOUD.ready) {
    await CLOUD.api.deleteDoc(CLOUD.api.doc(CLOUD.db, COLLECTIONS.APPROVED, norm));
  }
  const updated = readJSON(KEYS.APPROVED, []).filter((u) => normalizeEmail(u.email) !== norm);
  writeJSON(KEYS.APPROVED, updated);
}

async function cloudGetUserResumes(email) {
  const norm = normalizeEmail(email);
  if (!CLOUD.ready) {
    const map = readJSON(KEYS.RESUMES, {});
    return map[norm] || map[email] || [];
  }
  try {
    const ref = CLOUD.api.doc(CLOUD.db, COLLECTIONS.RESUMES, norm);
    const snap = await CLOUD.api.getDoc(ref);
    if (snap.exists()) {
      const data = snap.data();
      return Array.isArray(data.items) ? data.items : [];
    }
    return [];
  } catch (err) {
    console.error('Erro ao carregar currículos da nuvem:', err);
    const map = readJSON(KEYS.RESUMES, {});
    return map[norm] || map[email] || [];
  }
}

async function cloudSaveUserResumes(email, list) {
  const norm = normalizeEmail(email);
  const cleanList = sanitizeForFirestore(list || []);

  // Mantém cópia local de segurança
  const map = readJSON(KEYS.RESUMES, {});
  map[norm] = cleanList;
  writeJSON(KEYS.RESUMES, map);

  if (!CLOUD.ready) return false;
  try {
    const ref = CLOUD.api.doc(CLOUD.db, COLLECTIONS.RESUMES, norm);
    await CLOUD.api.setDoc(ref, {
      email: norm,
      items: cleanList,
      updatedAt: new Date().toISOString()
    });
    return true;
  } catch (err) {
    console.error('Erro ao salvar currículos na nuvem:', err);
    return false;
  }
}

/* =========================================================
   MIGRAÇÃO AUTOMÁTICA ÚNICA (PC -> NUVEM)
   Sobe currículos e contas já salvos no localStorage sem perder nada
   ========================================================= */
async function migrateLocalDataToCloudOnce() {
  if (!CLOUD.ready) return;
  if (localStorage.getItem(KEYS.CLOUD_MIGRATED) === '1') return;

  try {
    const localApproved = readJSON(KEYS.APPROVED, []);
    const localPending = readJSON(KEYS.PENDING, []);
    const localResumesMap = readJSON(KEYS.RESUMES, {});

    const hasLocalData =
      localApproved.length > 0 ||
      localPending.length > 0 ||
      Object.keys(localResumesMap).length > 0;

    if (!hasLocalData) {
      localStorage.setItem(KEYS.CLOUD_MIGRATED, '1');
      return;
    }

    const [cloudApproved, cloudPending] = await Promise.all([
      cloudGetApprovedUsers(),
      cloudGetPendingUsers()
    ]);

    const approvedEmails = new Set(cloudApproved.map((u) => normalizeEmail(u.email)));
    const pendingEmails = new Set(cloudPending.map((u) => normalizeEmail(u.email)));

    for (const user of localApproved) {
      const email = normalizeEmail(user.email);
      if (!email || isCreatorAdmin(email) || approvedEmails.has(email)) continue;
      await cloudSaveApprovedUser({
        fullName: user.fullName || '',
        email,
        displayEmail: user.displayEmail || user.email || email,
        lang: user.lang || 'en',
        approvedAt: user.approvedAt || new Date().toISOString()
      });
      approvedEmails.add(email);
    }

    for (const user of localPending) {
      const email = normalizeEmail(user.email);
      if (!email || isCreatorAdmin(email) || approvedEmails.has(email) || pendingEmails.has(email)) continue;
      await cloudAddPendingUser({
        id: user.id || Date.now().toString(),
        fullName: user.fullName || '',
        email,
        displayEmail: user.displayEmail || user.email || email,
        lang: user.lang || 'en',
        requestedAt: user.requestedAt || new Date().toISOString()
      });
      pendingEmails.add(email);
    }

    for (const [rawEmail, localList] of Object.entries(localResumesMap)) {
      if (!Array.isArray(localList) || localList.length === 0) continue;
      const email = normalizeEmail(rawEmail);
      if (!email) continue;

      const cloudList = await cloudGetUserResumes(email);
      const existingIds = new Set(cloudList.map((r) => r.id));
      const merged = [...cloudList];

      for (const r of localList) {
        if (!existingIds.has(r.id)) {
          merged.push(r);
        }
      }

      if (merged.length > cloudList.length) {
        await cloudSaveUserResumes(email, merged);
      }
    }

    localStorage.setItem(KEYS.CLOUD_MIGRATED, '1');
  } catch (err) {
    console.error('Erro na migração automática para o Firebase:', err);
  }
}

/* =========================================================
   ÍCONES SVG (BANDEIRAS E CORAÇÃO PULSANTE)
   ========================================================= */
const FLAG_SVGS = {
  en: `<svg class="flag-icon" viewBox="0 0 24 16" aria-hidden="true">
    <rect width="24" height="16" fill="#fff"/>
    <rect y="0" width="24" height="1.23" fill="#b22234"/>
    <rect y="2.46" width="24" height="1.23" fill="#b22234"/>
    <rect y="4.92" width="24" height="1.23" fill="#b22234"/>
    <rect y="7.38" width="24" height="1.23" fill="#b22234"/>
    <rect y="9.85" width="24" height="1.23" fill="#b22234"/>
    <rect y="12.31" width="24" height="1.23" fill="#b22234"/>
    <rect y="14.77" width="24" height="1.23" fill="#b22234"/>
    <rect width="10.5" height="8.62" fill="#3c3b6e"/>
  </svg>`,
  pt: `<svg class="flag-icon" viewBox="0 0 24 16" aria-hidden="true">
    <rect width="24" height="16" fill="#009c3b"/>
    <polygon points="12,1.6 22,8 12,14.4 2,8" fill="#ffdf00"/>
    <circle cx="12" cy="8" r="3.7" fill="#002776"/>
  </svg>`,
  it: `<svg class="flag-icon" viewBox="0 0 24 16" aria-hidden="true">
    <rect width="8" height="16" x="0" fill="#009246"/>
    <rect width="8" height="16" x="8" fill="#ffffff"/>
    <rect width="8" height="16" x="16" fill="#ce2b37"/>
  </svg>`
};

const PULSING_HEART_HTML = `<span class="pulsing-heart" aria-label="Amor">
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
  </svg>
</span>`;

/* =========================================================
   TRADUÇÕES (INGLÊS PADRÃO, PORTUGUÊS E ITALIANO)
   — Traduz SOMENTE a interface do site, nunca o currículo —
   ========================================================= */
const TRANSLATIONS = {
  en: {
    loginTitle: 'Resume Builder',
    loginSubtitle: 'Sign in to create or update your resume',
    registerSubtitle: 'Request access to start creating your resumes',
    fullNameLabel: 'Full Name',
    fullNamePlaceholder: 'e.g., Peter Parker',
    emailLabel: 'Email',
    emailPlaceholder: 'you@example.com',
    loginBtn: 'Sign In',
    newHereText: 'New here?',
    createLoginBtn: 'Create a login',
    continueBtn: 'Continue',
    alreadyHaveAccount: 'Already approved?',
    backToLoginBtn: 'Back to login',
    adminAreaLink: 'Restricted Area (B64 & L64)',
    adminHeaderBtn: 'Restricted Area',
    meetCreatorBtn: 'Meet the handsome creator of this site',
    sentToB64: 'Your registration has been sent to B64 & L64! Please wait for approval by email.',
    alreadyApprovedMsg: 'This email is already approved! You can sign in normally.',
    alreadyPendingMsg: 'A request with this email has already been sent to B64 & L64.',
    loginNotFoundMsg: 'Account not found or not yet approved by B64 & L64.',
    loginPendingMsg: 'Your registration is still awaiting approval from B64 & L64.',
    myResumesBtn: 'My Resumes',
    logoutBtn: 'Logout',
    savedStatus: 'Saved',
    savingStatus: 'Saving...',
    loadingStatus: 'Loading...',
    syncErrorStatus: 'Saved locally',
    editTooltip: 'Edit / Lock',
    subtitlePlaceholder: 'e.g., Biological Sciences Student | Web Developer | Paleontologist...',
    phonePlaceholder: 'Phone (e.g., +1 (555) 123-4567)',
    contactEmailPlaceholder: 'Email (e.g., you@example.com)',
    sectionTitlePlaceholder: 'Section title (e.g., Professional Objective:)',
    sectionBodyPlaceholder: 'Write anything you want here...',
    boldTooltip: 'Bold (Ctrl+B)',
    italicTooltip: 'Italic (Ctrl+I)',
    underlineTooltip: 'Underline (Ctrl+U)',
    fontDecreaseTooltip: 'Decrease font size',
    fontIncreaseTooltip: 'Increase font size',
    bulletListBtn: 'Bullet List',
    insertDateBtn: 'Insert Date',
    dateStartLabel: 'Start',
    dateEndLabel: 'End',
    datePresentLabel: 'Until present',
    dateApplyBtn: 'Insert',
    dateCursorHint: '(The date will be inserted where the cursor was last placed)',
    presentWord: 'Present',
    addBalloonTooltip: 'Add new section',
    generatePdfBtn: 'Generate PDF',
    welcomeBackTitle: 'Welcome back!',
    welcomeBackDesc: 'You already have saved resumes. What would you like to do?',
    createNewResumeBtn: 'Create New Resume',
    continueOldResumeBtn: 'Continue Previous',
    selectResumeDesc: 'Select a resume to edit as a new version or delete old ones:',
    backBtn: 'Back',
    openBtn: 'Edit',
    currentOpenBtn: 'Current',
    deleteBtn: 'Delete',
    confirmDeleteResume: 'Are you sure you want to delete this resume? Subsequent versions will be automatically renumbered.',
    pdfPreviewTitle: 'PDF Preview',
    keepEditingBtn: 'Back & Edit',
    downloadPdfBtn: 'Download PDF',
    generatingPdfText: 'Generating PDF...',
    versionLabel: 'Version',
    creatorPhotoMissing: 'Add your photos (foto1.jpg, foto2.jpg...) inside the "img" folder.'
  },
  pt: {
    loginTitle: 'Criador de Currículos',
    loginSubtitle: 'Faça login para criar ou atualizar seu currículo',
    registerSubtitle: 'Solicite seu cadastro para liberar o acesso',
    fullNameLabel: 'Nome e Sobrenome',
    fullNamePlaceholder: 'Ex: Bruno Rodrigues',
    emailLabel: 'E-mail',
    emailPlaceholder: 'voce@exemplo.com',
    loginBtn: 'Entrar',
    newHereText: 'É novo por aqui?',
    createLoginBtn: 'Criar um login',
    continueBtn: 'Continuar',
    alreadyHaveAccount: 'Já tem acesso liberado?',
    backToLoginBtn: 'Voltar para o login',
    adminAreaLink: 'Área Restrita (B64 & L64)',
    adminHeaderBtn: 'Área Restrita',
    meetCreatorBtn: 'Conheça o belo criador deste site',
    sentToB64: 'Seu cadastro foi enviado para B64 & L64! Aguarde a aprovação por e-mail.',
    alreadyApprovedMsg: 'Este e-mail já está aprovado! Você já pode fazer login.',
    alreadyPendingMsg: 'Já existe uma solicitação pendente para este e-mail em B64 & L64.',
    loginNotFoundMsg: 'Cadastro não encontrado ou ainda não aprovado por B64 & L64.',
    loginPendingMsg: 'Seu cadastro ainda está aguardando aprovação de B64 & L64.',
    myResumesBtn: 'Meus Currículos',
    logoutBtn: 'Sair',
    savedStatus: 'Salvo',
    savingStatus: 'Salvando...',
    loadingStatus: 'Carregando...',
    syncErrorStatus: 'Salvo localmente',
    editTooltip: 'Editar / Concluir',
    subtitlePlaceholder: 'Ex: Estudante de Ciências Biológicas | Desenvolvedor Web | Paleontólogo...',
    phonePlaceholder: 'Telefone (Ex: +55 (12) 99999-9999)',
    contactEmailPlaceholder: 'E-mail (Ex: voce@exemplo.com)',
    sectionTitlePlaceholder: 'Título da seção (Ex: Objetivo Profissional:)',
    sectionBodyPlaceholder: 'Preencha aqui o que quiser...',
    boldTooltip: 'Negrito (Ctrl+B)',
    italicTooltip: 'Itálico (Ctrl+I)',
    underlineTooltip: 'Sublinhado (Ctrl+U)',
    fontDecreaseTooltip: 'Diminuir fonte',
    fontIncreaseTooltip: 'Aumentar fonte',
    bulletListBtn: 'Lista com pontos',
    insertDateBtn: 'Inserir Data',
    dateStartLabel: 'Início',
    dateEndLabel: 'Conclusão',
    datePresentLabel: 'Até o presente momento',
    dateApplyBtn: 'Inserir',
    dateCursorHint: '(A data será inserida onde o cursor estava pela última vez)',
    presentWord: 'Presente',
    addBalloonTooltip: 'Adicionar novo balão',
    generatePdfBtn: 'Gerar PDF',
    welcomeBackTitle: 'Que bom te ver de novo!',
    welcomeBackDesc: 'Você já possui currículos criados. O que deseja fazer?',
    createNewResumeBtn: 'Criar um novo',
    continueOldResumeBtn: 'Continuar o antigo',
    selectResumeDesc: 'Escolha um currículo para atualizar em uma nova versão ou exclua os que não quiser mais:',
    backBtn: 'Voltar',
    openBtn: 'Editar',
    currentOpenBtn: 'Atual',
    deleteBtn: 'Excluir',
    confirmDeleteResume: 'Tem certeza que deseja excluir este currículo? As versões seguintes serão renumeradas automaticamente.',
    pdfPreviewTitle: 'Pré-visualização do PDF',
    keepEditingBtn: 'Voltar e Editar',
    downloadPdfBtn: 'Baixar PDF',
    generatingPdfText: 'Gerando PDF...',
    versionLabel: 'Versão',
    creatorPhotoMissing: 'Coloque suas fotos (foto1.jpg, foto2.jpg...) dentro da pasta "img".'
  },
  it: {
    loginTitle: 'Creatore di Curriculum',
    loginSubtitle: 'Accedi per creare o aggiornare il tuo curriculum',
    registerSubtitle: 'Richiedi la registrazione per iniziare',
    fullNameLabel: 'Nome e Cognome',
    fullNamePlaceholder: 'Es: Letícia Vidotto',
    emailLabel: 'Email',
    emailPlaceholder: 'nomecognome@esempio.com',
    loginBtn: 'Accedi',
    newHereText: 'Nuovo qui?',
    createLoginBtn: 'Crea un accesso',
    continueBtn: 'Continua',
    alreadyHaveAccount: 'Già approvato?',
    backToLoginBtn: 'Torna al login',
    adminAreaLink: 'Area Riservata (B64 & L64)',
    adminHeaderBtn: 'Area Riservata',
    meetCreatorBtn: 'Conosci il bellissimo creatore di questo sito',
    sentToB64: 'La tua registrazione è stata inviata a B64 & L64! Attendi l’approvazione via email.',
    alreadyApprovedMsg: 'Questa email è già approvata! Puoi accedere normalmente.',
    alreadyPendingMsg: 'Una richiesta con questa email è già stata inviata a B64 & L64.',
    loginNotFoundMsg: 'Account non trovato o non ancora approvato da B64 & L64.',
    loginPendingMsg: 'La tua registrazione è ancora in attesa di approvazione da B64 & L64.',
    myResumesBtn: 'I Miei Curriculum',
    logoutBtn: 'Esci',
    savedStatus: 'Salvato',
    savingStatus: 'Salvataggio...',
    loadingStatus: 'Caricamento...',
    syncErrorStatus: 'Salvato localmente',
    editTooltip: 'Modifica / Blocca',
    subtitlePlaceholder: 'Es: Studente di Scienze Biologiche | Sviluppatore Web | Paleontologo...',
    phonePlaceholder: 'Telefono (Es: +39 333 123 4567)',
    contactEmailPlaceholder: 'Email (Es: tu@esempio.com)',
    sectionTitlePlaceholder: 'Titolo della sezione (Es: Obiettivo Professionale:)',
    sectionBodyPlaceholder: 'Scrivi qui tutto ciò che desideri...',
    boldTooltip: 'Grassetto (Ctrl+B)',
    italicTooltip: 'Corsivo (Ctrl+I)',
    underlineTooltip: 'Sottolineato (Ctrl+U)',
    fontDecreaseTooltip: 'Riduci carattere',
    fontIncreaseTooltip: 'Aumenta carattere',
    bulletListBtn: 'Elenco puntato',
    insertDateBtn: 'Inserisci Data',
    dateStartLabel: 'Inizio',
    dateEndLabel: 'Fine',
    datePresentLabel: 'Fino ad oggi',
    dateApplyBtn: 'Inserisci',
    dateCursorHint: '(La data verrà inserita dove si trovava l’ultima posizione del cursore)',
    presentWord: 'Presente',
    addBalloonTooltip: 'Aggiungi nuova sezione',
    generatePdfBtn: 'Genera PDF',
    welcomeBackTitle: 'Bentornato!',
    welcomeBackDesc: 'Hai già dei curriculum salvati. Cosa preferisci fare?',
    createNewResumeBtn: 'Crea Nuovo',
    continueOldResumeBtn: 'Continua Precedente',
    selectResumeDesc: 'Scegli un curriculum da aggiornare come nuova versione o elimina le vecchie:',
    backBtn: 'Indietro',
    openBtn: 'Modifica',
    currentOpenBtn: 'Attuale',
    deleteBtn: 'Elimina',
    confirmDeleteResume: 'Sei sicuro di voler eliminare questo curriculum? Le versioni successive verranno rinumerate automaticamente.',
    pdfPreviewTitle: 'Anteprima PDF',
    keepEditingBtn: 'Torna a Modificare',
    downloadPdfBtn: 'Scarica PDF',
    generatingPdfText: 'Generazione PDF...',
    versionLabel: 'Versione',
    creatorPhotoMissing: 'Aggiungi le tue foto (foto1.jpg, foto2.jpg...) nella cartella "img".'
  }
};

/* =========================================================
   TEMPLATES DE E-MAIL POR IDIOMA (EN, PT, IT)
   ========================================================= */
function buildDecisionEmail(user, accepted) {
  const lang = user.lang && TRANSLATIONS[user.lang] ? user.lang : 'en';
  const name = user.fullName;
  const adminEmail = CONFIG.ADMIN_EMAIL;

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
          `My contact email: ${adminEmail}\n\n` +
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
          `Meu e-mail para contato: ${adminEmail}\n\n` +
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
          `La mia email di contatto: ${adminEmail}\n\n` +
          `Un caro saluto,\n` +
          `B64 & L64`
      }
    }
  };

  return accepted ? templates[lang].accepted : templates[lang].rejected;
}

/* =========================================================
   FORMATAÇÃO AUTOMÁTICA DE TELEFONE POR PAÍS (EN, PT, IT)
   ========================================================= */
function formatPhoneByLang(rawValue, lang) {
  let cleaned = String(rawValue || '');

  if (lang === 'pt') {
    const hadPrefix = /^\+55\b/.test(cleaned);
    cleaned = cleaned.replace(/^\+55\s*/, '');
    let digits = cleaned.replace(/\D/g, '');
    if (!hadPrefix && digits.length > 11 && digits.startsWith('55')) {
      digits = digits.slice(2);
    }
    digits = digits.slice(0, 11);
    if (!digits) return '';
    if (digits.length <= 2) return `+55 (${digits}`;
    if (digits.length <= 6) return `+55 (${digits.slice(0, 2)}) ${digits.slice(2)}`;
    if (digits.length <= 10) return `+55 (${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
    return `+55 (${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
  }

  if (lang === 'it') {
    const hadPrefix = /^\+39\b/.test(cleaned);
    cleaned = cleaned.replace(/^\+39\s*/, '');
    let digits = cleaned.replace(/\D/g, '');
    if (!hadPrefix && digits.length > 10 && digits.startsWith('39')) {
      digits = digits.slice(2);
    }
    digits = digits.slice(0, 10);
    if (!digits) return '';
    if (digits.length <= 3) return `+39 ${digits}`;
    if (digits.length <= 6) return `+39 ${digits.slice(0, 3)} ${digits.slice(3)}`;
    return `+39 ${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6)}`;
  }

  const hadPrefix = /^\+1\b/.test(cleaned);
  cleaned = cleaned.replace(/^\+1\s*/, '');
  let digits = cleaned.replace(/\D/g, '');
  if (!hadPrefix && digits.length > 10 && digits.startsWith('1')) {
    digits = digits.slice(1);
  }
  digits = digits.slice(0, 10);
  if (!digits) return '';
  if (digits.length <= 3) return `+1 (${digits}`;
  if (digits.length <= 6) return `+1 (${digits.slice(0, 3)}) ${digits.slice(3)}`;
  return `+1 (${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
}

/* =========================================================
   UTILITÁRIOS DE FORMATAÇÃO RICA (TAMANHO DE FONTE E HTML)
   ========================================================= */
function getNextFontSize(currentSize, direction) {
  const rounded = Math.round(Number(currentSize) || 14);
  if (direction > 0) {
    for (let i = 0; i < FONT_SIZE_STEPS.length; i++) {
      if (FONT_SIZE_STEPS[i] > rounded) return FONT_SIZE_STEPS[i];
    }
    return FONT_SIZE_STEPS[FONT_SIZE_STEPS.length - 1];
  }
  for (let i = FONT_SIZE_STEPS.length - 1; i >= 0; i--) {
    if (FONT_SIZE_STEPS[i] < rounded) return FONT_SIZE_STEPS[i];
  }
  return FONT_SIZE_STEPS[0];
}

function getExplicitNodeFontSize(node, editor) {
  const baseSize = Number(editor.dataset.fontSize) || 14;
  let el = node && node.nodeType === Node.TEXT_NODE ? node.parentElement : node;
  while (el && el !== editor) {
    if (el.style && el.style.fontSize) {
      const match = el.style.fontSize.trim().match(/^(\d+(?:\.\d+)?)px$/);
      if (match) return Math.round(parseFloat(match[1]));
    }
    el = el.parentElement;
  }
  return baseSize;
}

function clampRangeToEditor(range, editor) {
  const clamped = range.cloneRange();
  if (!editor.contains(clamped.startContainer)) {
    clamped.setStart(editor, 0);
  }
  if (!editor.contains(clamped.endContainer)) {
    clamped.setEnd(editor, editor.childNodes.length);
  }
  return clamped;
}

function plainTextToRichHtml(text) {
  return escapeHtml(text || '').replace(/\r?\n/g, '<br>');
}

function sanitizeRichHtml(rawHtml) {
  const tpl = document.createElement('template');
  tpl.innerHTML = String(rawHtml || '');

  const allowedTags = new Set(['B', 'STRONG', 'I', 'EM', 'U', 'BR', 'DIV', 'P', 'SPAN']);

  function cleanNode(node) {
    if (node.nodeType === Node.TEXT_NODE) {
      return document.createTextNode(node.nodeValue || '');
    }
    if (node.nodeType !== Node.ELEMENT_NODE) {
      return document.createDocumentFragment();
    }

    const tag = node.tagName.toUpperCase();
    let targetEl = null;

    if (allowedTags.has(tag)) {
      targetEl = document.createElement(tag.toLowerCase());
      if (tag === 'SPAN') {
        const fs = node.style && node.style.fontSize ? node.style.fontSize.trim() : '';
        const match = fs.match(/^(\d+(?:\.\d+)?)px$/);
        if (match) {
          const px = Math.min(26, Math.max(10, Math.round(parseFloat(match[1]))));
          targetEl.style.fontSize = `${px}px`;
        }
        const fw = node.style && node.style.fontWeight ? String(node.style.fontWeight) : '';
        if (fw === 'bold' || Number(fw) >= 600) {
          targetEl.style.fontWeight = '700';
        }
        if (node.style && node.style.fontStyle === 'italic') {
          targetEl.style.fontStyle = 'italic';
        }
        const td = node.style
          ? `${node.style.textDecoration || ''} ${node.style.textDecorationLine || ''}`
          : '';
        if (td.includes('underline')) {
          targetEl.style.textDecoration = 'underline';
        }
      }
    } else {
      targetEl = document.createDocumentFragment();
    }

    Array.from(node.childNodes).forEach((child) => {
      targetEl.appendChild(cleanNode(child));
    });

    return targetEl;
  }

  const out = document.createElement('div');
  Array.from(tpl.content.childNodes).forEach((child) => {
    out.appendChild(cleanNode(child));
  });
  return out.innerHTML;
}

function isRichHtmlEmpty(html) {
  const div = document.createElement('div');
  div.innerHTML = String(html || '');
  return (div.textContent || '').replace(/\u200B/g, '').trim() === '';
}

function getPlainTextFromHtml(html) {
  const div = document.createElement('div');
  div.innerHTML = String(html || '');
  return (div.textContent || '').replace(/\u200B/g, '');
}

function getBalloonDisplayHtml(balloon) {
  if (balloon && typeof balloon.contentHtml === 'string' && balloon.contentHtml.trim() !== '') {
    return sanitizeRichHtml(balloon.contentHtml);
  }
  return plainTextToRichHtml(balloon ? balloon.content : '');
}

/* =========================================================
   QUEBRA DE HTML RICO EM LINHAS INDIVIDUAIS PARA PDF
   (Garante que nenhuma linha seja cortada ao meio entre páginas)
   ========================================================= */
function splitRichHtmlIntoLines(safeHtml) {
  const root = document.createElement('div');
  root.innerHTML = sanitizeRichHtml(safeHtml);

  const lines = [];
  let currentLine = document.createElement('div');
  let hasInlineInCurrentLine = false;

  const BLOCK_TAGS = new Set(['DIV', 'P', 'LI']);
  const INLINE_TAGS = new Set(['B', 'STRONG', 'I', 'EM', 'U', 'SPAN']);

  function flushLine() {
    lines.push(currentLine.innerHTML);
    currentLine = document.createElement('div');
    hasInlineInCurrentLine = false;
  }

  function appendTextWithStack(text, stack) {
    if (!text) return;
    let node = document.createTextNode(text);
    for (let i = stack.length - 1; i >= 0; i--) {
      const wrapper = stack[i].cloneNode(false);
      wrapper.appendChild(node);
      node = wrapper;
    }
    currentLine.appendChild(node);
    hasInlineInCurrentLine = true;
  }

  function isOnlyBreak(el) {
    const significant = Array.from(el.childNodes).filter((c) => {
      if (c.nodeType === Node.TEXT_NODE) return c.nodeValue.length > 0;
      return true;
    });
    return (
      significant.length === 1 &&
      significant[0].nodeType === Node.ELEMENT_NODE &&
      significant[0].tagName === 'BR'
    );
  }

  function walk(node, stack) {
    if (node.nodeType === Node.TEXT_NODE) {
      const parts = (node.nodeValue || '').replace(/\r\n/g, '\n').split('\n');
      parts.forEach((part, idx) => {
        if (idx > 0) flushLine();
        if (part.length > 0) appendTextWithStack(part, stack);
      });
      return;
    }

    if (node.nodeType !== Node.ELEMENT_NODE) return;
    const tag = node.tagName.toUpperCase();

    if (tag === 'BR') {
      flushLine();
      return;
    }

    if (BLOCK_TAGS.has(tag)) {
      if (hasInlineInCurrentLine) {
        flushLine();
      }
      if (node.childNodes.length === 0 || isOnlyBreak(node)) {
        lines.push('');
        return;
      }

      const children = Array.from(node.childNodes);
      const lastChild = children[children.length - 1];
      const endIndex =
        children.length > 1 &&
        lastChild &&
        lastChild.nodeType === Node.ELEMENT_NODE &&
        lastChild.tagName === 'BR'
          ? children.length - 1
          : children.length;

      for (let i = 0; i < endIndex; i++) {
        walk(children[i], stack);
      }
      if (hasInlineInCurrentLine) {
        flushLine();
      }
      return;
    }

    if (INLINE_TAGS.has(tag)) {
      const nextStack = [...stack, node];
      Array.from(node.childNodes).forEach((child) => walk(child, nextStack));
      return;
    }

    Array.from(node.childNodes).forEach((child) => walk(child, stack));
  }

  Array.from(root.childNodes).forEach((child) => walk(child, []));
  if (hasInlineInCurrentLine) {
    flushLine();
  }

  // Remove linhas vazias extras no início e no fim do balão
  while (lines.length > 0 && getPlainTextFromHtml(lines[0]).trim() === '') {
    lines.shift();
  }
  while (lines.length > 0 && getPlainTextFromHtml(lines[lines.length - 1]).trim() === '') {
    lines.pop();
  }

  return lines;
}

/* =========================================================
   UTILITÁRIOS GERAIS, ADMINS PRÉ-CADASTRADOS E IDIOMA
   ========================================================= */
function normalizeEmail(email) {
  return String(email || '').trim().toLowerCase();
}

function findCreatorAdmin(email) {
  const target = normalizeEmail(email);
  return CONFIG.CREATOR_ADMINS.find((admin) => normalizeEmail(admin.email) === target) || null;
}

function isCreatorAdmin(email) {
  return Boolean(findCreatorAdmin(email));
}

function isTouchOrTabletDevice() {
  return (
    window.matchMedia('(pointer: coarse)').matches ||
    /Android|iPhone|iPad|iPod|Tablet/i.test(navigator.userAgent)
  );
}

function getLang() {
  return sessionStorage.getItem(KEYS.LANG) || 'en';
}

function t(key) {
  const lang = getLang();
  return (TRANSLATIONS[lang] && TRANSLATIONS[lang][key]) || TRANSLATIONS.en[key] || key;
}

function setLang(lang) {
  if (!TRANSLATIONS[lang]) return;
  sessionStorage.setItem(KEYS.LANG, lang);
  applyTranslations();
}

function applyTranslations() {
  const lang = getLang();
  document.documentElement.lang = lang;

  document.querySelectorAll('.lang-btn').forEach((btn) => {
    const isActive = btn.dataset.lang === lang;
    btn.classList.toggle('active', isActive);
    btn.setAttribute('aria-pressed', String(isActive));
  });

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    el.textContent = t(el.dataset.i18n);
  });

  document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
    const translated = t(el.dataset.i18nPlaceholder);
    if ('placeholder' in el) {
      el.placeholder = translated;
    } else {
      el.dataset.placeholder = translated;
    }
  });

  document.querySelectorAll('[data-i18n-title]').forEach((el) => {
    el.title = t(el.dataset.i18nTitle);
  });

  const regForm = document.getElementById('register-form');
  const authSubtitle = document.getElementById('auth-subtitle');
  if (regForm && authSubtitle) {
    authSubtitle.textContent = regForm.classList.contains('hidden')
      ? t('loginSubtitle')
      : t('registerSubtitle');
  }
}

function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJSON(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
}

function getFirstName(fullName) {
  const first = (fullName || 'Usuario').trim().split(/\s+/)[0] || 'Usuario';
  return first.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-zA-Z0-9_-]/g, '') || 'Usuario';
}

function autoResizeTextarea(el) {
  if (!el) return;
  el.style.height = 'auto';
  el.style.height = el.scrollHeight + 'px';
}

/* =========================================================
   BOTÃO "CONHEÇA O BELO CRIADOR DESTE SITE" (SLIDESHOW 2s)
   ========================================================= */
function initCreatorModal() {
  const btn = document.getElementById('creator-btn');
  const modal = document.getElementById('creator-modal');
  const closeBtn = document.getElementById('close-creator-btn');
  const imgA = document.getElementById('creator-img-a');
  const imgB = document.getElementById('creator-img-b');
  const fallback = document.getElementById('creator-fallback');

  if (!btn || !modal) return;

  let slideTimer = null;
  let currentIndex = 0;
  let showingA = true;

  function showPhoto(index) {
    const photos = CONFIG.CREATOR_PHOTOS;
    if (!photos || photos.length === 0) {
      fallback.textContent = t('creatorPhotoMissing');
      fallback.classList.remove('hidden');
      imgA.classList.remove('active');
      imgB.classList.remove('active');
      return;
    }

    const src = photos[index % photos.length];
    const incoming = showingA ? imgB : imgA;
    const outgoing = showingA ? imgA : imgB;

    incoming.onerror = () => {
      fallback.textContent = t('creatorPhotoMissing');
      fallback.classList.remove('hidden');
    };
    incoming.onload = () => {
      fallback.classList.add('hidden');
    };

    incoming.src = src;
    incoming.classList.add('active');
    outgoing.classList.remove('active');
    showingA = !showingA;
  }

  function openSlideshow() {
    modal.classList.remove('hidden');
    currentIndex = 0;
    showingA = false;
    showPhoto(0);

    clearInterval(slideTimer);
    if (CONFIG.CREATOR_PHOTOS.length > 1) {
      slideTimer = setInterval(() => {
        currentIndex = (currentIndex + 1) % CONFIG.CREATOR_PHOTOS.length;
        showPhoto(currentIndex);
      }, 2000);
    }
  }

  function closeSlideshow() {
    modal.classList.add('hidden');
    clearInterval(slideTimer);
  }

  btn.addEventListener('click', openSlideshow);
  closeBtn.addEventListener('click', closeSlideshow);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeSlideshow();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modal.classList.contains('hidden')) {
      closeSlideshow();
    }
  });
}

/* =========================================================
   PÁGINA 1: LOGIN E SOLICITAÇÃO DE CADASTRO (login.html)
   ========================================================= */
function initLoginPage() {
  const loginForm = document.getElementById('login-form');
  const registerForm = document.getElementById('register-form');
  const showRegisterBtn = document.getElementById('show-register-btn');
  const showLoginBtn = document.getElementById('show-login-btn');
  const messageBox = document.getElementById('auth-message');

  function showMessage(text, type = 'info') {
    messageBox.textContent = text;
    messageBox.className = `alert ${type}`;
  }

  function clearMessage() {
    messageBox.className = 'alert hidden';
  }

  showRegisterBtn.addEventListener('click', () => {
    loginForm.classList.add('hidden');
    registerForm.classList.remove('hidden');
    clearMessage();
    applyTranslations();
  });

  showLoginBtn.addEventListener('click', () => {
    registerForm.classList.add('hidden');
    loginForm.classList.remove('hidden');
    clearMessage();
    applyTranslations();
  });

  registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fullName = document.getElementById('reg-name').value.trim();
    const rawEmail = document.getElementById('reg-email').value.trim();
    const email = normalizeEmail(rawEmail);
    const submitBtn = registerForm.querySelector('button[type="submit"]');

    if (!fullName || !email) return;

    if (submitBtn) submitBtn.disabled = true;
    try {
      const [approved, pending] = await Promise.all([
        cloudGetApprovedUsers(),
        cloudGetPendingUsers()
      ]);

      if (isCreatorAdmin(email) || approved.some((u) => normalizeEmail(u.email) === email)) {
        showMessage(t('alreadyApprovedMsg'), 'info');
        return;
      }

      if (pending.some((u) => normalizeEmail(u.email) === email)) {
        showMessage(t('alreadyPendingMsg'), 'info');
        return;
      }

      await cloudAddPendingUser({
        id: Date.now().toString(),
        fullName,
        email,
        displayEmail: rawEmail,
        lang: getLang(),
        requestedAt: new Date().toISOString()
      });

      registerForm.reset();
      showMessage(t('sentToB64'), 'success');
    } catch (err) {
      console.error('Erro ao solicitar cadastro:', err);
      showMessage('Erro ao conectar com o servidor. Tente novamente.', 'error');
    } finally {
      if (submitBtn) submitBtn.disabled = false;
    }
  });

  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fullName = document.getElementById('login-name').value.trim();
    const rawEmail = document.getElementById('login-email').value.trim();
    const email = normalizeEmail(rawEmail);
    const submitBtn = loginForm.querySelector('button[type="submit"]');

    const creatorAdmin = findCreatorAdmin(email);
    if (creatorAdmin) {
      writeJSON(KEYS.CURRENT_USER, {
        fullName: fullName || creatorAdmin.fullName,
        email: normalizeEmail(creatorAdmin.email),
        displayEmail: creatorAdmin.email
      });
      window.location.href = 'index.html';
      return;
    }

    if (submitBtn) submitBtn.disabled = true;
    try {
      const [approved, pending] = await Promise.all([
        cloudGetApprovedUsers(),
        cloudGetPendingUsers()
      ]);

      const matchedUser = approved.find((u) => normalizeEmail(u.email) === email);

      if (matchedUser) {
        writeJSON(KEYS.CURRENT_USER, {
          fullName: fullName || matchedUser.fullName,
          email: normalizeEmail(matchedUser.email),
          displayEmail: matchedUser.displayEmail || rawEmail || matchedUser.email
        });
        window.location.href = 'index.html';
        return;
      }

      if (pending.some((u) => normalizeEmail(u.email) === email)) {
        showMessage(t('loginPendingMsg'), 'info');
        return;
      }

      showMessage(t('loginNotFoundMsg'), 'error');
    } catch (err) {
      console.error('Erro ao fazer login:', err);
      showMessage('Erro ao conectar com o servidor. Tente novamente.', 'error');
    } finally {
      if (submitBtn) submitBtn.disabled = false;
    }
  });
}

/* =========================================================
   PÁGINA 3: PAINEL RESTRITO DE PERMISSÕES (permissoes.html)
   ========================================================= */
function initAdminPage() {
  const gate = document.getElementById('admin-gate');
  const panel = document.getElementById('admin-panel');
  const gateForm = document.getElementById('admin-login-form');
  const gateMsg = document.getElementById('admin-gate-msg');
  const passInput = document.getElementById('admin-password');
  const logoutBtn = document.getElementById('admin-logout-btn');
  const gateBackEditor = document.getElementById('gate-back-editor');
  const creatorsBody = document.getElementById('creators-table-body');
  const pendingBody = document.getElementById('pending-table-body');
  const approvedBody = document.getElementById('approved-table-body');
  const toast = document.getElementById('admin-toast');

  const secretBtn = document.getElementById('secret-image-btn');
  const secretBtnIcon = document.getElementById('secret-btn-icon');
  const secretBtnFallback = document.getElementById('secret-btn-fallback');
  const secretModal = document.getElementById('secret-image-modal');
  const closeSecretModal = document.getElementById('close-secret-modal');
  const secretFullscreenImg = document.getElementById('secret-fullscreen-img');
  const secretFullscreenFallback = document.getElementById('secret-fullscreen-fallback');

  const loggedUser = readJSON(KEYS.CURRENT_USER, null);
  if (gateBackEditor && loggedUser && loggedUser.email) {
    gateBackEditor.classList.remove('hidden');
  }

  let unsubPending = null;
  let unsubApproved = null;

  function stopRealtimeListeners() {
    if (typeof unsubPending === 'function') {
      unsubPending();
      unsubPending = null;
    }
    if (typeof unsubApproved === 'function') {
      unsubApproved();
      unsubApproved = null;
    }
  }

  function startRealtimeListeners() {
    stopRealtimeListeners();
    if (!CLOUD.ready) return;
    try {
      unsubPending = CLOUD.api.onSnapshot(
        CLOUD.api.collection(CLOUD.db, COLLECTIONS.PENDING),
        () => renderTables()
      );
      unsubApproved = CLOUD.api.onSnapshot(
        CLOUD.api.collection(CLOUD.db, COLLECTIONS.APPROVED),
        () => renderTables()
      );
    } catch (err) {
      console.error('Erro ao iniciar tempo real no painel:', err);
    }
  }

  function lockPanel() {
    stopRealtimeListeners();
    sessionStorage.removeItem(KEYS.ADMIN_SESSION);
    panel.classList.add('hidden');
    gate.classList.remove('hidden');
    if (secretModal) secretModal.classList.add('hidden');
    if (passInput) passInput.value = '';
    if (creatorsBody) creatorsBody.innerHTML = '';
    if (pendingBody) pendingBody.innerHTML = '';
    if (approvedBody) approvedBody.innerHTML = '';
  }

  function unlockPanel() {
    sessionStorage.setItem(KEYS.ADMIN_SESSION, '1');
    gate.classList.add('hidden');
    panel.classList.remove('hidden');
    renderTables();
    startRealtimeListeners();
  }

  function syncAdminState() {
    if (sessionStorage.getItem(KEYS.ADMIN_SESSION) === '1') {
      gate.classList.add('hidden');
      panel.classList.remove('hidden');
      renderTables();
      if (!unsubPending && !unsubApproved) startRealtimeListeners();
    } else {
      lockPanel();
    }
  }

  if (secretBtnIcon) {
    secretBtnIcon.onerror = () => {
      secretBtnIcon.classList.add('hidden');
      secretBtnFallback.classList.remove('hidden');
    };
    secretBtnIcon.onload = () => {
      secretBtnIcon.classList.remove('hidden');
      secretBtnFallback.classList.add('hidden');
    };
    secretBtnIcon.src = CONFIG.ADMIN_SECRET_ICON;
  }

  if (secretBtn && secretModal) {
    secretBtn.addEventListener('click', () => {
      secretFullscreenImg.onerror = () => {
        secretFullscreenImg.classList.add('hidden');
        secretFullscreenFallback.classList.remove('hidden');
      };
      secretFullscreenImg.onload = () => {
        secretFullscreenImg.classList.remove('hidden');
        secretFullscreenFallback.classList.add('hidden');
      };
      secretFullscreenImg.src = CONFIG.ADMIN_SECRET_IMAGE;
      secretModal.classList.remove('hidden');
    });

    closeSecretModal.addEventListener('click', () => {
      secretModal.classList.add('hidden');
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !secretModal.classList.contains('hidden')) {
        secretModal.classList.add('hidden');
      }
    });
  }

  if (CONFIG.EMAILJS.enabled && window.emailjs) {
    emailjs.init({ publicKey: CONFIG.EMAILJS.publicKey });
  }

  function showToast(text, type = 'success') {
    toast.textContent = text;
    toast.className = `alert ${type}`;
    setTimeout(() => {
      toast.className = 'alert hidden';
    }, 6000);
  }

  gateForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const pass = passInput.value;
    if (pass === CONFIG.ADMIN_PASSWORD) {
      gateMsg.className = 'alert hidden';
      passInput.value = '';
      unlockPanel();
    } else {
      gateMsg.textContent = 'Senha incorreta. Acesso negado.';
      gateMsg.className = 'alert error';
    }
  });

  logoutBtn.addEventListener('click', () => {
    lockPanel();
  });

  async function sendDecisionEmail(user, accepted) {
    const langCode = (user.lang || 'en').toUpperCase();
    const { subject, message } = buildDecisionEmail(user, accepted);

    if (CONFIG.EMAILJS.enabled && window.emailjs) {
      try {
        await emailjs.send(CONFIG.EMAILJS.serviceId, CONFIG.EMAILJS.templateId, {
          to_name: user.fullName,
          to_email: user.email,
          subject,
          message
        });
        showToast(`E-mail em ${langCode} enviado automaticamente para ${user.email}!`, 'success');
        return;
      } catch (err) {
        console.error('Erro no EmailJS:', err);
      }
    }

    const mailtoUrl = `mailto:${encodeURIComponent(user.email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`;
    window.open(mailtoUrl, '_blank');
    showToast(
      `Decisão salva na nuvem! E-mail preparado em ${langCode} para ${user.email}.`,
      'info'
    );
  }

  function renderLangBadge(lang) {
    const safeLang = FLAG_SVGS[lang] ? lang : 'en';
    return `<span class="user-lang-badge">${FLAG_SVGS[safeLang]}${safeLang.toUpperCase()}</span>`;
  }

  async function renderTables() {
    if (sessionStorage.getItem(KEYS.ADMIN_SESSION) !== '1') return;

    if (creatorsBody) {
      creatorsBody.innerHTML = '';
      CONFIG.CREATOR_ADMINS.forEach((admin) => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td><strong>${escapeHtml(admin.fullName)}</strong>${PULSING_HEART_HTML}</td>
          <td>${escapeHtml(admin.email)}</td>
          <td><span class="permanent-badge">Acesso Permanente</span></td>
        `;
        creatorsBody.appendChild(tr);
      });
    }

    const [rawPending, rawApproved] = await Promise.all([
      cloudGetPendingUsers(),
      cloudGetApprovedUsers()
    ]);

    const pending = rawPending.filter((u) => !isCreatorAdmin(u.email));
    const approved = rawApproved.filter((u) => !isCreatorAdmin(u.email));

    pendingBody.innerHTML = '';
    if (pending.length === 0) {
      pendingBody.innerHTML = `<tr><td colspan="3" class="empty-row">Nenhuma solicitação pendente no momento.</td></tr>`;
    } else {
      pending.forEach((user) => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td><strong>${escapeHtml(user.fullName)}</strong>${renderLangBadge(user.lang)}</td>
          <td>${escapeHtml(user.displayEmail || user.email)}</td>
          <td>
            <div class="table-actions">
              <button type="button" class="btn-accept">Aceitar</button>
              <button type="button" class="btn-reject">Recusar</button>
            </div>
          </td>
        `;

        tr.querySelector('.btn-accept').addEventListener('click', async () => {
          await cloudSaveApprovedUser({
            fullName: user.fullName,
            email: normalizeEmail(user.email),
            displayEmail: user.displayEmail || user.email,
            lang: user.lang || 'en',
            approvedAt: new Date().toISOString()
          });
          await cloudDeletePendingUser(user.email);
          await renderTables();
          sendDecisionEmail(user, true);
        });

        tr.querySelector('.btn-reject').addEventListener('click', async () => {
          await cloudDeletePendingUser(user.email);
          await renderTables();
          sendDecisionEmail(user, false);
        });

        pendingBody.appendChild(tr);
      });
    }

    approvedBody.innerHTML = '';
    if (approved.length === 0) {
      approvedBody.innerHTML = `<tr><td colspan="3" class="empty-row">Nenhum usuário aprovado ainda.</td></tr>`;
    } else {
      approved.forEach((user) => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td>${escapeHtml(user.fullName)}${renderLangBadge(user.lang)}</td>
          <td>${escapeHtml(user.displayEmail || user.email)}</td>
          <td>
            <button type="button" class="btn-reject">Remover acesso</button>
          </td>
        `;
        tr.querySelector('.btn-reject').addEventListener('click', async () => {
          await cloudDeleteApprovedUser(user.email);
          await renderTables();
          showToast(`Acesso de ${user.fullName} removido.`, 'info');
        });
        approvedBody.appendChild(tr);
      });
    }
  }

  syncAdminState();
  window.addEventListener('pageshow', syncAdminState);
  window.addEventListener('popstate', syncAdminState);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) syncAdminState();
  });
}

/* =========================================================
   PÁGINA 2: CRIADOR E EDITOR DE CURRÍCULOS (index.html)
   ========================================================= */
async function initBuilderPage() {
  injectRichEditorStyles();

  const currentUser = readJSON(KEYS.CURRENT_USER, null);
  if (!currentUser || !currentUser.email) {
    window.location.href = 'login.html';
    return;
  }

  const userEmail = normalizeEmail(currentUser.email);

  const headerAdminBtn = document.getElementById('header-admin-btn');
  if (headerAdminBtn && isCreatorAdmin(userEmail)) {
    headerAdminBtn.classList.remove('hidden');
  }

  function getDefaultDisplayEmail() {
    const creatorAdmin = findCreatorAdmin(userEmail);
    if (creatorAdmin) return creatorAdmin.email;
    return currentUser.displayEmail || currentUser.email;
  }

  const titleInput = document.getElementById('resume-title');
  const editTitleBtn = document.getElementById('edit-title-btn');
  const subtitleInput = document.getElementById('resume-subtitle');
  const editSubtitleBtn = document.getElementById('edit-subtitle-btn');
  const contactBox = document.getElementById('contact-box');
  const phoneInput = document.getElementById('resume-phone');
  const contactEmailInput = document.getElementById('resume-email');
  const editContactBtn = document.getElementById('edit-contact-btn');

  const balloonsContainer = document.getElementById('balloons-container');
  const addBalloonBtn = document.getElementById('add-balloon-btn');
  const fileBadge = document.getElementById('active-file-badge');
  const saveStatus = document.getElementById('save-status');
  const logoutBtn = document.getElementById('logout-btn');
  const openResumesBtn = document.getElementById('open-resumes-btn');

  // Modais
  const choiceModal = document.getElementById('choice-modal');
  const closeChoiceBtn = document.getElementById('close-choice-modal');
  const choiceStepMain = document.getElementById('choice-step-main');
  const choiceStepList = document.getElementById('choice-step-list');
  const savedListEl = document.getElementById('saved-resumes-list');

  const pdfModal = document.getElementById('pdf-preview-modal');
  const pdfFrame = document.getElementById('pdf-preview-frame');
  let pdfVisualPreview = document.getElementById('pdf-visual-preview');
  if (!pdfVisualPreview && pdfFrame && pdfFrame.parentElement) {
    pdfVisualPreview = document.createElement('div');
    pdfVisualPreview.id = 'pdf-visual-preview';
    pdfVisualPreview.className = 'pdf-visual-preview hidden';
    pdfFrame.parentElement.appendChild(pdfVisualPreview);
  }
  const pdfFilenameLabel = document.getElementById('pdf-filename-label');
  const generatePdfBtn = document.getElementById('generate-pdf-btn');
  const pdfDownloadBtn = document.getElementById('pdf-download-btn');
  const pdfBackEditBtn = document.getElementById('pdf-back-edit-btn');
  const closePdfModalBtn = document.getElementById('close-pdf-modal');

  let userResumesCache = [];
  let activeResumeId = null;
  let isStartupChoice = false;
  let lastGeneratedPdfBlobUrl = null;
  let saveTimer = null;

  // Monitor global de seleção (funciona no desktop, celular, tablet e seleções que passem da borda)
  document.addEventListener('selectionchange', () => {
    balloonsContainer.querySelectorAll('.balloon-wrapper').forEach((wrapper) => {
      if (typeof wrapper._onSelectionChange === 'function') {
        wrapper._onSelectionChange();
      }
    });
  });

  function getUserResumes() {
    return userResumesCache;
  }

  async function refreshUserResumesFromCloud() {
    userResumesCache = await cloudGetUserResumes(userEmail);
    return userResumesCache;
  }

  async function renumberAndSaveUserResumes(list) {
    const firstName = getFirstName(currentUser.fullName);
    const updated = list.map((resume, idx) => {
      const version = ((idx + 1) / 10).toFixed(1);
      return {
        ...resume,
        version,
        fileName: `${firstName}_curriculo_${version}`
      };
    });

    userResumesCache = updated;
    const synced = await cloudSaveUserResumes(userEmail, updated);
    saveStatus.textContent = synced ? t('savedStatus') : t('syncErrorStatus');
    return updated;
  }

  function getActiveResume() {
    return getUserResumes().find((r) => r.id === activeResumeId) || null;
  }

  function resolveContactEmail(savedEmail) {
    const preferred = getDefaultDisplayEmail();
    if (savedEmail === undefined) return preferred;
    if (normalizeEmail(savedEmail) === normalizeEmail(preferred) && savedEmail !== preferred) {
      return preferred;
    }
    return savedEmail;
  }

  async function createNewResume() {
    saveStatus.textContent = t('savingStatus');
    const list = [...getUserResumes()];
    const newResume = {
      id: Date.now().toString() + Math.random().toString(16).slice(2, 6),
      title: currentUser.fullName,
      subtitle: '',
      phone: '',
      contactEmail: getDefaultDisplayEmail(),
      balloons: [
        {
          id: 'b_' + Date.now(),
          heading: '',
          content: '',
          contentHtml: '',
          fontSize: 14
        }
      ],
      updatedAt: new Date().toISOString()
    };
    list.push(newResume);
    const renumbered = await renumberAndSaveUserResumes(list);
    const created = renumbered[renumbered.length - 1];
    isStartupChoice = false;
    loadResumeIntoEditor(created.id);
    return created;
  }

  async function createVersionFromResume(sourceId) {
    saveStatus.textContent = t('savingStatus');
    const list = [...getUserResumes()];
    const source = list.find((r) => r.id === sourceId);
    if (!source) return null;

    const cloned = {
      id: Date.now().toString() + Math.random().toString(16).slice(2, 6),
      title: source.title || currentUser.fullName,
      subtitle: source.subtitle || '',
      phone: source.phone || '',
      contactEmail: resolveContactEmail(source.contactEmail),
      balloons: (source.balloons || []).map((b, idx) => ({
        id: 'b_' + Date.now() + '_' + idx + '_' + Math.random().toString(16).slice(2, 5),
        heading: b.heading || '',
        content: b.content || '',
        contentHtml: b.contentHtml || '',
        fontSize: b.fontSize || 14
      })),
      updatedAt: new Date().toISOString()
    };

    list.push(cloned);
    const renumbered = await renumberAndSaveUserResumes(list);
    const created = renumbered[renumbered.length - 1];
    isStartupChoice = false;
    loadResumeIntoEditor(created.id);
    return created;
  }

  async function persistCurrentResume() {
    clearTimeout(saveTimer);
    saveTimer = null;

    const list = [...getUserResumes()];
    const idx = list.findIndex((r) => r.id === activeResumeId);
    if (idx === -1) return;

    const balloons = [];
    balloonsContainer.querySelectorAll('.balloon-wrapper').forEach((wrapper) => {
      const editor = wrapper.querySelector('.balloon-rich-editor');
      const safeHtml = editor ? sanitizeRichHtml(editor.innerHTML) : '';
      const plainText = editor ? (editor.innerText || '').replace(/\r\n/g, '\n') : '';
      const fontSize = editor ? (Number(editor.dataset.fontSize) || 14) : 14;

      balloons.push({
        id: wrapper.dataset.balloonId,
        heading: wrapper.querySelector('.balloon-title-input').value,
        content: plainText,
        contentHtml: isRichHtmlEmpty(safeHtml) ? '' : safeHtml,
        fontSize
      });
    });

    list[idx] = {
      ...list[idx],
      title: titleInput.value,
      subtitle: subtitleInput.value,
      phone: phoneInput.value,
      contactEmail: contactEmailInput.value,
      balloons,
      updatedAt: new Date().toISOString()
    };

    const updated = await renumberAndSaveUserResumes(list);
    const current = updated.find((r) => r.id === activeResumeId);
    if (current) {
      fileBadge.textContent = `${current.fileName}.pdf`;
    }
  }

  function scheduleSave() {
    saveStatus.textContent = t('savingStatus');
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      persistCurrentResume();
    }, 600);
  }

  function toggleEditable(field, btn) {
    const isLocked = field.hasAttribute('readonly');
    if (isLocked) {
      field.removeAttribute('readonly');
      field.focus();
      btn.classList.add('editing');
      btn.textContent = '✔️';
    } else {
      field.setAttribute('readonly', true);
      btn.classList.remove('editing');
      btn.textContent = '✏️';
      persistCurrentResume();
    }
  }

  function setContactEditing(editing, focusField = null) {
    if (editing) {
      phoneInput.removeAttribute('readonly');
      contactEmailInput.removeAttribute('readonly');
      contactBox.classList.add('editing');
      editContactBtn.classList.add('editing');
      editContactBtn.textContent = '✔️';
      (focusField || phoneInput).focus();
    } else {
      phoneInput.setAttribute('readonly', true);
      contactEmailInput.setAttribute('readonly', true);
      contactBox.classList.remove('editing');
      editContactBtn.classList.remove('editing');
      editContactBtn.textContent = '✏️';
      persistCurrentResume();
    }
  }

  editTitleBtn.addEventListener('click', () => toggleEditable(titleInput, editTitleBtn));
  editSubtitleBtn.addEventListener('click', () => toggleEditable(subtitleInput, editSubtitleBtn));
  editContactBtn.addEventListener('click', () => {
    const isLocked = phoneInput.hasAttribute('readonly');
    setContactEditing(isLocked);
  });

  titleInput.addEventListener('input', scheduleSave);
  subtitleInput.addEventListener('input', () => {
    autoResizeTextarea(subtitleInput);
    scheduleSave();
  });

  phoneInput.addEventListener('input', () => {
    phoneInput.value = formatPhoneByLang(phoneInput.value, getLang());
    scheduleSave();
  });

  contactEmailInput.addEventListener('input', scheduleSave);

  subtitleInput.addEventListener('click', () => {
    if (subtitleInput.hasAttribute('readonly') && !subtitleInput.value.trim()) {
      toggleEditable(subtitleInput, editSubtitleBtn);
    }
  });
  phoneInput.addEventListener('click', () => {
    if (phoneInput.hasAttribute('readonly') && !phoneInput.value.trim()) {
      setContactEditing(true, phoneInput);
    }
  });
  contactEmailInput.addEventListener('click', () => {
    if (contactEmailInput.hasAttribute('readonly') && !contactEmailInput.value.trim()) {
      setContactEditing(true, contactEmailInput);
    }
  });

  function formatMonthYear(value) {
    if (!value) return '';
    const [year, month] = value.split('-');
    return `${month}/${year}`;
  }

  function createBalloonElement(balloonData) {
    const wrapper = document.createElement('div');
    wrapper.className = 'balloon-wrapper';
    wrapper.dataset.balloonId = balloonData.id;

    const initialFontSize = Math.min(26, Math.max(10, Math.round(Number(balloonData.fontSize) || 14)));

    wrapper.innerHTML = `
      <div class="balloon-title-bar">
        <input
          type="text"
          class="balloon-title-input"
          aria-label="Section Title"
          data-i18n-placeholder="sectionTitlePlaceholder"
          placeholder="${escapeHtml(t('sectionTitlePlaceholder'))}"
        />
        <button type="button" class="balloon-delete-btn" title="Delete" aria-label="Delete section">🗑️</button>
      </div>

      <div class="balloon-body">
        <div class="balloon-toolbar">
          <button type="button" class="tool-btn format-btn btn-bold" data-i18n-title="boldTooltip" title="${escapeHtml(t('boldTooltip'))}" aria-label="Bold">
            <strong>B</strong>
          </button>
          <button type="button" class="tool-btn format-btn btn-italic" data-i18n-title="italicTooltip" title="${escapeHtml(t('italicTooltip'))}" aria-label="Italic">
            <em>I</em>
          </button>
          <button type="button" class="tool-btn format-btn btn-underline" data-i18n-title="underlineTooltip" title="${escapeHtml(t('underlineTooltip'))}" aria-label="Underline">
            <u>U</u>
          </button>

          <span class="toolbar-divider" aria-hidden="true"></span>

          <button type="button" class="tool-btn format-btn btn-font-dec" data-i18n-title="fontDecreaseTooltip" title="${escapeHtml(t('fontDecreaseTooltip'))}" aria-label="Decrease font size">
            A-
          </button>
          <span class="font-size-badge" aria-live="polite">${initialFontSize}</span>
          <button type="button" class="tool-btn format-btn btn-font-inc" data-i18n-title="fontIncreaseTooltip" title="${escapeHtml(t('fontIncreaseTooltip'))}" aria-label="Increase font size">
            A+
          </button>

          <span class="toolbar-divider" aria-hidden="true"></span>

          <button type="button" class="tool-btn btn-bullet">
            <span aria-hidden="true">•</span> <span data-i18n="bulletListBtn">${escapeHtml(t('bulletListBtn'))}</span>
          </button>
          <button type="button" class="tool-btn btn-date-toggle">
            <span aria-hidden="true">📅</span> <span data-i18n="insertDateBtn">${escapeHtml(t('insertDateBtn'))}</span>
          </button>
        </div>

        <div class="date-popover hidden">
          <label class="date-field">
            <span data-i18n="dateStartLabel">${escapeHtml(t('dateStartLabel'))}</span>
            <input type="month" class="date-start-input" />
          </label>
          <label class="date-field">
            <span data-i18n="dateEndLabel">${escapeHtml(t('dateEndLabel'))}</span>
            <input type="month" class="date-end-input" />
          </label>
          <label class="date-present-label">
            <input type="checkbox" class="date-present-checkbox" />
            <span data-i18n="datePresentLabel">${escapeHtml(t('datePresentLabel'))}</span>
          </label>
          <button type="button" class="btn-primary btn-apply-date" data-i18n="dateApplyBtn">
            ${escapeHtml(t('dateApplyBtn'))}
          </button>
          <p class="date-cursor-hint" data-i18n="dateCursorHint">
            ${escapeHtml(t('dateCursorHint'))}
          </p>
        </div>

        <div
          class="balloon-textarea balloon-rich-editor"
          contenteditable="true"
          role="textbox"
          aria-multiline="true"
          aria-label="Section Content"
          data-i18n-placeholder="sectionBodyPlaceholder"
          data-placeholder="${escapeHtml(t('sectionBodyPlaceholder'))}"
        ></div>
      </div>
    `;

    const headingInput = wrapper.querySelector('.balloon-title-input');
    const editor = wrapper.querySelector('.balloon-rich-editor');
    const deleteBtn = wrapper.querySelector('.balloon-delete-btn');
    const boldBtn = wrapper.querySelector('.btn-bold');
    const italicBtn = wrapper.querySelector('.btn-italic');
    const underlineBtn = wrapper.querySelector('.btn-underline');
    const fontDecBtn = wrapper.querySelector('.btn-font-dec');
    const fontSizeBadge = wrapper.querySelector('.font-size-badge');
    const fontIncBtn = wrapper.querySelector('.btn-font-inc');
    const bulletBtn = wrapper.querySelector('.btn-bullet');
    const dateToggleBtn = wrapper.querySelector('.btn-date-toggle');
    const datePopover = wrapper.querySelector('.date-popover');
    const dateStart = wrapper.querySelector('.date-start-input');
    const dateEnd = wrapper.querySelector('.date-end-input');
    const datePresent = wrapper.querySelector('.date-present-checkbox');
    const applyDateBtn = wrapper.querySelector('.btn-apply-date');

    let savedRange = null;
    let isToolbarActionPending = false;
    let toolbarLockTimer = null;

    editor.dataset.fontSize = String(initialFontSize);
    editor.style.fontSize = `${initialFontSize}px`;

    headingInput.value = balloonData.heading || '';
    editor.innerHTML = getBalloonDisplayHtml(balloonData);

    function lockSelectionBriefly() {
      isToolbarActionPending = true;
      clearTimeout(toolbarLockTimer);
      toolbarLockTimer = setTimeout(() => {
        isToolbarActionPending = false;
      }, 250);
    }

    function syncEmptyState() {
      const empty = isRichHtmlEmpty(editor.innerHTML);
      editor.classList.toggle('is-empty', empty);
      if (empty && editor.innerHTML !== '') {
        editor.innerHTML = '';
      }
    }

    function updateFontBadge(size) {
      if (fontSizeBadge) {
        fontSizeBadge.textContent = String(Math.round(Number(size) || Number(editor.dataset.fontSize) || 14));
      }
    }

    function captureCurrentSelection() {
      const sel = window.getSelection();
      if (!sel || sel.rangeCount === 0) return false;
      const rawRange = sel.getRangeAt(0);

      let touchesEditor = false;
      try {
        touchesEditor = editor.contains(rawRange.commonAncestorContainer) || rawRange.intersectsNode(editor);
      } catch {
        touchesEditor = false;
      }

      if (!touchesEditor) return false;

      if (rawRange.collapsed && !editor.contains(rawRange.startContainer)) {
        return false;
      }

      savedRange = clampRangeToEditor(rawRange, editor);
      return true;
    }

    function placeCaretAtEnd() {
      editor.focus();
      const range = document.createRange();
      range.selectNodeContents(editor);
      range.collapse(false);
      const sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
      savedRange = range.cloneRange();
      return range;
    }

    function restoreSavedRangeOrEnd() {
      editor.focus();
      if (savedRange) {
        try {
          if (editor.contains(savedRange.startContainer) && editor.contains(savedRange.endContainer)) {
            const sel = window.getSelection();
            sel.removeAllRanges();
            sel.addRange(savedRange);
            return sel.getRangeAt(0);
          }
        } catch {
          // Se o nó salvo não existir mais, vai para o final
        }
      }
      return placeCaretAtEnd();
    }

    function updateToolbarActiveStates(activeInsideEditor) {
      if (!activeInsideEditor) {
        boldBtn.classList.remove('active');
        italicBtn.classList.remove('active');
        underlineBtn.classList.remove('active');
        return;
      }

      try {
        boldBtn.classList.toggle('active', document.queryCommandState('bold'));
        italicBtn.classList.toggle('active', document.queryCommandState('italic'));
        underlineBtn.classList.toggle('active', document.queryCommandState('underline'));
      } catch {
        // Ignora caso o navegador não suporte queryCommandState no momento
      }

      if (savedRange) {
        if (!savedRange.collapsed) {
          const previewNodes = getSelectedTextNodes(savedRange, false);
          const firstReadable = previewNodes.find((n) => n.nodeValue.trim().length > 0) || previewNodes[0];
          if (firstReadable) {
            updateFontBadge(getExplicitNodeFontSize(firstReadable, editor));
            return;
          }
        }
        updateFontBadge(getExplicitNodeFontSize(savedRange.startContainer, editor));
      } else {
        updateFontBadge(editor.dataset.fontSize);
      }
    }

    wrapper._onSelectionChange = () => {
      if (isToolbarActionPending) return;
      const captured = captureCurrentSelection();
      updateToolbarActiveStates(captured);
    };

    function getCurrentLineTextBeforeCaret(range) {
      let block = range.startContainer;
      if (block.nodeType === Node.TEXT_NODE) block = block.parentElement;
      while (block && block !== editor && !['DIV', 'P', 'LI'].includes(block.tagName)) {
        block = block.parentElement;
      }
      if (!block || !editor.contains(block)) block = editor;

      const temp = document.createRange();
      temp.setStart(block, 0);
      temp.setEnd(range.startContainer, range.startOffset);
      const frag = temp.cloneContents();
      const holder = document.createElement('div');
      holder.appendChild(frag);
      holder.querySelectorAll('br').forEach((br) => br.replaceWith('\n'));
      const lines = (holder.textContent || '').split('\n');
      return lines[lines.length - 1] || '';
    }

    function insertPlainTextAtSelection(text) {
      const range = restoreSavedRangeOrEnd();
      range.deleteContents();

      const parts = String(text || '').split('\n');
      const frag = document.createDocumentFragment();
      let lastNode = null;

      parts.forEach((part, index) => {
        if (index > 0) {
          lastNode = document.createElement('br');
          frag.appendChild(lastNode);
        }
        if (part.length > 0) {
          lastNode = document.createTextNode(part);
          frag.appendChild(lastNode);
        }
      });

      range.insertNode(frag);

      if (lastNode) {
        const afterRange = document.createRange();
        if (lastNode.nodeType === Node.TEXT_NODE) {
          afterRange.setStart(lastNode, lastNode.nodeValue.length);
        } else {
          afterRange.setStartAfter(lastNode);
        }
        afterRange.collapse(true);
        const sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(afterRange);
        savedRange = afterRange.cloneRange();
      }

      syncEmptyState();
      updateToolbarActiveStates(true);
      scheduleSave();
    }

    function applyFormatCommand(command) {
      restoreSavedRangeOrEnd();
      try {
        document.execCommand('styleWithCSS', false, false);
        document.execCommand(command, false, null);
      } catch (err) {
        console.warn('Comando de formatação falhou:', command, err);
      }
      captureCurrentSelection();
      syncEmptyState();
      updateToolbarActiveStates(true);
      scheduleSave();
    }

    function getSelectedTextNodes(range, splitBoundaries = true) {
      const workRange = range.cloneRange();

      if (splitBoundaries) {
        if (
          workRange.startContainer === workRange.endContainer &&
          workRange.startContainer.nodeType === Node.TEXT_NODE
        ) {
          let textNode = workRange.startContainer;
          const startOff = workRange.startOffset;
          const endOff = workRange.endOffset;

          if (endOff < textNode.nodeValue.length) {
            textNode.splitText(endOff);
          }
          if (startOff > 0) {
            textNode = textNode.splitText(startOff);
          }

          workRange.setStart(textNode, 0);
          workRange.setEnd(textNode, textNode.nodeValue.length);
        } else {
          if (
            workRange.endContainer.nodeType === Node.TEXT_NODE &&
            workRange.endOffset > 0 &&
            workRange.endOffset < workRange.endContainer.nodeValue.length
          ) {
            workRange.endContainer.splitText(workRange.endOffset);
            workRange.setEnd(workRange.endContainer, workRange.endContainer.nodeValue.length);
          }

          if (
            workRange.startContainer.nodeType === Node.TEXT_NODE &&
            workRange.startOffset > 0 &&
            workRange.startOffset < workRange.startContainer.nodeValue.length
          ) {
            const rightPart = workRange.startContainer.splitText(workRange.startOffset);
            workRange.setStart(rightPart, 0);
          }
        }
      }

      const nodes = [];
      const walker = document.createTreeWalker(editor, NodeFilter.SHOW_TEXT, null);
      let current = walker.nextNode();

      while (current) {
        if (current.nodeValue && current.nodeValue.length > 0) {
          try {
            if (splitBoundaries) {
              const startCmp = workRange.comparePoint(current, 0);
              const endCmp = workRange.comparePoint(current, current.nodeValue.length);
              if (startCmp === 0 && endCmp === 0) {
                nodes.push(current);
              }
            } else if (workRange.intersectsNode(current)) {
              nodes.push(current);
            }
          } catch {
            // Ignora nós fora da árvore
          }
        }
        current = walker.nextNode();
      }

      return nodes;
    }

    function applyFontSizeStep(direction) {
      const range = restoreSavedRangeOrEnd();

      if (range.collapsed) {
        const currentBase = Number(editor.dataset.fontSize) || 14;
        const nextBase = getNextFontSize(currentBase, direction);
        editor.dataset.fontSize = String(nextBase);
        editor.style.fontSize = `${nextBase}px`;

        editor.querySelectorAll('span').forEach((span) => {
          if (span.style && span.style.fontSize) {
            const match = span.style.fontSize.trim().match(/^(\d+(?:\.\d+)?)px$/);
            if (match) {
              const nextSpanSize = getNextFontSize(parseFloat(match[1]), direction);
              span.style.fontSize = `${nextSpanSize}px`;
            }
          }
        });

        updateFontBadge(nextBase);
        captureCurrentSelection();
        scheduleSave();
        return;
      }

      const selectedNodes = getSelectedTextNodes(range, true);
      if (selectedNodes.length === 0) return;

      let badgeSize = null;

      selectedNodes.forEach((textNode) => {
        const currentSize = getExplicitNodeFontSize(textNode, editor);
        const nextSize = getNextFontSize(currentSize, direction);

        if (badgeSize === null && textNode.nodeValue.trim().length > 0) {
          badgeSize = nextSize;
        }

        const parent = textNode.parentElement;
        const canReuseSpan =
          parent &&
          parent !== editor &&
          parent.tagName === 'SPAN' &&
          parent.childNodes.length === 1 &&
          !parent.style.fontWeight &&
          !parent.style.fontStyle &&
          !parent.style.textDecoration;

        if (canReuseSpan) {
          parent.style.fontSize = `${nextSize}px`;
        } else {
          const span = document.createElement('span');
          span.style.fontSize = `${nextSize}px`;
          textNode.parentNode.insertBefore(span, textNode);
          span.appendChild(textNode);
        }
      });

      const firstText = selectedNodes[0];
      const lastText = selectedNodes[selectedNodes.length - 1];
      const newRange = document.createRange();
      newRange.setStart(firstText, 0);
      newRange.setEnd(lastText, lastText.nodeValue.length);

      const sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(newRange);
      savedRange = newRange.cloneRange();

      updateFontBadge(badgeSize !== null ? badgeSize : getExplicitNodeFontSize(firstText, editor));
      syncEmptyState();
      updateToolbarActiveStates(true);
      scheduleSave();
    }

    [boldBtn, italicBtn, underlineBtn, fontDecBtn, fontIncBtn, bulletBtn, dateToggleBtn].forEach((btn) => {
      btn.addEventListener('pointerdown', () => {
        captureCurrentSelection();
        lockSelectionBriefly();
      });
      btn.addEventListener('mousedown', (e) => {
        e.preventDefault();
      });
    });

    boldBtn.addEventListener('click', () => applyFormatCommand('bold'));
    italicBtn.addEventListener('click', () => applyFormatCommand('italic'));
    underlineBtn.addEventListener('click', () => applyFormatCommand('underline'));
    fontDecBtn.addEventListener('click', () => applyFontSizeStep(-1));
    fontIncBtn.addEventListener('click', () => applyFontSizeStep(1));

    headingInput.addEventListener('input', scheduleSave);

    editor.addEventListener('input', () => {
      syncEmptyState();
      captureCurrentSelection();
      updateToolbarActiveStates(true);
      scheduleSave();
    });

    editor.addEventListener('focus', () => {
      captureCurrentSelection();
      updateToolbarActiveStates(true);
    });

    editor.addEventListener('paste', (e) => {
      e.preventDefault();
      const text = (e.clipboardData || window.clipboardData).getData('text/plain');
      insertPlainTextAtSelection(text);
    });

    editor.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        const sel = window.getSelection();
        if (!sel || sel.rangeCount === 0) return;
        const range = sel.getRangeAt(0);
        if (!editor.contains(range.commonAncestorContainer)) return;

        const currentLine = getCurrentLineTextBeforeCaret(range);
        if (currentLine.startsWith('• ') || currentLine.startsWith('•\u00A0')) {
          e.preventDefault();
          if (currentLine.trim() === '•') {
            if (range.startContainer.nodeType === Node.TEXT_NODE) {
              const textNode = range.startContainer;
              const offset = range.startOffset;
              const bulletIdx = textNode.nodeValue.lastIndexOf('•', offset);
              if (bulletIdx !== -1) {
                textNode.nodeValue = textNode.nodeValue.slice(0, bulletIdx) + textNode.nodeValue.slice(offset);
                const newRange = document.createRange();
                newRange.setStart(textNode, bulletIdx);
                newRange.collapse(true);
                sel.removeAllRanges();
                sel.addRange(newRange);
                savedRange = newRange.cloneRange();
              }
            }
            syncEmptyState();
            scheduleSave();
          } else {
            insertPlainTextAtSelection('\n• ');
          }
        }
      }
    });

    bulletBtn.addEventListener('click', () => {
      const range = restoreSavedRangeOrEnd();
      const lineBefore = getCurrentLineTextBeforeCaret(range);
      const needsNewline = lineBefore.trim().length > 0;
      insertPlainTextAtSelection((needsNewline ? '\n' : '') + '• ');
    });

    dateToggleBtn.addEventListener('click', () => {
      datePopover.classList.toggle('hidden');
    });

    datePresent.addEventListener('change', () => {
      dateEnd.disabled = datePresent.checked;
      if (datePresent.checked) dateEnd.value = '';
    });

    applyDateBtn.addEventListener('click', () => {
      const startFmt = formatMonthYear(dateStart.value);
      const endFmt = datePresent.checked ? t('presentWord') : formatMonthYear(dateEnd.value);

      if (!startFmt && !endFmt) return;

      let formatted = '';
      if (startFmt && endFmt) {
        formatted = ` (${startFmt} – ${endFmt})`;
      } else {
        formatted = ` (${startFmt || endFmt})`;
      }

      insertPlainTextAtSelection(formatted);
      datePopover.classList.add('hidden');
    });

    deleteBtn.addEventListener('click', () => {
      wrapper.remove();
      persistCurrentResume();
    });

    syncEmptyState();
    return wrapper;
  }

  function loadResumeIntoEditor(resumeId, keepModalOpen = false) {
    const resume = getUserResumes().find((r) => r.id === resumeId);
    if (!resume) return;

    activeResumeId = resume.id;
    titleInput.value = resume.title || currentUser.fullName;
    subtitleInput.value = resume.subtitle || '';
    phoneInput.value = resume.phone || '';
    contactEmailInput.value = resolveContactEmail(resume.contactEmail);

    titleInput.setAttribute('readonly', true);
    subtitleInput.setAttribute('readonly', true);
    phoneInput.setAttribute('readonly', true);
    contactEmailInput.setAttribute('readonly', true);

    contactBox.classList.remove('editing');
    editTitleBtn.classList.remove('editing');
    editTitleBtn.textContent = '✏️';
    editSubtitleBtn.classList.remove('editing');
    editSubtitleBtn.textContent = '✏️';
    editContactBtn.classList.remove('editing');
    editContactBtn.textContent = '✏️';
    autoResizeTextarea(subtitleInput);

    fileBadge.textContent = `${resume.fileName}.pdf`;

    balloonsContainer.innerHTML = '';
    const balloons = resume.balloons && resume.balloons.length > 0
      ? resume.balloons
      : [{ id: 'b_' + Date.now(), heading: '', content: '', contentHtml: '', fontSize: 14 }];

    balloons.forEach((b) => {
      balloonsContainer.appendChild(createBalloonElement(b));
    });

    if (!keepModalOpen) {
      choiceModal.classList.add('hidden');
    }
  }

  addBalloonBtn.addEventListener('click', () => {
    const newBalloon = {
      id: 'b_' + Date.now() + Math.random().toString(16).slice(2, 5),
      heading: '',
      content: '',
      contentHtml: '',
      fontSize: 14
    };
    const el = createBalloonElement(newBalloon);
    balloonsContainer.appendChild(el);
    el.querySelector('.balloon-title-input').focus();
    persistCurrentResume();
  });

  function openChoiceModal(showListDirectly = false) {
    choiceModal.classList.remove('hidden');
    closeChoiceBtn.classList.remove('hidden');

    if (showListDirectly) {
      choiceStepMain.classList.add('hidden');
      choiceStepList.classList.remove('hidden');
      renderSavedResumesList();
    } else {
      choiceStepMain.classList.remove('hidden');
      choiceStepList.classList.add('hidden');
    }
  }

  function closeChoiceModal() {
    isStartupChoice = false;
    choiceModal.classList.add('hidden');
  }

  function renderSavedResumesList() {
    const list = getUserResumes();
    savedListEl.innerHTML = '';

    list.forEach((resume) => {
      const isCurrentActive = !isStartupChoice && resume.id === activeResumeId;
      const item = document.createElement('div');
      item.className = `saved-resume-item ${isCurrentActive ? 'current' : ''}`;
      item.innerHTML = `
        <div class="saved-resume-meta">
          <strong>${escapeHtml(resume.fileName)}.pdf</strong>
          <span>${escapeHtml(t('versionLabel'))} ${escapeHtml(resume.version)} • ${escapeHtml(resume.title || currentUser.fullName)}</span>
        </div>
        <div class="saved-resume-btns">
          <button type="button" class="${isCurrentActive ? 'btn-secondary' : 'btn-primary'} btn-open-item">
            ${escapeHtml(isCurrentActive ? t('currentOpenBtn') : t('openBtn'))}
          </button>
          <button type="button" class="btn-reject btn-delete-item">${escapeHtml(t('deleteBtn'))}</button>
        </div>
      `;

      item.querySelector('.btn-open-item').addEventListener('click', async () => {
        if (isCurrentActive) {
          closeChoiceModal();
          return;
        }
        await createVersionFromResume(resume.id);
      });

      item.querySelector('.btn-delete-item').addEventListener('click', async () => {
        if (!confirm(t('confirmDeleteResume'))) return;

        const filtered = getUserResumes().filter((r) => r.id !== resume.id);
        const renumbered = await renumberAndSaveUserResumes(filtered);

        if (renumbered.length === 0) {
          await createNewResume();
          return;
        }

        if (activeResumeId === resume.id) {
          loadResumeIntoEditor(renumbered[renumbered.length - 1].id, true);
        } else {
          const active = renumbered.find((r) => r.id === activeResumeId);
          if (active) fileBadge.textContent = `${active.fileName}.pdf`;
        }

        renderSavedResumesList();
      });

      savedListEl.appendChild(item);
    });
  }

  document.getElementById('btn-create-new-resume').addEventListener('click', () => createNewResume());
  document.getElementById('btn-new-from-list').addEventListener('click', () => createNewResume());
  document.getElementById('btn-continue-old-resume').addEventListener('click', () => {
    choiceStepMain.classList.add('hidden');
    choiceStepList.classList.remove('hidden');
    renderSavedResumesList();
  });
  document.getElementById('btn-back-to-choice').addEventListener('click', () => {
    choiceStepList.classList.add('hidden');
    choiceStepMain.classList.remove('hidden');
  });
  closeChoiceBtn.addEventListener('click', closeChoiceModal);

  openResumesBtn.addEventListener('click', async () => {
    await persistCurrentResume();
    await refreshUserResumesFromCloud();
    openChoiceModal(true);
  });

  logoutBtn.addEventListener('click', async () => {
    await persistCurrentResume();
    localStorage.removeItem(KEYS.CURRENT_USER);
    window.location.href = 'login.html';
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && saveTimer) {
      persistCurrentResume();
    }
  });

  /* ---------- Gerar PDF e Exibir Pré-visualização (Quebra de Página Limpa) ---------- */
  function renderPdfLineHtml(lineHtml) {
    const plain = getPlainTextFromHtml(lineHtml).trim();
    const isBullet = plain.startsWith('•');
    const bulletStyle = isBullet ? 'padding-left:14px; text-indent:-10px;' : '';
    return `<div class="pdf-line" style="break-inside:avoid; page-break-inside:avoid; padding:1px 0 3px 0; ${bulletStyle} word-break:break-word;">${lineHtml}</div>`;
  }

  function buildPrintableResumeElement(resume, responsive = false) {
    const container = document.createElement('div');
    container.style.width = '100%';
    container.style.padding = responsive ? 'clamp(20px, 4vw, 38px)' : '0';
    container.style.margin = '0';
    container.style.background = '#ffffff';
    container.style.color = '#1a1a1a';
    container.style.fontFamily = 'Inter, Arial, sans-serif';
    container.style.lineHeight = '1.55';
    container.style.boxSizing = 'border-box';

    const contactParts = [
      String(resume.phone || '').trim(),
      String(resume.contactEmail || '').trim()
    ].filter(Boolean);

    const contactHtml = contactParts.length > 0
      ? `<div style="font-size:12.5px; color:#5c5449; padding-top:6px; word-break:break-word;">${contactParts.map(escapeHtml).join('  •  ')}</div>`
      : '';

    const sectionsHtml = (resume.balloons || [])
      .filter((b) => String(b.heading || '').trim() || String(b.content || '').trim() || !isRichHtmlEmpty(b.contentHtml))
      .map((b) => {
        const headingText = String(b.heading || '').trim();
        const baseFontSize = Math.min(26, Math.max(10, Math.round(Number(b.fontSize) || 14)));
        const richSource = typeof b.contentHtml === 'string' && !isRichHtmlEmpty(b.contentHtml)
          ? b.contentHtml
          : plainTextToRichHtml(b.content || '');

        const lines = splitRichHtmlIntoLines(richSource);

        // Agrupa linhas consecutivas (ex: blocos de curso/experiência separados por linha em branco)
        const groups = [];
        let currentGroup = [];
        lines.forEach((lineHtml) => {
          if (getPlainTextFromHtml(lineHtml).trim() === '') {
            if (currentGroup.length > 0) {
              groups.push(currentGroup);
              currentGroup = [];
            }
          } else {
            currentGroup.push(lineHtml);
          }
        });
        if (currentGroup.length > 0) {
          groups.push(currentGroup);
        }

        const renderGroupHtml = (group, isLastGroup) => {
          const innerLines = group.map(renderPdfLineHtml).join('');
          const padBottom = isLastGroup ? '0' : '10px';
          // Blocos de até 6 linhas ficam juntos na mesma página; blocos maiores quebram linha a linha sem cortar letras
          if (group.length <= 6) {
            return `<div class="pdf-entry" style="break-inside:avoid; page-break-inside:avoid; padding-bottom:${padBottom};">${innerLines}</div>`;
          }
          return `<div style="padding-bottom:${padBottom};">${innerLines}</div>`;
        };

        const headingHtml = headingText
          ? `<h3 style="font-size:14px; text-transform:uppercase; letter-spacing:0.6px; color:#1f1b16; border-bottom:2px solid #facc15; padding-bottom:4px; margin:0 0 8px 0;">${escapeHtml(headingText)}</h3>`
          : '';

        let sectionContentHtml = '';
        if (headingHtml && groups.length > 0 && groups[0].length <= 6) {
          const firstBlock = renderGroupHtml(groups[0], groups.length === 1);
          const restBlocks = groups
            .slice(1)
            .map((g, idx) => renderGroupHtml(g, idx === groups.length - 2))
            .join('');
          sectionContentHtml = `
            <div class="pdf-heading-group" style="break-inside:avoid; page-break-inside:avoid;">
              ${headingHtml}
              <div style="font-size:${baseFontSize}px; color:#2b2b2b; line-height:1.55;">${firstBlock}</div>
            </div>
            ${restBlocks ? `<div style="font-size:${baseFontSize}px; color:#2b2b2b; line-height:1.55;">${restBlocks}</div>` : ''}
          `;
        } else {
          const allBlocks = groups
            .map((g, idx) => renderGroupHtml(g, idx === groups.length - 1))
            .join('');
          sectionContentHtml = `
            ${headingHtml ? `<div class="pdf-heading-group" style="break-inside:avoid; page-break-inside:avoid;">${headingHtml}</div>` : ''}
            <div style="font-size:${baseFontSize}px; color:#2b2b2b; line-height:1.55;">${allBlocks}</div>
          `;
        }

        return `<div class="pdf-section" style="padding-bottom:18px;">${sectionContentHtml}</div>`;
      })
      .join('');

    const subtitleText = String(resume.subtitle || '').trim();

    container.innerHTML = `
      <div class="pdf-header" style="break-inside:avoid; page-break-inside:avoid; border-bottom:3px solid #ca8a04; padding-bottom:14px; margin-bottom:18px;">
        <h1 style="font-size:26px; font-weight:800; color:#111; margin:0 0 6px 0; word-break:break-word;">
          ${escapeHtml(resume.title || currentUser.fullName)}
        </h1>
        ${subtitleText
          ? `<div style="font-size:13.5px; color:#4b453d; white-space:pre-line; word-break:break-word;">${escapeHtml(subtitleText)}</div>`
          : ''}
        ${contactHtml}
      </div>
      ${sectionsHtml}
    `;

    return container;
  }

  function getPdfOptions(fileName) {
    return {
      margin: [14, 14, 14, 14],
      filename: `${fileName}.pdf`,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: {
        scale: 2,
        useCORS: true,
        scrollX: 0,
        scrollY: 0,
        backgroundColor: '#ffffff'
      },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
      pagebreak: {
        mode: ['css', 'legacy'],
        avoid: ['.pdf-header', '.pdf-heading-group', '.pdf-entry', '.pdf-line']
      }
    };
  }

  generatePdfBtn.addEventListener('click', async () => {
    await persistCurrentResume();
    const resume = getActiveResume();
    if (!resume) return;

    if (typeof html2pdf !== 'function') {
      alert('A biblioteca de PDF não carregou. Verifique sua conexão com a internet e recarregue a página (F5).');
      return;
    }

    const originalText = generatePdfBtn.textContent;
    generatePdfBtn.textContent = t('generatingPdfText');
    generatePdfBtn.disabled = true;

    const printEl = buildPrintableResumeElement(resume, false);

    try {
      if (document.fonts && document.fonts.ready) {
        await document.fonts.ready;
      }

      const pdfBlob = await html2pdf()
        .set(getPdfOptions(resume.fileName))
        .from(printEl)
        .outputPdf('blob');

      if (lastGeneratedPdfBlobUrl) {
        URL.revokeObjectURL(lastGeneratedPdfBlobUrl);
      }
      const blobUrl = URL.createObjectURL(pdfBlob);
      lastGeneratedPdfBlobUrl = blobUrl;

      pdfFilenameLabel.textContent = `${resume.fileName}.pdf`;

      if (isTouchOrTabletDevice() && pdfVisualPreview) {
        pdfFrame.classList.add('hidden');
        pdfVisualPreview.classList.remove('hidden');
        pdfVisualPreview.innerHTML = '';
        const paper = document.createElement('div');
        paper.className = 'pdf-visual-paper';
        paper.appendChild(buildPrintableResumeElement(resume, true));
        pdfVisualPreview.appendChild(paper);
      } else {
        if (pdfVisualPreview) pdfVisualPreview.classList.add('hidden');
        pdfFrame.classList.remove('hidden');
        pdfFrame.src = blobUrl;
      }

      pdfModal.classList.remove('hidden');

      pdfDownloadBtn.onclick = () => {
        const link = document.createElement('a');
        link.href = blobUrl;
        link.download = `${resume.fileName}.pdf`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      };
    } catch (err) {
      console.error('Erro detalhado ao gerar PDF:', err);
      alert('Não foi possível gerar o PDF: ' + (err && err.message ? err.message : 'erro inesperado'));
    } finally {
      generatePdfBtn.textContent = originalText;
      generatePdfBtn.disabled = false;
    }
  });

  function closePdfModal() {
    pdfModal.classList.add('hidden');
  }
  pdfBackEditBtn.addEventListener('click', closePdfModal);
  closePdfModalBtn.addEventListener('click', closePdfModal);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (!pdfModal.classList.contains('hidden')) closePdfModal();
      else if (!choiceModal.classList.contains('hidden')) closeChoiceModal();
    }
  });

  // Carrega os currículos do Firestore ao abrir o editor
  saveStatus.textContent = t('loadingStatus');
  const existing = await refreshUserResumesFromCloud();
  saveStatus.textContent = t('savedStatus');

  if (existing.length === 0) {
    await createNewResume();
  } else {
    isStartupChoice = true;
    loadResumeIntoEditor(existing[existing.length - 1].id, true);
    openChoiceModal(false);
  }
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/* =========================================================
   BOOT DO APLICATIVO
   ========================================================= */
document.addEventListener('DOMContentLoaded', async () => {
  localStorage.removeItem(KEYS.LANG);

  document.querySelectorAll('.lang-btn').forEach((btn) => {
    btn.addEventListener('click', () => setLang(btn.dataset.lang));
  });

  applyTranslations();
  initCreatorModal();

  await initCloudDB();

  const page = document.body.dataset.page;
  if (page === 'login') initLoginPage();
  if (page === 'builder') await initBuilderPage();
  if (page === 'admin') initAdminPage();
});