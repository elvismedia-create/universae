(function () {
  const MATERIAL_KEY = 'universae_gm_material_t3_v1';
  const ERROR_KEY = 'universae_gm_cuaderno_errores_t3_v1';
  const HIDDEN_ERRORS_KEY = 'universae_gm_cuaderno_ocultos_t3_v1';
  const CAUSES = { concepto: 'Confundí conceptos', formula: 'Elegí mal la fórmula', unidades: 'Me equivoqué con las unidades', lectura: 'Leí deprisa', otro: 'Otro motivo' };
  const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const read = key => { try { const data = JSON.parse(localStorage.getItem(key) || '[]'); return Array.isArray(data) ? data : []; } catch { return []; } };
  const write = (key, data) => { localStorage.setItem(key, JSON.stringify(data)); };
  const topic = (bid, idx) => {
    const block = CONFIGURACION_CURSO.find(item => item.bloque === bid && item.trimestre === 'T3');
    return block?.asignaturas[idx] ? { block, subject: block.titulo_boton, name: block.asignaturas[idx].nombre, questions: block.asignaturas[idx].data || [] } : null;
  };
  const id = () => crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`;
  const today = () => new Date().toISOString().slice(0, 10);
  const nextDay = days => { const date = new Date(); date.setDate(date.getDate() + days); return date.toISOString().slice(0, 10); };
  const pageLink = (bid, idx, page) => `<button type="button" class="btn-outline" data-pdf="${escape(bid)}" data-idx="${idx}" data-page="${page}">📄 Página ${page}</button>`;
  function locateQuestion(question) {
    if (!question) return null;
    for (const block of CONFIGURACION_CURSO.filter(item => item.trimestre === 'T3')) {
      const matches = block.asignaturas.map((item, idx) => ({ idx, q: item.data?.find(q =>
        (question.id != null && String(q.id) === String(question.id)) || q.texto === question.texto) })).filter(item => item.q);
      const match = matches.find(item => item.idx > 0) || matches[0];
      if (match) return { bid: block.bloque, idx: match.idx, question: match.q };
    }
    return null;
  }

  function createMaterial(bid, idx, page, text, kind) {
    if (kind === 'ia') { window.TUTOR_APUNTES?.askFromFragment(bid, idx, Number(page), text); return true; }
    const question = kind === 'tarjeta' ? prompt('Escribe la pregunta que verás en la tarjeta:', `Explica este fragmento de la página ${page}`) :
      kind === 'duda' ? prompt('¿Qué duda quieres resolver sobre este fragmento?') :
      prompt('Escribe una pregunta para recordarlo:', '¿Qué significa este fragmento?');
    if (!question?.trim()) return false;
    const item = { id: id(), bid, idx, page: Number(page), text: String(text).slice(0, 1800), kind, question: question.trim().slice(0, 500),
      answer: kind === 'tarjeta' ? String(text).slice(0, 1800) : '', createdAt: Date.now(), dueDate: today(), attempts: 0 };
    const items = read(MATERIAL_KEY); items.unshift(item); write(MATERIAL_KEY, items);
    showToast?.('success', 'Guardado para repasar', `${topic(bid, idx).name} · página ${page}`);
    return true;
  }

  function capture(bid, idx, page, text) {
    if (!topic(bid, idx) || !Number.isInteger(Number(page)) || !String(text).trim()) return;
    const value = String(text).replace(/\s+/g, ' ').trim().slice(0, 1800);
    const shell = document.querySelector('.pdf-viewer-shell');
    if (!shell) return;
    shell.querySelector('.gm-capture')?.remove();
    const panel = document.createElement('div');
    panel.className = 'gm-capture';
    panel.innerHTML = '<button type="button" class="gm-create-questions">🧠 Crear preguntas del subrayado</button><button type="button" class="gm-capture-close" aria-label="Cerrar">×</button>';
    panel.querySelector('.gm-capture-close').onclick = () => panel.remove();
    panel.querySelector('.gm-create-questions').onclick = () => { panel.remove(); reviewHighlightQuestions(bid, idx, Number(page), value); };
    shell.append(panel);
  }

  async function reviewHighlightQuestions(bid, idx, page, fragment) {
    const info = topic(bid, idx);
    if (!info) return;
    const modal = document.createElement('section');
    modal.className = 'gm-question-review';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-label', 'Revisar preguntas del subrayado');
    modal.innerHTML = `<div class="gm-question-review-body"><div class="gm-head"><h2>Preguntas del subrayado</h2><button type="button" class="btn-outline gm-review-close" aria-label="Cerrar">×</button></div><p class="gm-review-origin">${escape(info.name)} · PDF, página ${page}</p><p class="gm-review-status" role="status">Generando preguntas…</p><div class="gm-review-list"></div><button type="button" class="btn-outline gm-review-more" hidden>Generar más preguntas</button><button type="button" class="btn-outline gm-review-skip">No crear ninguna</button></div>`;
    document.body.append(modal);
    modal.querySelector('.gm-review-close').onclick = () => modal.remove();
    modal.querySelector('.gm-review-skip').onclick = () => modal.remove();
    modal.addEventListener('click', event => { if (event.target === modal) modal.remove(); });
    const status = modal.querySelector('.gm-review-status');
    const list = modal.querySelector('.gm-review-list');
    const more = modal.querySelector('.gm-review-more');
    const normalizeText = value => String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('es').replace(/[^a-z0-9]+/g, ' ').trim();
    const shown = new Set();
    const appendQuestions = questions => {
      const saved = read('mastertest_ia_preguntas').filter(item => item.tema === info.name);
      const existing = new Set([...info.questions, ...saved].map(item => normalizeText(item.texto)));
      const fresh = questions.filter(question => {
        const key = normalizeText(question.texto);
        if (!key || existing.has(key) || shown.has(key)) return false;
        shown.add(key);
        return true;
      });
      const start = list.children.length;
      list.insertAdjacentHTML('beforeend', fresh.map((q, index) => {
        return `<article class="gm-review-card" data-question-index="${start + index}"><h3>${start + index + 1}. ${escape(q.texto)}</h3><p><strong>Correcta:</strong> ${escape(q.correctaTexto)}</p><div class="gm-review-fields" hidden><label>Pregunta<textarea data-field="texto" maxlength="350">${escape(q.texto)}</textarea></label><label>Respuesta correcta<input data-field="correcta" maxlength="240" value="${escape(q.correctaTexto)}"></label></div><div class="gm-review-wrong" hidden><p>Revisa las tres incorrectas propuestas por la IA:</p>${[0, 1, 2].map(i => `<label>Incorrecta ${i + 1}<input data-field="incorrecta${i}" maxlength="240"></label>`).join('')}</div><div class="gm-actions"><button type="button" class="gm-modify-question">Modificar pregunta y correcta</button><button type="button" class="gm-generate-wrong btn-orange">Aprobar y crear incorrectas</button><button type="button" class="gm-confirm-question btn-orange" hidden>Confirmar y añadir al test</button></div><small class="gm-review-card-status" role="status"></small></article>`;
      }).join(''));
      Array.from(list.children).slice(start).forEach((card, index) => {
        const q = fresh[index];
        const message = card.querySelector('.gm-review-card-status');
        const field = name => card.querySelector(`[data-field="${name}"]`).value.trim();
        card.querySelector('.gm-modify-question').onclick = () => {
          card.querySelector('.gm-review-fields').hidden = false;
          card.querySelector('[data-field="texto"]').focus();
        };
        card.querySelector('.gm-generate-wrong').onclick = async () => {
          const text = field('texto');
          const correct = field('correcta');
          if (text.length < 12 || correct.length < 2) { message.textContent = 'Revisa la pregunta y la respuesta correcta.'; return; }
          const button = card.querySelector('.gm-generate-wrong');
          button.disabled = true;
          message.textContent = 'La IA está creando tres respuestas incorrectas…';
          try {
            const response = await fetch('/api/preguntas-subrayado', {
              method: 'POST', headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ fase: 'incorrectas', bid, idx, pagina: page, fragmento: fragment,
                texto: text, correctaTexto: correct })
            });
            const result = await response.json();
            if (!response.ok || !result.success || result.incorrectas?.length !== 3) throw new Error(result.error || 'No se pudieron crear las incorrectas.');
            if (!card.isConnected) return;
            result.incorrectas.forEach((option, i) => { card.querySelector(`[data-field="incorrecta${i}"]`).value = option; });
            card.querySelector('.gm-review-fields').hidden = false;
            card.querySelector('.gm-review-wrong').hidden = false;
            card.querySelector('.gm-modify-question').hidden = true;
            button.hidden = true;
            card.querySelector('.gm-confirm-question').hidden = false;
            message.textContent = 'Revisa las cuatro respuestas antes de añadir la pregunta.';
          } catch (error) {
            button.disabled = false;
            message.textContent = error.message || 'No se pudieron crear las incorrectas.';
          }
        };
        card.querySelector('.gm-confirm-question').onclick = () => {
          const text = field('texto');
          const correct = field('correcta');
          const options = [correct, field('incorrecta0'), field('incorrecta1'), field('incorrecta2')];
          if (!text || options.some(option => !option) || new Set(options.map(option => option.toLocaleLowerCase('es'))).size !== 4) {
            message.textContent = 'Escribe la pregunta, una respuesta correcta y tres incorrectas distintas.'; return;
          }
          const result = window.agregarPreguntaSubrayado?.({ bid, idx, page, fragment, texto: text, opciones: options,
            correctaTexto: correct, explicacion: q.explicacion || '' });
          if (!result?.ok) { message.textContent = result?.error || 'No se pudo guardar la pregunta.'; return; }
          card.querySelectorAll('button, input, textarea').forEach(control => { control.disabled = true; });
          message.textContent = 'Añadida al test del tema y al repaso.';
          card.classList.add('gm-review-saved');
          modal.querySelector('.gm-review-skip').textContent = 'Terminar';
        };
      });
      return fresh.length;
    };
    const loadMore = async () => {
      more.disabled = true;
      status.textContent = 'Buscando más preguntas en este fragmento…';
      try {
        const saved = read('mastertest_ia_preguntas').filter(item => item.tema === info.name);
        const edited = Array.from(list.querySelectorAll('[data-field="texto"]')).map(field => field.value);
        const excluir = [...new Set([...info.questions, ...saved].map(item => item.texto).concat([...shown], edited).filter(Boolean))];
        const response = await fetch('/api/preguntas-subrayado', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ bid, idx, pagina: page, fragmento: fragment, excluir })
        });
        const data = await response.json();
        if (!response.ok || !data.success || !Array.isArray(data.preguntas)) throw new Error(data.error || 'No se pudieron generar preguntas.');
        if (!modal.isConnected) return;
        const count = appendQuestions(data.preguntas);
        status.textContent = count
          ? `Revisa ${count} pregunta${count === 1 ? '' : 's'} nueva${count === 1 ? '' : 's'} y sus respuestas correctas.`
          : 'No he encontrado más preguntas diferentes en este fragmento. Prueba a ampliar el subrayado.';
        more.hidden = false;
      } catch (error) {
        if (modal.isConnected) status.textContent = error.message || 'No se pudieron generar preguntas.';
      } finally {
        if (modal.isConnected) more.disabled = false;
      }
    };
    more.onclick = loadMore;
    await loadMore();
  }

  function materialWithLegacy(bid, idx) {
    const saved = read(MATERIAL_KEY).filter(item => item.bid === bid && item.idx === idx);
    let annotations = {};
    try { annotations = JSON.parse(localStorage.getItem(`universae_pdf_annotations:${bid}:${idx}`) || '{}'); } catch {}
    const legacy = Object.entries(annotations).flatMap(([page, marks]) => (Array.isArray(marks) ? marks : [])
      .filter(mark => mark.type === 'highlight')
      .map((mark, i) => ({ id: `old-${page}-${i}`, bid, idx, page: Number(page), kind: 'subrayado',
        text: mark.text || 'Subrayado anterior: abre la página para recuperar el texto del PDF.' })));
    return [...saved, ...legacy];
  }

  function openMaterials(bid, idx) {
    const info = topic(bid, idx); if (!info) return;
    const screen = document.getElementById('pantalla-material-gm');
    const items = materialWithLegacy(bid, idx);
    screen.innerHTML = `<div class="gm-head"><h2>📒 Anotaciones · ${escape(info.name)}</h2><button class="btn-outline" id="gm-back">⬅ Volver</button></div>
      <p>Busca tus fragmentos y repásalos explicándolos antes de mostrar la respuesta.</p>
      <input id="gm-material-search" type="search" placeholder="Buscar en anotaciones del tema" aria-label="Buscar anotaciones">
      <div class="gm-actions"><button class="btn-orange" id="gm-review-material">Repasar tarjetas</button></div><div id="gm-material-list"></div>`;
    screen.querySelector('#gm-back').onclick = () => { mostrarPantalla('pantalla-inicio'); filtrarBloque(bid); };
    screen.querySelector('#gm-review-material').onclick = () => reviewMaterials(bid, idx);
    const render = () => {
      const q = screen.querySelector('#gm-material-search').value.toLocaleLowerCase('es');
      const matches = items.filter(item => `${item.text} ${item.question || ''}`.toLocaleLowerCase('es').includes(q));
      screen.querySelector('#gm-material-list').innerHTML = matches.length ? matches.map(item => `<article class="gm-item"><div><strong>${{ tarjeta: '🎴 Tarjeta', duda: '❓ Duda', pregunta: '🧠 Pregunta', subrayado: '🖍️ Subrayado' }[item.kind] || 'Anotación'}</strong> · ${escape(info.name)}</div><p>${escape(item.question || item.text)}</p>${item.question ? `<blockquote>${escape(item.text)}</blockquote>` : ''}<div class="gm-actions">${pageLink(bid, idx, item.page)}${item.kind === 'subrayado' && !item.text.startsWith('Subrayado anterior:') ? `<button data-convert="${escape(item.id)}" data-kind="tarjeta">Crear tarjeta</button><button data-convert="${escape(item.id)}" data-kind="duda">Escribir duda</button><button data-convert="${escape(item.id)}" data-kind="ia">Pedir pregunta</button>` : item.kind !== 'subrayado' ? `<button data-ask="${escape(item.id)}" class="btn-outline">Pedir pregunta al tutor</button><button data-delete="${escape(item.id)}" class="btn-outline">Eliminar material</button>` : ''}</div></article>`).join('') : '<p>No hay anotaciones que coincidan.</p>';
      screen.querySelectorAll('[data-pdf]').forEach(button => button.onclick = () => abrirPdfTema(button.dataset.pdf, Number(button.dataset.idx), Number(button.dataset.page)));
      screen.querySelectorAll('[data-ask]').forEach(button => button.onclick = () => {
        const item = items.find(entry => entry.id === button.dataset.ask);
        if (item) window.TUTOR_APUNTES?.askFromFragment(bid, idx, item.page, item.text);
      });
      screen.querySelectorAll('[data-convert]').forEach(button => button.onclick = () => {
        const item = items.find(entry => entry.id === button.dataset.convert);
        if (item && createMaterial(bid, idx, item.page, item.text, button.dataset.kind) && button.dataset.kind !== 'ia') openMaterials(bid, idx);
      });
      screen.querySelectorAll('[data-delete]').forEach(button => button.onclick = () => {
        write(MATERIAL_KEY, read(MATERIAL_KEY).filter(entry => entry.id !== button.dataset.delete));
        openMaterials(bid, idx);
      });
    };
    screen.querySelector('#gm-material-search').oninput = render; render(); mostrarPantalla('pantalla-material-gm');
  }

  function reviewMaterials(bid, idx) {
    const cards = read(MATERIAL_KEY).filter(item => item.bid === bid && item.idx === idx && item.kind !== 'duda')
      .sort((a, b) => String(a.dueDate || '').localeCompare(String(b.dueDate || '')));
    if (!cards.length) { showToast?.('info', 'Sin tarjetas', 'Crea una tarjeta o pregunta desde un fragmento subrayado.'); return; }
    let position = 0;
    const screen = document.getElementById('pantalla-material-gm');
    const render = () => {
      if (position >= cards.length) { openMaterials(bid, idx); return; }
      const card = cards[position];
      screen.innerHTML = `<div class="gm-head"><h2>Recordar y explicar</h2><button id="gm-end" class="btn-outline">Salir</button></div><p>${position + 1} de ${cards.length}</p><article class="gm-item"><h3>${escape(card.question)}</h3><textarea id="gm-explanation" placeholder="Explica con tus palabras antes de ver el fragmento" aria-label="Tu explicación"></textarea><div id="gm-reveal" hidden><strong>Fragmento del PDF</strong><blockquote>${escape(card.text)}</blockquote>${pageLink(bid, idx, card.page)}<p>Valora tu explicación:</p><div class="gm-actions"><button data-grade="duda">Tenía dudas</button><button data-grade="sabia">Lo expliqué bien</button></div></div><button id="gm-show" class="btn-orange">Ver fragmento</button></article>`;
      screen.querySelector('#gm-end').onclick = () => openMaterials(bid, idx);
      screen.querySelector('#gm-show').onclick = () => { screen.querySelector('#gm-reveal').hidden = false; screen.querySelector('#gm-show').hidden = true; };
      screen.querySelector('[data-pdf]').onclick = () => abrirPdfTema(bid, idx, card.page);
      screen.querySelectorAll('[data-grade]').forEach(button => button.onclick = () => {
        const grade = button.dataset.grade;
        const saved = read(MATERIAL_KEY); const entry = saved.find(item => item.id === card.id);
        if (entry) { entry.attempts = (entry.attempts || 0) + 1; entry.dueDate = nextDay(grade === 'sabia' ? Math.min(14, 2 ** Math.min(entry.attempts, 4)) : 1); write(MATERIAL_KEY, saved); }
        position++; render();
      });
    }; render(); mostrarPantalla('pantalla-material-gm');
  }

  function storeGeneratedQuestion(bid, idx, page, fragment, question) {
    if (!topic(bid, idx) || !question?.trim()) return;
    const items = read(MATERIAL_KEY);
    if (items.some(item => item.bid === bid && item.idx === idx && item.page === page && item.question === question.trim())) return;
    items.unshift({ id: id(), bid, idx, page, text: String(fragment).slice(0, 1800), kind: 'pregunta', question: question.trim().slice(0, 500), answer: '', createdAt: Date.now(), dueDate: today(), attempts: 0 });
    write(MATERIAL_KEY, items);
  }

  function errorItems() {
    const hidden = new Set(read(HIDDEN_ERRORS_KEY).map(String));
    const saved = read(ERROR_KEY).filter(item => !hidden.has(String(item.questionId)));
    const known = new Set(saved.map(item => String(item.questionId)));
    let fails = []; try { fails = JSON.parse(localStorage.getItem('mastertest_fails') || '[]'); } catch {}
    for (const questionId of Array.isArray(fails) ? fails : []) {
      if (hidden.has(String(questionId)) || known.has(String(questionId))) continue;
      for (const block of CONFIGURACION_CURSO.filter(item => item.trimestre === 'T3')) {
        const idx = block.asignaturas.findIndex(item => item.data?.some(q => String(q.id) === String(questionId)));
        if (idx < 0) continue;
        const q = block.asignaturas[idx].data.find(item => String(item.id) === String(questionId));
        saved.push({ questionId: q.id, bid: block.bloque, idx, question: q.texto, correct: q.correctaTexto, answer: '', cause: '', count: 1, updatedAt: 0 });
        known.add(String(questionId)); break;
      }
    }
    let academy = {};
    try { academy = JSON.parse(localStorage.getItem('academia_banco_fallos') || '{}'); } catch {}
    // El banco incluye preguntas omitidas; solo el historial demuestra que se contestaron mal.
    const answeredWrong = new Set();
    for (const session of read('academia_historial')) {
      if (!Array.isArray(session?.preguntas)) continue;
      session.preguntas.forEach((question, index) => {
        const answerIndex = session.respuestas?.[index];
        if (!Number.isInteger(answerIndex) || answerIndex < 0 || answerIndex >= (question.opciones?.length || 0)) return;
        const answer = question.opciones[answerIndex];
        if (answer === question.correctaTexto || question.correctasAlternativas?.includes(answer)) return;
        const found = locateQuestion(question);
        if (found) answeredWrong.add(String(found.question.id));
      });
    }
    for (const record of Object.values(academy && typeof academy === 'object' ? academy : {})) {
      const found = locateQuestion(record?.pregunta);
      if (!found || hidden.has(String(found.question.id)) || known.has(String(found.question.id)) || !answeredWrong.has(String(found.question.id))) continue;
      saved.push({ questionId: found.question.id, bid: found.bid, idx: found.idx, question: found.question.texto,
        correct: found.question.correctaTexto, answer: '', cause: '', count: record.fallos || 1, updatedAt: 0 });
      known.add(String(found.question.id));
    }
    return saved;
  }

  function recordError(question, answer, bid, idx) {
    if (!topic(bid, idx) || !question?.id) return;
    write(HIDDEN_ERRORS_KEY, read(HIDDEN_ERRORS_KEY).filter(value => String(value) !== String(question.id)));
    const saved = read(ERROR_KEY);
    let entry = saved.find(item => String(item.questionId) === String(question.id) && item.bid === bid && item.idx === idx);
    if (!entry) { entry = { questionId: question.id, bid, idx, cause: '', count: 0 }; saved.unshift(entry); }
    Object.assign(entry, { question: question.texto, correct: question.correctaTexto, answer: answer || '', explanation: question.explicacion || '', count: entry.count + 1, updatedAt: Date.now() });
    write(ERROR_KEY, saved);
  }

  function deleteError(questionId, bid, idx) {
    if (!topic(bid, idx)) return false;
    const entry = errorItems().find(item => String(item.questionId) === String(questionId) && item.bid === bid && item.idx === idx);
    if (!entry) return false;
    write(HIDDEN_ERRORS_KEY, [...new Set([...read(HIDDEN_ERRORS_KEY), String(questionId)])]);
    write(ERROR_KEY, read(ERROR_KEY).filter(item => !(String(item.questionId) === String(questionId) && item.bid === bid && item.idx === idx)));
    let fails = [];
    try { fails = JSON.parse(localStorage.getItem('mastertest_fails') || '[]'); } catch {}
    if (Array.isArray(fails)) write('mastertest_fails', fails.filter(id => String(id) !== String(questionId)));
    let academy = {};
    try { academy = JSON.parse(localStorage.getItem('academia_banco_fallos') || '{}'); } catch {}
    if (academy && typeof academy === 'object' && !Array.isArray(academy)) {
      for (const [key, record] of Object.entries(academy)) {
        const question = record?.pregunta;
        const match = locateQuestion(question);
        if (String(question?.id) === String(questionId) ||
            (match?.bid === bid && match.idx === idx && question?.texto === entry.question)) delete academy[key];
      }
      localStorage.setItem('academia_banco_fallos', JSON.stringify(academy));
    }
    return true;
  }

  function clearAllErrors() {
    const ids = errorItems().map(item => String(item.questionId));
    write(HIDDEN_ERRORS_KEY, [...new Set([...read(HIDDEN_ERRORS_KEY), ...ids])]);
    write(ERROR_KEY, []);
    return ids.length;
  }

  function setCause(questionId, bid, idx, cause) {
    if (!Object.hasOwn(CAUSES, cause)) return;
    const saved = read(ERROR_KEY);
    let entry = saved.find(item => String(item.questionId) === String(questionId) && item.bid === bid && item.idx === idx);
    if (!entry) {
      const info = topic(bid, idx); const q = info?.questions.find(item => String(item.id) === String(questionId));
      if (!q) return;
      entry = { questionId: q.id, bid, idx, question: q.texto, correct: q.correctaTexto, answer: '', count: 1 }; saved.unshift(entry);
    }
    entry.cause = cause; entry.updatedAt = Date.now(); write(ERROR_KEY, saved);
    document.querySelectorAll(`[data-error-cause="${questionId}"]`).forEach(el => { el.textContent = `Motivo confirmado: ${CAUSES[cause]}`; });
  }

  function causePicker(questionId, bid, idx) {
    if (!topic(bid, idx)) return '';
    const selected = read(ERROR_KEY).find(item => String(item.questionId) === String(questionId) && item.bid === bid && item.idx === idx)?.cause;
    return `<div class="gm-cause" data-cause-picker="${escape(questionId)}"><strong>¿Por qué fallaste?</strong><div class="gm-actions">${Object.entries(CAUSES).map(([value, label]) => `<button type="button" class="${selected === value ? 'selected' : ''}" aria-pressed="${selected === value}" data-cause="${value}" data-id="${escape(questionId)}" data-bid="${escape(bid)}" data-idx="${idx}">${escape(label)}</button>`).join('')}</div><small data-error-cause="${escape(questionId)}">${selected ? `Motivo confirmado: ${CAUSES[selected]}` : 'Puedes confirmarlo ahora o desde el cuaderno.'}</small></div>`;
  }

  function bindCauses(root) {
    root.querySelectorAll('[data-cause]').forEach(button => button.onclick = () => {
      setCause(button.dataset.id, button.dataset.bid, Number(button.dataset.idx), button.dataset.cause);
      root.querySelectorAll(`[data-id="${button.dataset.id}"]`).forEach(item => {
        item.classList.toggle('selected', item === button);
        item.setAttribute('aria-pressed', String(item === button));
      });
    });
  }

  function relatedQuestions(bid, idx, cause, questionId) {
    const info = topic(bid, idx); if (!info) return [];
    const target = info.questions.find(q => String(q.id) === String(questionId));
    const terms = [...(target?.conceptos_clave || []), target?.texto || ''].flatMap(value => String(value).toLocaleLowerCase('es').split(/\W+/))
      .filter(word => word.length > 5 && !/^(cuando|porque|cu[aá]l|siguiente|sistema|opci[oó]n|correcta|indica|respecto)$/.test(word));
    const special = cause === 'formula' ? /f[oó]rmula|calcula|intensidad|potencia|tensi[oó]n|resistencia|rendimiento|cos ?φ/i : cause === 'unidades' ? /\b(kW|kVA|W|V|A|mA|ohm|Ω|Hz|mm²|metros?)\b/i : null;
    return info.questions.map(q => ({ q, score: (String(q.id) === String(questionId) ? 100 : 0) +
      terms.filter(word => `${q.texto} ${q.explicacion || ''}`.toLocaleLowerCase('es').includes(word)).length * 3 +
      (special?.test(`${q.texto} ${q.explicacion || ''}`) ? 2 : 0) }))
      .filter(item => item.score > 0).sort((a, b) => b.score - a.score).slice(0, 10).map(item => item.q);
  }

  function openErrors() {
    const screen = document.getElementById('pantalla-cuaderno-gm');
    const items = errorItems().filter(item => topic(item.bid, item.idx)).sort((a, b) => b.updatedAt - a.updatedAt);
    screen.innerHTML = `<div class="gm-head"><h2>🧭 Cuaderno de errores · T3</h2><button class="btn-outline" id="gm-error-back">⬅ Volver</button></div><p>Confirma el motivo de cada fallo y practica otras preguntas del mismo tema.</p><div class="gm-error-toolbar"><input id="gm-error-search" type="search" placeholder="Buscar fallo, tema o motivo" aria-label="Buscar errores"><button type="button" class="gm-clear-errors" id="gm-clear-errors" ${items.length ? '' : 'disabled'}>🗑️ Borrar todo</button></div><div id="gm-error-list"></div>`;
    screen.querySelector('#gm-error-back').onclick = volverAlMenu;
    screen.querySelector('#gm-clear-errors').onclick = () => {
      if (!items.length || !confirm('¿Borrar todos los errores del cuaderno? Las estadísticas y las demás listas de fallos se conservarán.')) return;
      clearAllErrors();
      items.length = 0;
      screen.querySelector('#gm-clear-errors').disabled = true;
      render();
    };
    const render = () => {
      const query = screen.querySelector('#gm-error-search').value.toLocaleLowerCase('es');
      const matches = items.filter(item => `${item.question} ${topic(item.bid, item.idx)?.name} ${CAUSES[item.cause] || ''}`.toLocaleLowerCase('es').includes(query));
      screen.querySelector('#gm-error-list').innerHTML = matches.length ? matches.map(item => `<article class="gm-item gm-error-item"><div class="gm-error-meta"><span>${escape(topic(item.bid, item.idx).name)}</span><span class="gm-error-count">${item.count || 1} ${item.count === 1 ? 'fallo' : 'fallos'}</span></div><h3>${escape(item.question)}</h3><div class="gm-answer-grid">${item.answer ? `<div class="gm-answer gm-answer-wrong"><span class="gm-answer-label">Tu respuesta</span><p>${escape(item.answer)}</p></div>` : ''}<div class="gm-answer gm-answer-correct"><span class="gm-answer-label">Respuesta correcta</span><p>${escape(item.correct)}</p></div></div>${item.explanation ? `<div class="gm-explanation"><span class="gm-answer-label">Por qué</span><p>${escape(item.explanation)}</p></div>` : ''}${causePicker(item.questionId, item.bid, item.idx)}<div class="gm-actions gm-error-actions"><button class="btn-orange" data-practice="${escape(item.questionId)}" data-bid="${escape(item.bid)}" data-idx="${item.idx}">Practicar este motivo</button>${PDF_T3_URLS[item.bid]?.[item.idx] ? `<button class="btn-outline" data-tutor="${escape(item.questionId)}" data-bid="${escape(item.bid)}" data-idx="${item.idx}">Consultar apuntes</button>` : ''}<button class="btn-outline gm-delete-error" data-delete-error="${escape(item.questionId)}" data-bid="${escape(item.bid)}" data-idx="${item.idx}" aria-label="Borrar este error del cuaderno">🗑️ Borrar</button></div></article>`).join('') : '<p>Aún no hay errores de T3 que coincidan.</p>';
      bindCauses(screen);
      screen.querySelectorAll('[data-practice]').forEach(button => button.onclick = () => {
        const entry = errorItems().find(item => String(item.questionId) === button.dataset.practice && item.bid === button.dataset.bid && item.idx === Number(button.dataset.idx));
        if (entry) jugar('practica_error', entry.idx, entry.bid, { cause: entry.cause || 'concepto', questionId: entry.questionId });
      });
      screen.querySelectorAll('[data-tutor]').forEach(button => button.onclick = () => {
        const info = topic(button.dataset.bid, Number(button.dataset.idx));
        const q = info?.questions.find(item => String(item.id) === button.dataset.tutor);
        if (q) window.TUTOR_APUNTES?.openExercise(q, '');
      });
      screen.querySelectorAll('[data-delete-error]').forEach(button => button.onclick = () => {
        if (!confirm('¿Borrar este error del cuaderno y de la lista de fallos? Tu progreso general se conservará.')) return;
        if (!deleteError(button.dataset.deleteError, button.dataset.bid, Number(button.dataset.idx))) return;
        const position = items.findIndex(item => String(item.questionId) === button.dataset.deleteError && item.bid === button.dataset.bid && item.idx === Number(button.dataset.idx));
        if (position >= 0) items.splice(position, 1);
        screen.querySelector('#gm-clear-errors').disabled = !items.length;
        render();
      });
    };
    screen.querySelector('#gm-error-search').oninput = render; render(); mostrarPantalla('pantalla-cuaderno-gm');
  }

  window.GM_ESTUDIO_PERSONAL = { capture, reviewHighlightQuestions, openMaterials, reviewMaterials, storeGeneratedQuestion, recordError, deleteError, clearAllErrors, locateQuestion, setCause, causePicker, bindCauses, openErrors, relatedQuestions, errorItems };
  window.abrirMaterialGM = openMaterials;
  window.abrirCuadernoErroresGM = openErrors;
})();
