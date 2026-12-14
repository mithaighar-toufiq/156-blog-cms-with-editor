'use strict';
const KEY = 'tousi-156-blog-cms-v1';
const $ = id => document.getElementById(id);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const ALLOWED = new Set(['P','BR','STRONG','B','EM','I','U','H2','H3','BLOCKQUOTE','UL','OL','LI','A','DIV','SPAN']);
function sanitize(html) {
  const doc = new DOMParser().parseFromString(String(html || ''), 'text/html');
  (function walk(node) {
    [...node.childNodes].forEach(child => {
      if (child.nodeType === 1) {
        if (!ALLOWED.has(child.tagName)) {
          child.replaceWith(document.createTextNode(child.textContent));
          return;
        }
        [...child.attributes].forEach(a => {
          if (child.tagName === 'A' && a.name === 'href' && /^(https?:|mailto:)/i.test(a.value)) {
            child.setAttribute('rel', 'noopener noreferrer');
          } else child.removeAttribute(a.name);
        });
        walk(child);
      }
    });
  })(doc.body);
  return doc.body.innerHTML;
}
function plainText(html) {
  const d = document.createElement('div'); d.innerHTML = sanitize(html);
  return d.textContent.replace(/\s+/g, ' ').trim();
}
const wordsOf = p => { const t = plainText(p.body); return t ? t.split(' ').length : 0; };
const readMins = p => Math.max(1, Math.ceil(wordsOf(p) / 200));
const fmtDate = ts => new Date(ts).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

function seed() {
  const now = Date.now(), day = 86400000;
  return {
    posts: [
      { id: 'p1', title: 'Starting a freelance career from a small town in India', category: 'Business', tags: ['freelance', 'career', 'india'], author: 'Mithaighar Toufiq', status: 'published', views: 42, createdAt: now - 6 * day, updatedAt: now - 6 * day,
        body: '<p>You do not need a metro city address to sell good software. You need <strong>proof of work</strong>, clear communication and prices in writing.</p><h2>Start with proof</h2><p>Build small, finished projects. A working demo beats a long resume every time.</p><blockquote>Clients buy outcomes, not effort.</blockquote>' },
      { id: 'p2', title: 'How localStorage actually works, with examples', category: 'Tutorials', tags: ['javascript', 'web'], author: 'Mithaighar Toufiq', status: 'published', views: 87, createdAt: now - 4 * day, updatedAt: now - 3 * day,
        body: '<p>localStorage stores strings per origin. Save objects with JSON.stringify and read them back with JSON.parse.</p><ul><li>It survives page reloads</li><li>It is synchronous</li><li>Never store passwords in it</li></ul><p>Every app in this series uses it for offline persistence.</p>' },
      { id: 'p3', title: 'Notes on learning cybersecurity the honest way', category: 'Technology', tags: ['cybersecurity', 'learning'], author: 'Mithaighar Toufiq', status: 'draft', views: 0, createdAt: now - 2 * day, updatedAt: now - day,
        body: '<p>Draft: labs first, certificates later. Practise only on systems you own or have written permission to test.</p>' },
      { id: 'p4', title: 'Why I write before I code', category: 'Opinion', tags: ['writing', 'process'], author: 'Mithaighar Toufiq', status: 'published', views: 19, createdAt: now - day, updatedAt: now - day,
        body: '<p>Ten minutes of writing the plan saves an hour of debugging the wrong thing.</p><h3>The rule</h3><p>If I cannot explain the feature in three lines, I do not understand it yet.</p>' }
    ],
    comments: [
      { id: 'c1', postId: 'p1', name: 'Priya', text: 'The proof-of-work point is exactly right. Finished demos opened doors for me too.', status: 'approved', createdAt: now - 5 * day },
      { id: 'c2', postId: 'p2', name: 'Arjun', text: 'Clear explanation. One question: what is the storage size limit in practice?', status: 'pending', createdAt: now - 2 * day },
      { id: 'c3', postId: 'p1', name: 'Spam Bot', text: 'Buy followers cheap, visit my profile now.', status: 'pending', createdAt: now - day }
    ]
  };
}
let state;
try { state = JSON.parse(localStorage.getItem(KEY)) || seed(); }
catch (e) { state = seed(); }
if (!Array.isArray(state.posts) || !Array.isArray(state.comments)) state = seed();
let editingId = null, readingId = null;
const save = () => localStorage.setItem(KEY, JSON.stringify(state));

function showError(el, msg) { el.textContent = msg; el.hidden = !msg; }

function renderStats() {
  $('statTotal').textContent = state.posts.length;
  $('statPublished').textContent = state.posts.filter(p => p.status === 'published').length;
  $('statDrafts').textContent = state.posts.filter(p => p.status === 'draft').length;
  $('statPending').textContent = state.comments.filter(c => c.status === 'pending').length;
  $('statViews').textContent = state.posts.reduce((a, p) => a + (p.views || 0), 0);
  $('statWords').textContent = state.posts.reduce((a, p) => a + wordsOf(p), 0);
}
function renderCategories() {
  const sel = $('filterCategory'), cur = sel.value;
  const cats = [...new Set(state.posts.map(p => p.category))].sort();
  sel.innerHTML = '<option value="all">All categories</option>' + cats.map(c => '<option>' + esc(c) + '</option>').join('');
  sel.value = cats.includes(cur) ? cur : 'all';
}
function filteredPosts() {
  const q = $('searchInput').value.trim().toLowerCase();
  const st = $('filterStatus').value, cat = $('filterCategory').value, sort = $('sortSelect').value;
  let list = state.posts.filter(p =>
    (st === 'all' || p.status === st) &&
    (cat === 'all' || p.category === cat) &&
    (!q || (p.title + ' ' + plainText(p.body) + ' ' + p.tags.join(' ') + ' ' + p.category).toLowerCase().includes(q)));
  const by = { newest: (a, b) => b.createdAt - a.createdAt, oldest: (a, b) => a.createdAt - b.createdAt,
    title: (a, b) => a.title.localeCompare(b.title), reading: (a, b) => wordsOf(b) - wordsOf(a),
    views: (a, b) => (b.views || 0) - (a.views || 0) };
  return list.sort(by[sort] || by.newest);
}
function renderList() {
  const list = filteredPosts();
  $('listMeta').textContent = 'Showing ' + list.length + ' of ' + state.posts.length + ' posts';
  $('emptyList').hidden = list.length > 0;
  $('postList').innerHTML = list.map(p => {
    const excerpt = plainText(p.body).slice(0, 160);
    const approved = state.comments.filter(c => c.postId === p.id && c.status === 'approved').length;
    return '<article class="post' + (p.status === 'draft' ? ' draft' : '') + '" data-id="' + p.id + '">' +
      '<span class="badge ' + (p.status === 'published' ? 'pub' : 'drf') + '">' + p.status + '</span>' +
      '<span class="badge">' + esc(p.category) + '</span>' +
      '<h3>' + esc(p.title) + '</h3><p>' + esc(excerpt) + (excerpt.length >= 160 ? '...' : '') + '</p>' +
      '<p class="meta">By ' + esc(p.author) + ' &middot; ' + fmtDate(p.createdAt) + ' &middot; ' + readMins(p) + ' min read &middot; ' +
      (p.views || 0) + ' reads &middot; ' + approved + ' comments</p>' +
      '<p>' + p.tags.map(t => '<span class="tag">#' + esc(t) + '</span>').join('') + '</p>' +
      '<div class="post-actions">' +
      '<button class="btn small" data-act="read">Read</button>' +
      '<button class="btn small" data-act="edit">Edit</button>' +
      '<button class="btn small" data-act="toggle">' + (p.status === 'published' ? 'Unpublish' : 'Publish') + '</button>' +
      '<button class="btn small danger" data-act="delete">Delete</button></div></article>';
  }).join('');
}
function renderModeration() {
  $('emptyModeration').hidden = state.comments.length > 0;
  const sorted = [...state.comments].sort((a, b) =>
    (a.status === 'pending' ? 0 : 1) - (b.status === 'pending' ? 0 : 1) || b.createdAt - a.createdAt);
  $('moderationList').innerHTML = sorted.map(c => {
    const post = state.posts.find(p => p.id === c.postId);
    return '<div class="mod-row" data-id="' + c.id + '"><div>' +
      '<span class="badge ' + (c.status === 'approved' ? 'pub' : c.status === 'pending' ? 'drf' : '') + '">' + c.status + '</span>' +
      '<strong>' + esc(c.name) + '</strong> <span class="meta">on "' + esc(post ? post.title : '(deleted post)') + '" &middot; ' + fmtDate(c.createdAt) + '</span>' +
      '<p>' + esc(c.text) + '</p></div><div class="post-actions">' +
      (c.status !== 'approved' ? '<button class="btn small" data-mod="approve">Approve</button>' : '') +
      (c.status !== 'rejected' ? '<button class="btn small" data-mod="reject">Reject</button>' : '') +
      '<button class="btn small danger" data-mod="delete">Delete</button></div></div>';
  }).join('');
}
function renderReader() {
  const p = state.posts.find(x => x.id === readingId);
  $('readerPanel').hidden = !p;
  if (!p) return;
  $('readerArticle').innerHTML =
    '<span class="badge">' + esc(p.category) + '</span><span class="badge ' + (p.status === 'published' ? 'pub' : 'drf') + '">' + p.status + '</span>' +
    '<h2>' + esc(p.title) + '</h2>' +
    '<p class="meta">By ' + esc(p.author) + ' &middot; ' + fmtDate(p.createdAt) + ' &middot; ' + readMins(p) + ' min read &middot; ' + (p.views || 0) + ' reads</p>' +
    '<div class="body">' + sanitize(p.body) + '</div>' +
    '<p>' + p.tags.map(t => '<span class="tag">#' + esc(t) + '</span>').join('') + '</p>';
  const approved = state.comments.filter(c => c.postId === p.id && c.status === 'approved')
    .sort((a, b) => a.createdAt - b.createdAt);
  $('commentList').innerHTML = approved.length
    ? approved.map(c => '<div class="comment"><strong>' + esc(c.name) + '</strong> <span class="meta">' + fmtDate(c.createdAt) + '</span><p>' + esc(c.text) + '</p></div>').join('')
    : '<p class="empty">No approved comments yet. Be the first.</p>';
}
function renderAll() { renderStats(); renderCategories(); renderList(); renderModeration(); renderReader(); }

function updateCounts() {
  const t = $('fBody').textContent.trim();
  const w = t ? t.split(/\s+/).length : 0;
  $('wordCount').textContent = w + ' words';
  $('readTime').textContent = Math.max(1, Math.ceil(w / 200)) + ' min read';
}
function resetEditor() {
  editingId = null;
  $('editorHeading').textContent = 'New post';
  $('fTitle').value = ''; $('fTags').value = ''; $('fBody').innerHTML = '';
  $('fCategory').value = 'Technology'; showError($('formError'), ''); updateCounts();
}
function savePost(status) {
  const title = $('fTitle').value.trim();
  const body = sanitize($('fBody').innerHTML);
  const author = $('fAuthor').value.trim() || 'Anonymous';
  if (title.length < 4) return showError($('formError'), 'Title needs at least 4 characters.');
  if (plainText(body).length < 20) return showError($('formError'), 'Post body needs at least 20 characters of real text.');
  const tags = [...new Set($('fTags').value.split(',').map(t => t.trim().toLowerCase().replace(/^#/, '')).filter(Boolean))].slice(0, 8);
  showError($('formError'), '');
  if (editingId) {
    const p = state.posts.find(x => x.id === editingId);
    if (!p) return showError($('formError'), 'That post no longer exists.');
    Object.assign(p, { title, body, author, tags, category: $('fCategory').value, status, updatedAt: Date.now() });
  } else {
    state.posts.unshift({ id: uid(), title, body, author, tags, category: $('fCategory').value,
      status, views: 0, createdAt: Date.now(), updatedAt: Date.now() });
  }
  save(); resetEditor(); renderAll();
}
function editPost(id) {
  const p = state.posts.find(x => x.id === id); if (!p) return;
  editingId = id;
  $('editorHeading').textContent = 'Edit post';
  $('fTitle').value = p.title; $('fCategory').value = p.category;
  $('fTags').value = p.tags.join(', '); $('fAuthor').value = p.author;
  $('fBody').innerHTML = sanitize(p.body); updateCounts();
  $('editorPanel').scrollIntoView({ behavior: 'smooth' });
}

$('newPostBtn').addEventListener('click', () => { resetEditor(); $('editorPanel').scrollIntoView({ behavior: 'smooth' }); $('fTitle').focus(); });
$('saveDraftBtn').addEventListener('click', () => savePost('draft'));
$('publishBtn').addEventListener('click', () => savePost('published'));
$('cancelEditBtn').addEventListener('click', resetEditor);
$('fBody').addEventListener('input', updateCounts);
['searchInput', 'filterStatus', 'filterCategory', 'sortSelect'].forEach(id =>
  $(id).addEventListener('input', renderList));

document.querySelectorAll('.richbar [data-cmd]').forEach(btn =>
  btn.addEventListener('click', () => { document.execCommand(btn.dataset.cmd, false, null); $('fBody').focus(); updateCounts(); }));
document.querySelectorAll('.richbar [data-block]').forEach(btn =>
  btn.addEventListener('click', () => { document.execCommand('formatBlock', false, btn.dataset.block); $('fBody').focus(); }));
$('linkBtn').addEventListener('click', () => {
  const url = window.prompt('Link URL (must start with https: or mailto:)');
  if (!url) return;
  if (!/^(https?:|mailto:)/i.test(url.trim())) return showError($('formError'), 'Only https: or mailto: links are allowed.');
  document.execCommand('createLink', false, url.trim()); $('fBody').focus();
});

$('postList').addEventListener('click', e => {
  const btn = e.target.closest('[data-act]'); if (!btn) return;
  const id = btn.closest('.post').dataset.id;
  const p = state.posts.find(x => x.id === id); if (!p) return;
  if (btn.dataset.act === 'read') { readingId = id; p.views = (p.views || 0) + 1; save(); renderAll(); $('readerPanel').scrollIntoView({ behavior: 'smooth' }); }
  if (btn.dataset.act === 'edit') editPost(id);
  if (btn.dataset.act === 'toggle') { p.status = p.status === 'published' ? 'draft' : 'published'; p.updatedAt = Date.now(); save(); renderAll(); }
  if (btn.dataset.act === 'delete') {
    state.posts = state.posts.filter(x => x.id !== id);
    state.comments = state.comments.filter(c => c.postId !== id);
    if (readingId === id) readingId = null;
    if (editingId === id) resetEditor();
    save(); renderAll();
  }
});
$('closeReaderBtn').addEventListener('click', () => { readingId = null; renderReader(); });
$('commentForm').addEventListener('submit', e => {
  e.preventDefault();
  const name = $('cName').value.trim(), text = $('cText').value.trim();
  if (!readingId) return showError($('commentError'), 'Open a post first.');
  if (name.length < 2) return showError($('commentError'), 'Please enter your name (2+ characters).');
  if (text.length < 3) return showError($('commentError'), 'Comment is too short.');
  showError($('commentError'), '');
  state.comments.push({ id: uid(), postId: readingId, name, text, status: 'pending', createdAt: Date.now() });
  $('cText').value = ''; save(); renderAll();
});
$('moderationList').addEventListener('click', e => {
  const btn = e.target.closest('[data-mod]'); if (!btn) return;
  const id = btn.closest('.mod-row').dataset.id;
  const c = state.comments.find(x => x.id === id); if (!c) return;
  if (btn.dataset.mod === 'approve') c.status = 'approved';
  if (btn.dataset.mod === 'reject') c.status = 'rejected';
  if (btn.dataset.mod === 'delete') state.comments = state.comments.filter(x => x.id !== id);
  save(); renderAll();
});

save(); renderAll(); updateCounts();
window.__blog = { get state() { return state; }, sanitize, plainText, readMins, wordsOf };
