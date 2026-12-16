(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const dialog = byId('asset-contact-dialog');
  const request = byId('asset-request');
  const form = byId('asset-api-form');
  if (!dialog || !request || !form) return;

  const model = byId('asset-contact-model');
  const modelLabel = document.querySelector('label[for="asset-contact-model"]');
  const contact = byId('asset-api-contact');
  const consent = byId('asset-api-consent');
  const contactError = byId('asset-api-error');
  const consentText = byId('asset-api-consent-text');
  const status = byId('asset-api-status');
  const submit = byId('asset-api-submit');
  const receipt = byId('asset-api-receipt');
  const receiptNumber = byId('asset-api-number');
  const startNew = byId('asset-api-new');
  const endpoint = './asset-request/api/';

  let session = null;
  let pendingRead = null;
  let writing = false;
  let mustReopen = false;
  let pendingSubmission = null;

  const validText = (value, limit) => typeof value === 'string' && value.length <= limit && value.trim() !== '';
  const hasSession = data => validText(data?.request_key, 512) && validText(data?.csrf, 512);
  const isReady = data => data?.state === 'ready' && hasSession(data) && validText(data.consent_text, 3000);
  const isReceipt = data => data?.state === 'received' && validText(data.id, 100);
  const blocked = status => [401, 403, 429].includes(status);
  const announce = message => { status.textContent = message; };
  function setContactError(message) {
    contact.setCustomValidity(message);
    contact.setAttribute('aria-invalid', String(Boolean(message)));
    contactError.querySelector('span').textContent = message;
    contactError.hidden = !message;
  }

  function refresh() {
    const busy = Boolean(pendingRead) || writing;
    form.setAttribute('aria-busy', String(busy));
    submit.disabled = busy || mustReopen || session?.state !== 'ready' ||
      model.value.trim().length < 2 || !contact.value.trim() || !consent.checked;
    startNew.disabled = busy;
    const preserveDraft = Boolean(pendingSubmission);
    contact.readOnly = busy || preserveDraft;
    consent.disabled = busy || preserveDraft;
    model.readOnly = busy || preserveDraft || session?.state === 'received';
  }
  function setModelVisible(visible) {
    model.hidden = modelLabel.hidden = !visible;
  }
  function showReady(data) {
    pendingSubmission = null;
    session = data;
    form.hidden = false;
    receipt.hidden = true;
    setModelVisible(true);
    if (!model.value.trim()) model.value = byId('asset-query').value.trim();
    consentText.textContent = data.consent_text;
    consent.checked = false;
    setContactError('');
    announce('');
  }
  function showReceipt(data) {
    pendingSubmission = null;
    session = {...session, ...data};
    form.hidden = true;
    receipt.hidden = false;
    setModelVisible(false);
    model.value = contact.value = '';
    consent.checked = false;
    receiptNumber.textContent = data.id;
    if (dialog.open) receipt.focus();
    announce('Запрос сохранён. Номер заявки: ' + data.id + '.');
  }
  function showFallback() {
    dialog.dataset.lhOffline = 'true';
    announce('Приём через защищённую форму временно недоступен. Можно подготовить письмо или скопировать текст.');
  }
  function showBlocked(status) {
    mustReopen = true;
    delete dialog.dataset.lhOffline;
    announce(status === 429
      ? 'Защищённый приём временно ограничен. Попробуйте позже.'
      : 'Защищённая сессия недоступна. Закройте окно и откройте его заново.');
  }
  async function call(method, body, controller = new AbortController()) {
    const timer = setTimeout(() => controller.abort(), 12000);
    try {
      const options = {method, credentials: 'same-origin', cache: 'no-store',
                       redirect: 'error', signal: controller.signal};
      if (body) {
        options.body = new URLSearchParams(body);
        options.headers = {'X-CSRFToken': session.csrf};
      }
      const response = await fetch(endpoint, options);
      const contentType = response.headers.get('content-type') || '';
      const data = response.ok && /^application\/json(?:;|$)/i.test(contentType) ? await response.json() : null;
      return {status: response.status, data};
    } finally {
      clearTimeout(timer);
    }
  }
  async function open() {
    if (!dialog.open || writing || pendingRead) return;
    delete dialog.dataset.lhOffline;
    session = null;
    mustReopen = false;
    pendingSubmission = null;
    contact.value = '';
    setContactError('');
    setModelVisible(true);
    form.hidden = receipt.hidden = true;
    announce('Подключаем защищённую форму…');
    const controller = new AbortController();
    pendingRead = controller;
    refresh();
    try {
      const {status: code, data} = await call('GET', null, controller);
      if (controller !== pendingRead) return;
      if (blocked(code)) showBlocked(code);
      else if (isReceipt(data) && hasSession(data)) showReceipt(data);
      else if (isReady(data)) showReady(data);
      else showFallback();
    } catch {
      if (controller === pendingRead) showFallback();
    } finally {
      if (controller === pendingRead) {
        pendingRead = null;
        refresh();
      }
    }
  }
  request.addEventListener('click', () => queueMicrotask(open));
  dialog.addEventListener('close', () => {
    if (dialog.open || !pendingRead) return;
    const controller = pendingRead;
    pendingRead = null;
    controller.abort();
    refresh();
  });

  function validateContact(value) {
    if (value.includes('@')) {
      const probe = document.createElement('input');
      probe.type = 'email';
      probe.value = value;
      return probe.validity.valid;
    }
    return /^[+\d().\s-]+$/.test(value) && /^\d{7,15}$/.test(value.replace(/\D/g, ''));
  }
  contact.addEventListener('input', () => {
    setContactError('');
    refresh();
  });
  [consent, model].forEach(control => control.addEventListener('input', refresh));
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (submit.disabled) return;
    const value = contact.value.trim();
    if (!pendingSubmission) {
      const allowed = value.length <= contact.maxLength && validateContact(value);
      setContactError(allowed ? '' : 'Введите телефон или действительный адрес электронной почты.');
      if (!form.reportValidity()) return;
    }

    writing = true;
    refresh();
    announce('Отправляем заявку…');
    const email = value.includes('@') ? value : '';
    const body = pendingSubmission || {request_key: session.request_key, asset: model.value.trim(),
                                     phone: email ? '' : value, email, consent: 'on', website: ''};
    pendingSubmission = body;
    try {
      const {status: code, data} = await call('POST', body);
      if (isReceipt(data)) showReceipt(data);
      else if (blocked(code)) {
        pendingSubmission = null;
        showBlocked(code);
      } else if (code === 409) {
        pendingSubmission = null;
        mustReopen = true;
        announce('Заявка могла быть зарегистрирована. Откройте форму ещё раз для проверки номера.');
      } else if (code === 400) {
        pendingSubmission = null;
        announce('Проверьте имущество и контактные данные.');
      }
      else announce('Сервер не подтвердил приём. Повторите отправку с теми же данными.');
    } catch {
      announce('Связь прервалась. Повторите отправку с теми же данными или откройте форму заново для проверки номера.');
    } finally {
      writing = false;
      refresh();
    }
  });
  startNew.addEventListener('click', async () => {
    if (writing || session?.state !== 'received') return;
    writing = true;
    refresh();
    try {
      const key = session.request_key;
      const {data} = await call('POST', {action: 'new', request_key: key});
      if (!isReady(data) || data.request_key === key) throw new Error('Expected a new session');
      showReady(data);
    } catch {
      announce('Не удалось открыть новую заявку. Повторите попытку.');
    } finally {
      writing = false;
      refresh();
      if (session?.state === 'ready' && dialog.open) contact.focus();
    }
  });
  refresh();
})();
