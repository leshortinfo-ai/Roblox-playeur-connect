const API_BASE = (window.APP_API_BASE || "http://localhost:3001/api");

const $ = (s, r=document) => r.querySelector(s);
const statusEl = $('#status');
const resGrid = $('#results');
const form = $('#searchForm');
const input = $('#username');
const btn = $('#submitBtn');

function isValidName(name=''){
  return /^[A-Za-z0-9_]{3,20}$/.test(name);
}

function setStatus(text, cls='muted'){
  statusEl.className = 'status ' + cls;
  statusEl.textContent = text;
}

async function lookup(username){
  const r = await fetch(API_BASE + '/lookup', {
    method:'POST',
    headers:{'Content-Type':'application/json'},
    body: JSON.stringify({ username })
  });
  if (!r.ok) {
    const err = await r.json().catch(()=>({error:'Erreur inconnue'}));
    throw new Error(err.error || 'Erreur API');
  }
  return await r.json();
}

function renderResult(data){
  const { userId, profile, avatar } = data || {};
  const imgUrl = avatar?.imageUrl || '';
  const created = (profile?.created ? new Date(profile.created).toLocaleDateString() : '—');
  resGrid.innerHTML = `
    <div class="avatar">
      ${imgUrl ? `<img src="${imgUrl}" alt="Avatar de ${profile?.name||''}" loading="lazy" decoding="async">`
               : `<span class="muted">Avatar indisponible</span>`}
    </div>
    <div>
      <div class="meta">Nom d’affichage : <strong>${profile?.displayName || '—'}</strong></div>
      <div class="meta">Pseudo : <strong>${profile?.name || '—'}</strong></div>
      <div class="meta">ID : <strong>${userId || '—'}</strong></div>
      <div class="meta">Créé le : <strong>${created}</strong></div>
    </div>
  `;
}

form.addEventListener('submit', async (e)=>{
  e.preventDefault();
  const name = input.value.trim();
  if (!isValidName(name)) {
    setStatus('Pseudo invalide. Utilisez 3-20 caractères alphanumériques ou _.', 'bad');
    return;
  }
  setStatus('Recherche en cours…', 'muted');
  btn.disabled = true;
  try {
    const data = await lookup(name);
    renderResult(data);
    setStatus('OK', 'ok');
  } catch (err) {
    setStatus(err.message || 'Erreur', 'bad');
  } finally {
    btn.disabled = false;
  }
});