(function () {
  'use strict';
  var root = document.documentElement;

  // Theme
  var themeBtn = document.getElementById('theme-btn');
  function labelTheme() {
    themeBtn.setAttribute('aria-label', root.dataset.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
  }
  labelTheme();
  themeBtn.addEventListener('click', function () {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('ss-theme', root.dataset.theme); } catch (e) { /* storage is blocked */ }
    labelTheme();
  });

  // Menu on small screens
  var menuBtn = document.getElementById('menu-btn');
  var nav = document.getElementById('site-nav');
  function setMenu(open) {
    nav.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
  }
  menuBtn.addEventListener('click', function () { setMenu(!nav.classList.contains('open')); });
  nav.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menuBtn.focus(); }
  });

  // Mark the current section in the menu
  var links = nav.querySelectorAll('a[href^="#"]:not(.btn)');
  if (links.length && 'IntersectionObserver' in window) {
    var seen = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        links.forEach(function (link) {
          if (link.hash !== '#' + entry.target.id) return;
          if (entry.isIntersecting) link.setAttribute('aria-current', 'true');
          else link.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-35% 0px -64% 0px' });
    links.forEach(function (link) {
      var section = document.querySelector(link.hash);
      if (section) seen.observe(section);
    });
  }

  // Project filter on the portfolio page
  var filters = document.querySelector('.filters');
  if (filters) {
    var projects = document.querySelectorAll('[data-kind]');
    var count = document.getElementById('count');
    filters.hidden = false;
    filters.addEventListener('click', function (e) {
      var btn = e.target.closest('button');
      if (!btn) return;
      filters.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(b === btn)); });
      var shown = 0;
      projects.forEach(function (p) {
        p.hidden = btn.value !== 'all' && p.dataset.kind !== btn.value;
        if (!p.hidden) shown++;
      });
      count.textContent = shown + (shown === 1 ? ' project' : ' projects');
    });
  }

  // Ask Sulagna chat. The answers come from api/chat.js.
  var chat = document.getElementById('chat');
  if (!chat) return;
  // The site is served from GitHub Pages and the API from Vercel, so this must stay an absolute URL.
  // Vercel previews use their own copy of the API, so changes can be tested before release.
  var CHAT_API = /\.vercel\.app$/.test(location.hostname) ? '/api/chat' : 'https://sulagnasasmal-site.vercel.app/api/chat';
  var EMAIL = 'sulagna.sasmal@gmail.com';
  var toggle = document.getElementById('chat-toggle');
  var form = document.getElementById('chat-form');
  var input = document.getElementById('chat-input');
  var log = document.getElementById('chat-log');
  var send = form.querySelector('button');
  var ideas = document.getElementById('chat-ideas');
  var history = [];

  toggle.hidden = false;
  function setChat(open) {
    chat.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    (open ? input : toggle).focus();
  }
  toggle.addEventListener('click', function () { setChat(chat.hidden); });
  document.getElementById('chat-close').addEventListener('click', function () { setChat(false); });
  chat.addEventListener('keydown', function (e) { if (e.key === 'Escape') setChat(false); });

  ideas.addEventListener('click', function (e) {
    if (e.target.matches('button')) ask(e.target.textContent);
  });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    ask(input.value.trim());
  });

  function ask(text) {
    if (!text || send.disabled) return;
    ideas.remove();
    add(text, 'user');
    input.value = '';
    send.disabled = true;
    var wait = add('Searching her pages…', 'bot');
    var timeout = new AbortController();
    var timer = setTimeout(function () { timeout.abort(); }, 20000);
    fetch(CHAT_API, {
      signal: timeout.signal,
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: text, history: history.slice(-6) })
    }).then(function (r) {
      return r.json().then(function (data) {
        if (!r.ok || !data.reply) throw new Error('No reply');
        wait.remove();
        addSources(add(data.reply, 'bot'), data.sources);
        history.push({ role: 'user', content: text }, { role: 'assistant', content: data.reply });
      });
    }).catch(function () {
      wait.remove();
      add('I can’t answer right now. Please email ' + EMAIL + ' and Sulagna will reply to you directly.', 'bot');
    }).finally(function () { clearTimeout(timer); send.disabled = false; input.focus(); });
  }

  function add(text, who) {
    var el = document.createElement('div');
    el.className = 'msg ' + who;
    if (who === 'bot') el.innerHTML = format(text); else el.textContent = text;
    log.appendChild(el);
    log.scrollTop = log.scrollHeight;
    return el;
  }

  // Escapes everything first, then allows bold, links, email addresses, lists and paragraphs.
  function addSources(msg, sources) {
    if (!sources || !sources.length) return;
    var box = document.createElement('div');
    box.className = 'sources';
    box.appendChild(document.createElement('p')).textContent = sources.length === 1 ? 'Source' : 'Sources';
    var list = box.appendChild(document.createElement('ol'));
    sources.forEach(function (s) {
      var a = list.appendChild(document.createElement('li')).appendChild(document.createElement('a'));
      a.href = s.url;
      a.target = '_blank';
      a.rel = 'noopener';
      a.textContent = s.title;
    });
    msg.appendChild(box);
    log.scrollTop = log.scrollHeight;
  }

  function format(text) {
    var safe = text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>')
      .replace(/(^|[\s(])(https?:\/\/[^\s<)]*[^\s<).,;:!?])/g, '$1<a href="$2" target="_blank" rel="noopener">$2</a>')
      .replace(/(^|[\s(])([\w.+-]+@[\w-]+\.[\w.-]*\w)/g, '$1<a href="mailto:$2">$2</a>');
    var out = '', list = '';
    safe.split('\n').forEach(function (line) {
      var item = line.trim().match(/^(?:([-*•])|\d+\.)\s+(.+)/);
      var type = item ? (item[1] ? 'ul' : 'ol') : '';
      if (type !== list) { out += (list ? '</' + list + '>' : '') + (type ? '<' + type + '>' : ''); list = type; }
      if (item) out += '<li>' + item[2] + '</li>';
      else if (line.trim()) out += '<p>' + line.trim() + '</p>';
    });
    return out + (list ? '</' + list + '>' : '');
  }
})();
