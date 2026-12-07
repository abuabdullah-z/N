const $ = s => document.querySelector(s);
let me = null;

async function call(method, url, body) {
  const r = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  if (r.status === 401) { render(null); throw 0; }
  const j = await r.json().catch(() => ({}));
  if (!r.ok) { alert(j.error || 'حدث خطأ'); throw 0; }
  return j;
}
const act = (m, u, b) => call(m, u, b).then(render).catch(() => {});

function el(tag, props = {}, ...kids) {
  const e = document.createElement(tag);
  Object.assign(e, props);
  kids.forEach(k => e.append(k));
  return e;
}
function row(title, sub, ...buttons) {
  return el('div', { className: 'row' }, el('div', {}, title, el('small', { textContent: sub })), el('div', { className: 'acts' }, ...buttons));
}

function render(d) {
  me = d;
  $('#welcome').hidden = !!d;
  $('#app').hidden = !d;
  if (!d) return;
  $('#avatar').src = d.avatar; $('#name').textContent = d.name;
  $('#botCard').classList.toggle('on', d.running);
  $('#botState').textContent = d.running ? 'البوت يعمل' : 'البوت متوقف';
  $('#botBtn').textContent = d.running ? 'إيقاف البوت' : 'تشغيل البوت';

  const cl = $('#cList'); cl.replaceChildren();
  if (!d.commands.length) cl.append(el('p', { className: 'empty', textContent: 'ما أضفت أي أمر بعد.' }));
  d.commands.forEach(c => cl.append(row(c.trigger, c.reply,
    el('button', { className: 'bad', textContent: 'حذف', onclick: () => act('DELETE', '/api/commands/' + c.id) }))));

  const tl = $('#tList'); tl.replaceChildren();
  if (!d.timers.length) tl.append(el('p', { className: 'empty', textContent: 'ما أضفت أي أمر مؤقت بعد.' }));
  d.timers.forEach(t => tl.append(row(t.message, 'كل ' + t.minutes + ' دقيقة',
    el('button', { className: 'ghost', textContent: t.enabled ? 'إيقاف' : 'تشغيل', onclick: () => act('PATCH', '/api/timers/' + t.id, { enabled: !t.enabled }) }),
    el('button', { className: 'bad', textContent: 'حذف', onclick: () => act('DELETE', '/api/timers/' + t.id) }))));
}

$('#botBtn').onclick = () => act('POST', '/api/bot', { run: !me.running });
$('#cAdd').onclick = () => call('POST', '/api/commands', { trigger: $('#cTrigger').value, reply: $('#cReply').value })
  .then(d => { $('#cTrigger').value = ''; $('#cReply').value = ''; render(d); }).catch(() => {});
$('#tAdd').onclick = () => call('POST', '/api/timers', { message: $('#tMsg').value, minutes: Number($('#tMin').value) })
  .then(d => { $('#tMsg').value = ''; $('#tMin').value = ''; render(d); }).catch(() => {});
$('#logout').onclick = () => call('POST', '/api/logout').then(() => render(null)).catch(() => {});
$('#del').onclick = () => { if (confirm('سيتم إيقاف البوت وحذف كل بياناتك وإلغاء الربط مع تويتش. متأكد؟')) call('POST', '/api/delete').then(() => render(null)).catch(() => {}); };

fetch('/api/me').then(r => r.ok ? r.json() : null).then(render).catch(() => render(null));
