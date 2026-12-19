// ── THEME TOGGLE ──────────────────────────────────────
document.getElementById('theme-btn').addEventListener('click', function() {
  var next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem('ss-theme', next);
});

// ── SCROLL REVEAL ─────────────────────────────────────
var revealObs = new IntersectionObserver(function(entries) {
  entries.forEach(function(e) {
    if (e.isIntersecting) { e.target.classList.add('visible'); revealObs.unobserve(e.target); }
  });
}, { threshold: 0.07 });

// Section labels + headings
document.querySelectorAll('.section-label, .section h2, .section-wide h2').forEach(function(el) {
  el.classList.add('reveal'); revealObs.observe(el);
});

// Sidebar cards
document.querySelectorAll('.sidebar-card').forEach(function(el, i) {
  el.classList.add('reveal'); el.style.transitionDelay = (i * 80) + 'ms'; revealObs.observe(el);
});

// Achievement items with stagger
document.querySelectorAll('.achievement-item').forEach(function(el, i) {
  el.classList.add('reveal'); el.style.transitionDelay = Math.min(i * 55, 220) + 'ms'; revealObs.observe(el);
});

// Tool cards with stagger
document.querySelectorAll('.tool-card').forEach(function(el, i) {
  el.classList.add('reveal'); el.style.transitionDelay = (i % 3) * 70 + 'ms'; revealObs.observe(el);
});

// Work cards with stagger
document.querySelectorAll('.work-card').forEach(function(el, i) {
  el.classList.add('reveal'); el.style.transitionDelay = (i % 3) * 65 + 'ms'; revealObs.observe(el);
});

// Experience items
document.querySelectorAll('.exp-item').forEach(function(el, i) {
  el.classList.add('reveal'); el.style.transitionDelay = Math.min(i * 50, 150) + 'ms'; revealObs.observe(el);
});

// Edu + cert items
document.querySelectorAll('.edu-item, .cert-item').forEach(function(el, i) {
  el.classList.add('reveal'); el.style.transitionDelay = (i * 40) + 'ms'; revealObs.observe(el);
});

// Contact box
var cb = document.querySelector('.contact-box');
if (cb) { cb.classList.add('reveal'); revealObs.observe(cb); }

// ── METRIC COUNT-UP ───────────────────────────────────
var metricObs = new IntersectionObserver(function(entries) {
  entries.forEach(function(e) {
    if (e.isIntersecting) { countUp(e.target); metricObs.unobserve(e.target); }
  });
}, { threshold: 0.5 });

document.querySelectorAll('.metric-num[data-target]').forEach(function(el) {
  metricObs.observe(el);
});

function countUp(el) {
  var target = parseFloat(el.dataset.target);
  var suffix = el.dataset.suffix || '';
  var dur = 1200, start = performance.now();
  (function run(now) {
    var p = Math.min((now - start) / dur, 1);
    var eased = 1 - Math.pow(1 - p, 3);
    el.textContent = Math.round(target * eased) + suffix;
    if (p < 1) requestAnimationFrame(run);
  })(start);
}

// ── DOT NAV ──────────────────────────────────────────
(function() {
  var items = document.querySelectorAll('.dot-nav-item[data-target]');
  if (!items.length) return;
  var sections = Array.prototype.map.call(items, function(el) {
    var id = el.dataset.target;
    return id ? document.getElementById(id) : null;
  });
  var obs = new IntersectionObserver(function(entries) {
    entries.forEach(function(entry) {
      if (entry.isIntersecting) {
        var id = entry.target.id;
        items.forEach(function(item) { item.classList.toggle('active', item.dataset.target === id); });
      }
    });
  }, { rootMargin: '-30% 0px -65% 0px', threshold: 0 });
  sections.forEach(function(sec) { if (sec) obs.observe(sec); });
  items[0].classList.add('active');
})();

// ── CHAT WIDGET ──────────────────────────────────────
(function() {
  var btn    = document.getElementById('chat-btn');
  var panel  = document.getElementById('chat-panel');
  var close  = document.getElementById('chat-close');
  var expand = document.getElementById('chat-expand');
  var form   = document.getElementById('chat-form');
  var input  = document.getElementById('chat-input');
  var msgs   = document.getElementById('chat-messages');
  var send   = document.getElementById('chat-send');

  var CHAT_API = 'https://sulagnasasmal-site.vercel.app/api/chat';

  var history = [];

  btn.addEventListener('click', function() {
    var open = !panel.classList.contains('open');
    panel.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', String(open));
    if (open) input.focus();
  });
  close.addEventListener('click', function() {
    panel.classList.remove('open');
    btn.setAttribute('aria-expanded', 'false');
  });
  expand.addEventListener('click', function() {
    var isExpanded = panel.classList.toggle('expanded');
    expand.textContent = isExpanded ? '⤡' : '⤢';
    expand.title = isExpanded ? 'Shrink' : 'Expand';
    expand.setAttribute('aria-label', isExpanded ? 'Shrink chat' : 'Expand chat');
  });

  form.addEventListener('submit', function(e) {
    e.preventDefault();
    var msg = input.value.trim();
    if (!msg || send.disabled) return;
    addMsg(msg, 'user');
    input.value = '';
    send.disabled = true;
    var thinkEl = addMsg('Thinking…', 'bot thinking');
    fetch(CHAT_API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: msg, history: history.slice(-6) })
    })
    .then(function(r) { return r.json(); })
    .then(function(data) {
      thinkEl.remove();
      var reply = data.reply || 'Sorry, no response. Email sulagna.sasmal@gmail.com';
      addMsg(reply, 'bot');
      history.push({ role: 'user', content: msg });
      history.push({ role: 'assistant', content: reply });
    })
    .catch(function() {
      thinkEl.remove();
      addMsg('Network error. Email sulagna.sasmal@gmail.com or call +91 98902 67895.', 'bot');
    })
    .finally(function() { send.disabled = false; input.focus(); });
  });

  function addMsg(text, cls) {
    var el = document.createElement('div');
    el.className = 'chat-msg ' + cls;
    if (cls.indexOf('bot') !== -1 && cls.indexOf('thinking') === -1) {
      el.innerHTML = renderMarkdown(text);
    } else {
      el.textContent = text;
    }
    msgs.appendChild(el);
    msgs.scrollTop = msgs.scrollHeight;
    return el;
  }

  function renderMarkdown(text) {
    var s = text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
    s = s.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    s = s.replace(/__(.+?)__/g, '<strong>$1</strong>');
    s = s.replace(/\*([^*\n]+?)\*/g, '<em>$1</em>');
    s = s.replace(/`([^`\n]+?)`/g, '<code>$1</code>');
    s = s.replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
    var lines = s.split('\n');
    var out = [];
    var inUl = false, inOl = false;
    lines.forEach(function(line) {
      var t = line.trim();
      var ul = t.match(/^[-*•]\s+(.+)/);
      var ol = t.match(/^\d+\.\s+(.+)/);
      if (ul) {
        if (inOl) { out.push('</ol>'); inOl = false; }
        if (!inUl) { out.push('<ul>'); inUl = true; }
        out.push('<li>' + ul[1] + '</li>');
      } else if (ol) {
        if (inUl) { out.push('</ul>'); inUl = false; }
        if (!inOl) { out.push('<ol>'); inOl = true; }
        out.push('<li>' + ol[1] + '</li>');
      } else {
        if (inUl) { out.push('</ul>'); inUl = false; }
        if (inOl) { out.push('</ol>'); inOl = false; }
        if (t !== '') out.push('<p>' + t + '</p>');
      }
    });
    if (inUl) out.push('</ul>');
    if (inOl) out.push('</ol>');
    return out.join('');
  }
})();