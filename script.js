/* =========================================================
   ENDEREÇO DA API SEGURA E CONSTANTES PÚBLICAS
   (Nenhuma senha, chave de API ou arquivo privado fica aqui)
   ========================================================= */
const API_URL = '/api/app';

const KEYS = {
  CURRENT_USER: 'b64_current_user',
  LANG: 'b64_lang',
  LANG_MANUAL: 'b64_lang_manual',
  ADMIN_SESSION: 'b64_admin_token'
};

const FONT_SIZE_STEPS = [10, 11, 12, 13, 14, 15, 16, 18, 20, 22, 24, 26];

/* =========================================================
   COMUNICAÇÃO COM O BACKEND SEGURO (/api/app)
   ========================================================= */
async function apiRequest(action, payload = {}, token = null) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(API_URL, {
    method: 'POST',
    headers,
    body: JSON.stringify({ action, ...payload })
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || `Erro HTTP ${res.status}`);
    err.status = res.status;
    err.code = data.code || '';
    err.data = data;
    throw err;
  }

  return data;
}

async function fetchPrivateImageBlobUrl(queryString, token) {
  const res = await fetch(`${API_URL}?${queryString}`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`HTTP ${res.status} ${errText}`);
  }
  const blob = await res.blob();
  return URL.createObjectURL(blob);
}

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

    .admin-usage-meta {
      margin-top: 4px;
      font-size: 11.5px;
      color: #6b5f49;
    }

    .admin-usage-meta.warning {
      color: #b45309;
      font-weight: 600;
    }

    .admin-usage-meta.danger {
      color: #b91c1c;
      font-weight: 700;
    }

    #secret-image-btn {
      z-index: 90;
    }
  `;
  document.head.appendChild(style);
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
   TRADUÇÕES (INGLÊS, PORTUGUÊS E ITALIANO)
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
    syncErrorStatus: 'Sync error',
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
    maxResumesReached: 'You reached the maximum limit of saved resumes. Please delete an older version before creating a new one.',
    pdfPreviewTitle: 'PDF Preview',
    keepEditingBtn: 'Back & Edit',
    downloadPdfBtn: 'Download PDF',
    generatingPdfText: 'Generating PDF...',
    versionLabel: 'Version',
    creatorPhotoMissing: 'Unable to load creator photos right now.'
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
    syncErrorStatus: 'Erro ao salvar',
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
    maxResumesReached: 'Você atingiu o limite máximo de currículos salvos. Exclua uma versão antiga antes de criar outra.',
    pdfPreviewTitle: 'Pré-visualização do PDF',
    keepEditingBtn: 'Voltar e Editar',
    downloadPdfBtn: 'Baixar PDF',
    generatingPdfText: 'Gerando PDF...',
    versionLabel: 'Versão',
    creatorPhotoMissing: 'Não foi possível carregar as fotos agora.'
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
    syncErrorStatus: 'Errore di salvataggio',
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
    maxResumesReached: 'Hai raggiunto il limite massimo di curriculum salvati. Elimina una versione precedente prima di crearne una nuova.',
    pdfPreviewTitle: 'Anteprima PDF',
    keepEditingBtn: 'Torna a Modificare',
    downloadPdfBtn: 'Scarica PDF',
    generatingPdfText: 'Generazione PDF...',
    versionLabel: 'Versione',
    creatorPhotoMissing: 'Impossibile caricare le foto in questo momento.'
  }
};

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
   UTILITÁRIOS DE FORMATAÇÃO RICA E QUEBRA DE PDF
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
      if (hasInlineInCurrentLine) flushLine();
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
      if (hasInlineInCurrentLine) flushLine();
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
  if (hasInlineInCurrentLine) flushLine();

  while (lines.length > 0 && getPlainTextFromHtml(lines[0]).trim() === '') {
    lines.shift();
  }
  while (lines.length > 0 && getPlainTextFromHtml(lines[lines.length - 1]).trim() === '') {
    lines.pop();
  }

  return lines;
}

/* =========================================================
   UTILITÁRIOS GERAIS E IDIOMA AUTOMÁTICO POR LOCALIZAÇÃO
   ========================================================= */
function normalizeEmail(email) {
  return String(email || '').trim().toLowerCase();
}

function isTouchOrTabletDevice() {
  return (
    window.matchMedia('(pointer: coarse)').matches ||
    /Android|iPhone|iPad|iPod|Tablet/i.test(navigator.userAgent)
  );
}

function detectLangByTimezone() {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    const brazilZones = new Set([
      'America/Sao_Paulo',
      'America/Fortaleza',
      'America/Recife',
      'America/Belem',
      'America/Manaus',
      'America/Cuiaba',
      'America/Campo_Grande',
      'America/Bahia',
      'America/Maceio',
      'America/Araguaina',
      'America/Boa_Vista',
      'America/Porto_Velho',
      'America/Rio_Branco',
      'America/Santarem',
      'America/Noronha',
      'America/Eirunepe'
    ]);
    if (brazilZones.has(tz) || tz.startsWith('Brazil/')) return 'pt';
    if (tz === 'Europe/Rome' || tz === 'Europe/Vatican' || tz === 'Europe/San_Marino') return 'it';
  } catch {
    // Usa inglês como padrão se não conseguir ler o fuso
  }
  return 'en';
}

function getLang() {
  return sessionStorage.getItem(KEYS.LANG) || detectLangByTimezone();
}

function t(key) {
  const lang = getLang();
  return (TRANSLATIONS[lang] && TRANSLATIONS[lang][key]) || TRANSLATIONS.en[key] || key;
}

function setLang(lang, isManual = true) {
  if (!TRANSLATIONS[lang]) return;
  sessionStorage.setItem(KEYS.LANG, lang);
  if (isManual) {
    sessionStorage.setItem(KEYS.LANG_MANUAL, '1');
  }
  applyTranslations();
}

async function initAutoLanguage() {
  if (sessionStorage.getItem(KEYS.LANG_MANUAL) === '1') {
    applyTranslations();
    return;
  }

  if (!sessionStorage.getItem(KEYS.LANG)) {
    sessionStorage.setItem(KEYS.LANG, detectLangByTimezone());
  }
  applyTranslations();

  try {
    const res = await fetch(`${API_URL}?action=detect_lang`);
    if (!res.ok) return;
    const data = await res.json();
    if (sessionStorage.getItem(KEYS.LANG_MANUAL) === '1') return;
    if (data && data.lang && TRANSLATIONS[data.lang]) {
      setLang(data.lang, false);
    }
  } catch {
    // Mantém o idioma detectado pelo fuso horário
  }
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

function formatBytes(bytes) {
  const b = Number(bytes) || 0;
  if (b < 1024) return `${b} B`;
  if (b < 1024 * 1024) return `${(b / 1024).toFixed(1)} KB`;
  return `${(b / (1024 * 1024)).toFixed(2)} MB`;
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
   BOTÃO "CONHEÇA O BELO CRIADOR DESTE SITE" (LIBERADO SEM LOGIN)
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
  const totalPhotos = 7;

  function showPhoto(index) {
    const safeIdx = index % totalPhotos;
    const src = `${API_URL}?action=creator_photo&i=${safeIdx}`;
    const incoming = showingA ? imgB : imgA;
    const outgoing = showingA ? imgA : imgB;

    const activateIncoming = () => {
      fallback.classList.add('hidden');
      incoming.classList.add('active');
      outgoing.classList.remove('active');
    };

    incoming.onerror = () => {
      fallback.textContent = t('creatorPhotoMissing');
      fallback.classList.remove('hidden');
      incoming.classList.remove('active');
    };
    incoming.onload = activateIncoming;

    if (incoming.getAttribute('src') === src && incoming.complete && incoming.naturalWidth > 0) {
      activateIncoming();
    } else {
      incoming.src = src;
    }

    showingA = !showingA;
  }

  function openSlideshow() {
    modal.classList.remove('hidden');
    fallback.classList.add('hidden');
    currentIndex = 0;
    showingA = false;
    showPhoto(0);

    clearInterval(slideTimer);
    if (totalPhotos > 1) {
      slideTimer = setInterval(() => {
        currentIndex = (currentIndex + 1) % totalPhotos;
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
    const submitBtn = registerForm.querySelector('button[type="submit"]');

    if (!fullName || !rawEmail) return;

    if (submitBtn) submitBtn.disabled = true;
    try {
      const result = await apiRequest('register', {
        fullName,
        email: rawEmail,
        lang: getLang()
      });

      if (result.status === 'already_approved') {
        showMessage(t('alreadyApprovedMsg'), 'info');
      } else if (result.status === 'already_pending') {
        showMessage(t('alreadyPendingMsg'), 'info');
      } else {
        registerForm.reset();
        showMessage(t('sentToB64'), 'success');
      }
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
    const submitBtn = loginForm.querySelector('button[type="submit"]');

    if (!rawEmail) return;

    if (submitBtn) submitBtn.disabled = true;
    try {
      const result = await apiRequest('login', {
        fullName,
        email: rawEmail
      });

      if (result.status === 'ok' && result.user && result.token) {
        writeJSON(KEYS.CURRENT_USER, {
          ...result.user,
          token: result.token,
          creatorPhotosCount: result.creatorPhotosCount || 7
        });
        window.location.href = 'index.html';
        return;
      }

      if (result.status === 'pending') {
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
  injectRichEditorStyles();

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
  if (gateBackEditor && loggedUser && loggedUser.token) {
    gateBackEditor.classList.remove('hidden');
  }

  let pollTimer = null;
  let secretIconBlobUrl = null;
  let secretImageBlobUrl = null;

  function getAdminToken() {
    return sessionStorage.getItem(KEYS.ADMIN_SESSION) || '';
  }

  function clearSecretBlobs() {
    if (secretIconBlobUrl) {
      URL.revokeObjectURL(secretIconBlobUrl);
      secretIconBlobUrl = null;
    }
    if (secretImageBlobUrl) {
      URL.revokeObjectURL(secretImageBlobUrl);
      secretImageBlobUrl = null;
    }
    if (secretBtnIcon) {
      secretBtnIcon.removeAttribute('src');
      secretBtnIcon.classList.add('hidden');
    }
    if (secretBtnFallback) secretBtnFallback.classList.remove('hidden');
    if (secretFullscreenImg) {
      secretFullscreenImg.removeAttribute('src');
      secretFullscreenImg.classList.add('hidden');
    }
  }

  function stopPolling() {
    clearInterval(pollTimer);
    pollTimer = null;
  }

  function startPolling() {
    stopPolling();
    pollTimer = setInterval(() => {
      if (!document.hidden && getAdminToken()) {
        renderTables();
      }
    }, 15000);
  }

  function lockPanel() {
    stopPolling();
    clearSecretBlobs();
    sessionStorage.removeItem(KEYS.ADMIN_SESSION);
    panel.classList.add('hidden');
    gate.classList.remove('hidden');
    if (secretModal) secretModal.classList.add('hidden');
    if (passInput) passInput.value = '';
    if (creatorsBody) creatorsBody.innerHTML = '';
    if (pendingBody) pendingBody.innerHTML = '';
    if (approvedBody) approvedBody.innerHTML = '';
  }

  async function loadSecretIcon() {
    const token = getAdminToken();
    if (secretBtn) secretBtn.classList.remove('hidden');
    if (!secretBtnIcon || !token) return;

    try {
      if (!secretIconBlobUrl) {
        secretIconBlobUrl = await fetchPrivateImageBlobUrl('action=admin_asset&file=icon', token);
      }
      secretBtnIcon.onload = () => {
        secretBtnIcon.classList.remove('hidden');
        if (secretBtnFallback) secretBtnFallback.classList.add('hidden');
      };
      secretBtnIcon.onerror = () => {
        secretBtnIcon.classList.add('hidden');
        if (secretBtnFallback) secretBtnFallback.classList.remove('hidden');
      };
      secretBtnIcon.src = secretIconBlobUrl;
      secretBtnIcon.classList.remove('hidden');
      if (secretBtnFallback) secretBtnFallback.classList.add('hidden');
    } catch (err) {
      console.error('Erro ao carregar ícone secreto:', err);
      secretBtnIcon.classList.add('hidden');
      if (secretBtnFallback) secretBtnFallback.classList.remove('hidden');
    }
  }

  async function unlockPanel(token) {
    sessionStorage.setItem(KEYS.ADMIN_SESSION, token);
    gate.classList.add('hidden');
    panel.classList.remove('hidden');
    if (secretBtn) secretBtn.classList.remove('hidden');
    await Promise.all([renderTables(), loadSecretIcon()]);
    startPolling();
  }

  async function syncAdminState() {
    const token = getAdminToken();
    if (token) {
      gate.classList.add('hidden');
      panel.classList.remove('hidden');
      if (secretBtn) secretBtn.classList.remove('hidden');
      await renderTables();
      if (getAdminToken()) {
        loadSecretIcon();
        if (!pollTimer) startPolling();
      }
    } else {
      lockPanel();
    }
  }

  if (secretBtn && secretModal) {
    secretBtn.addEventListener('click', async () => {
      const token = getAdminToken();
      if (!token) return;
      secretModal.classList.remove('hidden');
      try {
        if (!secretImageBlobUrl) {
          secretImageBlobUrl = await fetchPrivateImageBlobUrl('action=admin_asset&file=image', token);
        }
        secretFullscreenImg.src = secretImageBlobUrl;
        secretFullscreenImg.classList.remove('hidden');
        secretFullscreenFallback.classList.add('hidden');
      } catch (err) {
        console.error('Erro ao carregar imagem secreta:', err);
        secretFullscreenImg.classList.add('hidden');
        secretFullscreenFallback.classList.remove('hidden');
      }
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

  function showToast(text, type = 'success') {
    toast.textContent = text;
    toast.className = `alert ${type}`;
    setTimeout(() => {
      toast.className = 'alert hidden';
    }, 6000);
  }

  gateForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const pass = passInput.value;
    const submitBtn = gateForm.querySelector('button[type="submit"]');
    if (submitBtn) submitBtn.disabled = true;

    try {
      const result = await apiRequest('admin_login', { password: pass });
      if (result.ok && result.token) {
        gateMsg.className = 'alert hidden';
        passInput.value = '';
        await unlockPanel(result.token);
      }
    } catch (err) {
      gateMsg.textContent = err.status === 401
        ? 'Senha incorreta. Acesso negado.'
        : 'Erro ao validar acesso no servidor.';
      gateMsg.className = 'alert error';
    } finally {
      if (submitBtn) submitBtn.disabled = false;
    }
  });

  logoutBtn.addEventListener('click', () => {
    lockPanel();
  });

  function openDecisionEmail(emailData) {
    if (!emailData || !emailData.email) return;
    const mailtoUrl =
      `mailto:${encodeURIComponent(emailData.email)}` +
      `?subject=${encodeURIComponent(emailData.subject)}` +
      `&body=${encodeURIComponent(emailData.message)}`;
    window.open(mailtoUrl, '_blank');
    showToast(
      `Decisão salva! E-mail preparado em ${emailData.langCode} para ${emailData.email}.`,
      'info'
    );
  }

  function renderLangBadge(lang) {
    const safeLang = FLAG_SVGS[lang] ? lang : 'en';
    return `<span class="user-lang-badge">${FLAG_SVGS[safeLang]}${safeLang.toUpperCase()}</span>`;
  }

  function renderUsageMeta(count, bytes, maxResumes, maxBytes) {
    const ratio = maxResumes > 0 ? count / maxResumes : 0;
    const sizeRatio = maxBytes > 0 ? bytes / maxBytes : 0;
    const levelClass = ratio >= 0.9 || sizeRatio >= 0.85
      ? 'danger'
      : ratio >= 0.65 || sizeRatio >= 0.6
        ? 'warning'
        : '';
    return `<div class="admin-usage-meta ${levelClass}">${count}/${maxResumes} currículos • ${formatBytes(bytes)}</div>`;
  }

  async function renderTables() {
    const token = getAdminToken();
    if (!token) return;

    let data;
    try {
      data = await apiRequest('admin_list', {}, token);
    } catch (err) {
      if (err.status === 401) {
        lockPanel();
      } else {
        console.error('Erro ao carregar painel:', err);
      }
      return;
    }

    const maxResumes = data.maxResumes || 20;
    const maxBytes = data.maxBytes || 500 * 1024;

    if (creatorsBody) {
      creatorsBody.innerHTML = '';
      (data.creators || []).forEach((admin) => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td><strong>${escapeHtml(admin.fullName)}</strong>${PULSING_HEART_HTML}</td>
          <td>
            ${escapeHtml(admin.email)}
            ${renderUsageMeta(admin.resumeCount || 0, admin.resumeBytes || 0, maxResumes, maxBytes)}
          </td>
          <td><span class="permanent-badge">Acesso Permanente</span></td>
        `;
        creatorsBody.appendChild(tr);
      });
    }

    const pending = data.pending || [];
    const approved = data.approved || [];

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
          try {
            const resp = await apiRequest('admin_approve', { email: user.email }, getAdminToken());
            await renderTables();
            openDecisionEmail(resp.emailData);
          } catch (err) {
            if (err.status === 401) lockPanel();
            else showToast('Erro ao aprovar usuário.', 'error');
          }
        });

        tr.querySelector('.btn-reject').addEventListener('click', async () => {
          try {
            const resp = await apiRequest('admin_reject', { email: user.email }, getAdminToken());
            await renderTables();
            openDecisionEmail(resp.emailData);
          } catch (err) {
            if (err.status === 401) lockPanel();
            else showToast('Erro ao recusar usuário.', 'error');
          }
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
          <td>
            ${escapeHtml(user.displayEmail || user.email)}
            ${renderUsageMeta(user.resumeCount || 0, user.resumeBytes || 0, maxResumes, maxBytes)}
          </td>
          <td>
            <button type="button" class="btn-reject">Remover acesso</button>
          </td>
        `;
        tr.querySelector('.btn-reject').addEventListener('click', async () => {
          try {
            await apiRequest('admin_remove', { email: user.email }, getAdminToken());
            await renderTables();
            showToast(`Acesso de ${user.fullName} removido.`, 'info');
          } catch (err) {
            if (err.status === 401) lockPanel();
            else showToast('Erro ao remover acesso.', 'error');
          }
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
  if (!currentUser || !currentUser.email || !currentUser.token) {
    localStorage.removeItem(KEYS.CURRENT_USER);
    window.location.href = 'login.html';
    return;
  }

  const headerAdminBtn = document.getElementById('header-admin-btn');
  if (headerAdminBtn && currentUser.isAdmin) {
    headerAdminBtn.classList.remove('hidden');
  }

  function forceRelogin() {
    localStorage.removeItem(KEYS.CURRENT_USER);
    window.location.href = 'login.html';
  }

  function getDefaultDisplayEmail() {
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
  let maxResumesAllowed = 20;
  let activeResumeId = null;
  let isStartupChoice = false;
  let lastGeneratedPdfBlobUrl = null;
  let saveTimer = null;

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
    try {
      const data = await apiRequest('get_resumes', {}, currentUser.token);
      userResumesCache = Array.isArray(data.items) ? data.items : [];
      if (data.maxResumes) maxResumesAllowed = data.maxResumes;
      return userResumesCache;
    } catch (err) {
      if (err.status === 401 || err.status === 403) {
        forceRelogin();
      }
      throw err;
    }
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

    try {
      await apiRequest('save_resumes', { items: updated }, currentUser.token);
      userResumesCache = updated;
      saveStatus.textContent = t('savedStatus');
      return updated;
    } catch (err) {
      if (err.status === 401 || err.status === 403) {
        forceRelogin();
        return null;
      }
      if (err.code === 'MAX_RESUMES' || err.code === 'MAX_SIZE') {
        alert(err.message || t('maxResumesReached'));
      }
      saveStatus.textContent = t('syncErrorStatus');
      return null;
    }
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
    if (getUserResumes().length >= maxResumesAllowed) {
      alert(t('maxResumesReached'));
      return null;
    }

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
    if (!renumbered) return null;

    const created = renumbered[renumbered.length - 1];
    isStartupChoice = false;
    loadResumeIntoEditor(created.id);
    return created;
  }

  async function createVersionFromResume(sourceId) {
    if (getUserResumes().length >= maxResumesAllowed) {
      alert(t('maxResumesReached'));
      return null;
    }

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
    if (!renumbered) return null;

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
    if (!updated) return;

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
      if (rawRange.collapsed && !editor.contains(rawRange.startContainer)) return false;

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
          // Vai para o final se o nó salvo não existir mais
        }
      }
      return placeCaretAtEnd();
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

          if (endOff < textNode.nodeValue.length) textNode.splitText(endOff);
          if (startOff > 0) textNode = textNode.splitText(startOff);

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
              if (startCmp === 0 && endCmp === 0) nodes.push(current);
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
        // Ignora se indisponível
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

      const formatted = startFmt && endFmt
        ? ` (${startFmt} – ${endFmt})`
        : ` (${startFmt || endFmt})`;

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
        if (!renumbered) return;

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
    try {
      await refreshUserResumesFromCloud();
      openChoiceModal(true);
    } catch {
      // Tratado em refreshUserResumesFromCloud
    }
  });

  logoutBtn.addEventListener('click', async () => {
    await persistCurrentResume();
    forceRelogin();
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && saveTimer) {
      persistCurrentResume();
    }
  });

  /* ---------- Gerar PDF (Quebra de Página Limpa) ---------- */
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
        if (currentGroup.length > 0) groups.push(currentGroup);

        const renderGroupHtml = (group, isLastGroup) => {
          const innerLines = group.map(renderPdfLineHtml).join('');
          const padBottom = isLastGroup ? '0' : '10px';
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

  saveStatus.textContent = t('loadingStatus');
  try {
    const existing = await refreshUserResumesFromCloud();
    saveStatus.textContent = t('savedStatus');

    if (existing.length === 0) {
      await createNewResume();
    } else {
      isStartupChoice = true;
      loadResumeIntoEditor(existing[existing.length - 1].id, true);
      openChoiceModal(false);
    }
  } catch (err) {
    console.error('Erro ao iniciar editor:', err);
    saveStatus.textContent = t('syncErrorStatus');
  }
}

/* =========================================================
   BOOT DO APLICATIVO
   ========================================================= */
document.addEventListener('DOMContentLoaded', async () => {
  localStorage.removeItem(KEYS.LANG);

  document.querySelectorAll('.lang-btn').forEach((btn) => {
    btn.addEventListener('click', () => setLang(btn.dataset.lang, true));
  });

  initAutoLanguage();
  initCreatorModal();

  const page = document.body.dataset.page;
  if (page === 'login') initLoginPage();
  if (page === 'builder') await initBuilderPage();
  if (page === 'admin') initAdminPage();
});