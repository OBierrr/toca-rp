'use strict';
(() => {
  const $ = id => document.getElementById(id);
  const chatIcon = (path) => `<svg viewBox="0 0 24 24" aria-hidden="true">${path}</svg>`;
  const backIcon = chatIcon('<path d="m14 5-7 7 7 7"/>');
  const sendIcon = chatIcon('<path d="m3 3 19 9-19 9 4-9zM7 12h15"/>');
  const minusIcon = chatIcon('<path d="M5 12h14"/>');
  $('chat-launcher-icon').innerHTML = icon('comment');
  $('chat-panel-close').innerHTML = icon('close');
  $('chat-search-icon').innerHTML = icon('search');
  $('chat-back').innerHTML = backIcon;
  $('chat-options-toggle').innerHTML = icon('dots');
  $('chat-minimize').innerHTML = minusIcon;
  $('chat-window-close').innerHTML = icon('close');
  $('chat-shield-icon').innerHTML = icon('shield');
  $('chat-send').innerHTML = sendIcon;

  const seedMessage = (from, text, minute) => ({from, text, at: `2026-10-10T13:${minute}:00-03:00`});
  const chatSeed = {
    luna: {unread: 2, messages: [seedMessage('luna', 'Oi, Gabriel! Que bom te ver aqui na toca 🐾', '10'), seedMessage('me', 'Oi, Luna! Adorei sua arte. Ficou muito bonita!', '12'), seedMessage('luna', 'Obrigada! Estou experimentando umas cores novas para a minha fursona 🎨', '14'), seedMessage('luna', 'Você também gosta de desenhar?', '15')]},
    nico: {unread: 1, messages: [seedMessage('nico', 'Ei! Vi que você é de Rio Preto também. Seja bem-vindo!', '01'), seedMessage('me', 'Valeu! Quero conhecer a galera da região 😄', '03'), seedMessage('nico', 'Bora no encontro no parque? Vai ter uma galera levando sketchbook!', '05')]},
    ravi: {unread: 0, messages: [seedMessage('ravi', 'Oi! Sua fursona é um dragão azul, né? Muito legal 💙', '00'), seedMessage('me', 'Isso mesmo! Ainda estou pensando em alguns detalhes dele.', '01'), seedMessage('ravi', 'Quando tiver um desenho, compartilha com a gente! 🐉', '02')]},
    theo: {unread: 0, messages: [seedMessage('me', 'Você tem alguma indicação de jogo de tabuleiro para começar?', '00'), seedMessage('theo', 'Tenho sim! No próximo encontro podemos jogar um cooperativo 😊', '01')]},
    maya: {unread: 0, messages: [seedMessage('maya', 'Olá! Feliz de ver a comunidade da região crescendo 💚', '00')]}
  };
  state.chats ??= structuredClone(chatSeed);
  state.chatDrafts ??= {};
  let active = null;
  const pending = new Map();
  const online = new Set(['luna', 'nico', 'ravi']);
  const panel = $('chat-panel'), chatWindow = $('chat-window'), input = $('chat-message-input');
  let focusOrigin = null;
  const visiblePeople = () => people.filter(p => !state.blocked.includes(p.id));
  const conversation = id => state.chats[id] ??= {unread:0, messages:[]};
  const time = at => new Date(at).toLocaleTimeString('pt-BR', {hour:'2-digit', minute:'2-digit'});
  const dateLabel = at => {
    const d = new Date(at), now = new Date();
    return d.toDateString() === now.toDateString() ? 'Hoje' : d.toLocaleDateString('pt-BR', {day:'numeric', month:'long'});
  };
  const sortContacts = (a,b) => new Date(conversation(b.id).messages.at(-1)?.at || 0) - new Date(conversation(a.id).messages.at(-1)?.at || 0);
  function refreshContacts() {
    const term = $('chat-search').value.trim().toLocaleLowerCase('pt-BR');
    const list = visiblePeople().filter(p => (p.name+' '+p.city).toLocaleLowerCase('pt-BR').includes(term)).sort(sortContacts);
    $('chat-contact-list').innerHTML = list.map(p => {
      const c = conversation(p.id), last = c.messages.at(-1);
      return `<button class="chat-contact ${c.unread?'has-unread':''}" data-chat-contact="${p.id}" aria-label="Conversar com ${esc(p.name)}${c.unread?', '+c.unread+' mensagens não lidas':''}"><span class="chat-contact-avatar">${avatar(p.id)}${online.has(p.id)?'<span class="chat-online-dot" aria-hidden="true"></span>':''}</span><span class="chat-contact-copy"><span class="chat-contact-top"><strong class="chat-contact-name">${esc(p.name)}</strong><span class="chat-contact-time">${last?time(last.at):''}</span></span><span class="chat-contact-bottom"><span class="chat-contact-preview">${last?(last.from==='me'?'Você: ':'')+esc(last.text):'Dê um oi e comece uma amizade'}</span>${c.unread?`<span class="chat-contact-count">${c.unread}</span>`:''}</span></span></button>`;
    }).join('') || '<div class="chat-empty">Nenhum contato encontrado.<br>Tente outro nome ou cidade.</div>';
    const unread = visiblePeople().reduce((sum,p) => sum + conversation(p.id).unread, 0);
    $('chat-unread').hidden = !unread;
    $('chat-unread').textContent = unread > 99 ? '99+' : unread;
    $('chat-launcher').setAttribute('aria-label', `Abrir conversas${unread?', '+unread+' mensagens não lidas':''}`);
    if (active && state.blocked.includes(active)) closeConversation(false);
  }
  function togglePanel(force) {
    const open = force ?? panel.hidden;
    panel.hidden = !open;
    $('chat-launcher').setAttribute('aria-expanded', String(open));
    if(open) {refreshContacts(); $('chat-search').focus();}
  }
  function renderMessages() {
    if (!active) return;
    const p = person(active), messages = conversation(active).messages;
    let day = '';
    $('chat-messages').innerHTML = messages.map(m => {
      const label = dateLabel(m.at), separator = label !== day ? `<div class="chat-date-separator"><span>${esc(label)}</span></div>` : '';
      day = label;
      return separator + `<div class="chat-message ${m.from==='me'?'sent':'received'}">${m.from==='me'?'':avatar(active)}<div class="chat-bubble"><p>${esc(m.text)}</p><div class="chat-message-meta"><span class="sr-only">${m.from==='me'?'Você':esc(p.name)}, </span><time datetime="${esc(m.at)}">${time(m.at)}</time>${m.from==='me'?`<span title="Salva nesta prévia">${icon('check')}</span>`:''}</div></div></div>`;
    }).join('') || `<div class="chat-thread-empty">${avatar(active)}<h3>Dê um oi para ${esc(p.name)}!</h3><p>Uma boa amizade pode começar com uma conversa simples.</p></div>`;
    $('chat-messages').scrollTop = $('chat-messages').scrollHeight;
    refreshTyping();
  }
  function refreshTyping() {
    const typing = active && pending.has(active);
    $('chat-typing').hidden = !typing;
    $('chat-typing').innerHTML = typing ? `${esc(person(active).name)} está digitando <span aria-hidden="true"><i></i><i></i><i></i></span>` : '';
  }
  function refreshInput() {
    $('chat-send').disabled = !input.value.trim();
    input.style.height = 'auto';
    input.style.height = Math.min(input.scrollHeight,118)+'px';
  }
  function openConversation(id, origin) {
    if (!person(id) || id==='gabriel' || state.blocked.includes(id)) return;
    if(active) state.chatDrafts[active] = input.value;
    focusOrigin = origin || $('chat-launcher');
    active = id;
    conversation(id).unread = 0;
    save();
    togglePanel(false);
    const p = person(id);
    $('chat-person-avatar').innerHTML = avatar(id);
    $('chat-person-name').textContent = p.name;
    $('chat-person-status').textContent = online.has(id) ? 'Online · status de exemplo' : 'Offline · status de exemplo';
    $('chat-person-status').classList.toggle('online',online.has(id));
    $('chat-options').hidden = true;
    $('chat-options-toggle').setAttribute('aria-expanded','false');
    input.value = state.chatDrafts[id] || '';
    renderMessages();
    if (!chatWindow.open) chatWindow.showModal();
    refreshInput();
    input.focus();
    refreshContacts();
  }
  function closeConversation(showContacts) {
    if (active) {state.chatDrafts[active] = input.value; save();}
    active = null;
    chatWindow.close();
    togglePanel(showContacts);
    if(showContacts) {
      if (focusOrigin?.isConnected) focusOrigin.focus();
    } else $('chat-launcher').focus();
  }
  const replies = {
    luna: ['Que legal! Adoro conhecer gente criativa por aqui 🎨', 'Podemos trocar ideias no próximo encontro. Vai ser divertido! 🐾', 'Obrigada pela conversa! Depois compartilho mais artes no mural 💚'],
    nico: ['Boa! Vou levar meu sketchbook e uns jogos pequenos 🌳', 'Vai ser legal encontrar a galera da toca. A gente combina tudo na agenda!', 'Fechado! Espero te ver no próximo encontro 🐾'],
    ravi: ['Adorei! Podemos trocar umas ideias de cores e personagens 🎨', 'Bora compartilhar nossas ideias no mural também!', 'Muito bom conversar com a galera da região 💙'],
    theo: ['Bora! Um jogo cooperativo é ótimo para conhecer o pessoal 🎲', 'Vou levar algumas opções para a próxima tarde de jogos!', 'Combinado! Vai ser bem divertido 😊'],
    maya: ['Sim! É muito bom encontrar amigos aqui pertinho 💚', 'Depois vou postar o progresso do meu fursuit no mural!', 'Adorei conversar! Até a próxima 🐾']
  };
  function sendMessage() {
    const text = input.value.trim();
    if(!active || !text || state.blocked.includes(active)) return;
    const id = active, c = conversation(id);
    c.messages.push({from:'me',text:text.slice(0,1500),at:new Date().toISOString()});
    input.value = ''; state.chatDrafts[id] = '';
    save(); refreshInput(); renderMessages(); refreshContacts(); input.focus();
    if(pending.has(id)) return;
    const replyIndex = c.messages.filter(m=>m.simulated).length % replies[id].length;
    pending.set(id,setTimeout(() => {
      pending.delete(id);
      if(state.blocked.includes(id)) {refreshTyping(); return;}
      c.messages.push({from:id,text:replies[id][replyIndex],at:new Date().toISOString(),simulated:true});
      if(active!==id || !chatWindow.open) c.unread++;
      save(); refreshContacts();
      if(active===id && chatWindow.open) renderMessages();
    },1400));
    refreshTyping();
  }
  $('chat-launcher').onclick = () => togglePanel();
  $('chat-panel-close').onclick = () => {togglePanel(false); $('chat-launcher').focus();};
  $('chat-search').addEventListener('input',refreshContacts);
  $('chat-contact-list').addEventListener('click',e => {const b=e.target.closest('[data-chat-contact]'); if(b) openConversation(b.dataset.chatContact,b);});
  document.addEventListener('click',e => {
    const b=e.target.closest('[data-chat-open]');
    if(b) {if(dialog.open) dialog.close(); openConversation(b.dataset.chatOpen,b); return;}
    if(!panel.hidden && !panel.contains(e.target) && !$('chat-launcher').contains(e.target)) togglePanel(false);
  });
  document.addEventListener('keydown',e => {if(e.key==='Escape'&&!panel.hidden&&!chatWindow.open){togglePanel(false);$('chat-launcher').focus();}});
  $('chat-window-close').onclick = () => closeConversation(false);
  $('chat-back').onclick = $('chat-minimize').onclick = () => closeConversation(true);
  chatWindow.addEventListener('cancel',e => {e.preventDefault(); closeConversation(false);});
  chatWindow.addEventListener('click',e => {if(e.target===chatWindow){const r=chatWindow.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeConversation(false);}});
  $('chat-compose').addEventListener('submit',e => {e.preventDefault();sendMessage();});
  input.addEventListener('input',() => {if(active){state.chatDrafts[active]=input.value;save();}refreshInput();});
  input.addEventListener('keydown',e => {if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();sendMessage();}});
  $('chat-options-toggle').onclick = () => {const open=$('chat-options').hidden;$('chat-options').hidden=!open;$('chat-options-toggle').setAttribute('aria-expanded',String(open));};
  $('chat-view-profile').onclick = () => {const id=active;closeConversation(false);navigate('pessoa-'+id);};
  $('chat-block').onclick = () => {
    const id=active, name=person(id).name;
    closeConversation(false);
    modal('Bloquear '+name,`<p>Este contato deixará de aparecer no mural e no chat desta prévia.</p><div class="dialog-actions"><button class="secondary" data-close>Cancelar</button><button class="primary" data-confirm-block="${id}">Bloquear contato</button></div>`);
  };
  $('chat-report').onclick = () => {
    const id=active, name=person(id).name;
    closeConversation(false);
    modal('Denunciar conversa com '+name,`<form id="chat-report-form"><label class="form-field">Motivo<select name="reason"><option>Conteúdo fora das regras SFW</option><option>Assédio ou insistência</option><option>Exposição de dados pessoais</option><option>Spam</option></select></label><label class="form-field">Detalhes (opcional)<textarea name="details" maxlength="500"></textarea></label><p class="notice">Denúncia simulada. Não será enviada para uma equipe real.</p><div class="dialog-actions"><button type="button" class="secondary" data-close>Cancelar</button><button class="primary">Registrar denúncia de exemplo</button></div></form>`);
    $('chat-report-form').onsubmit = e => {e.preventDefault();state.reports.push({type:'chat',contact:id,...Object.fromEntries(new FormData(e.target))});save();dialog.close();toast('Denúncia registrada apenas nesta prévia.');};
  };
  window.refreshTocaChat = refreshContacts;
  refreshContacts();
})();
