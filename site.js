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

  var CHAT_API = '/api/chat';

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
})();(function renderSystemScene() {
  var canvas = document.getElementById('system-canvas');
  if (!canvas) return;
  var context = canvas.getContext('2d', { alpha: true });
  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var points = [];
  var width = 0;
  var height = 0;
  var ratio = 1;
  var frame = 0;
  var lastDraw = 0;
  var count = 76;
  var golden = Math.PI * (3 - Math.sqrt(5));

  for (var i = 0; i < count; i++) {
    var y = 1 - (i / (count - 1)) * 2;
    var radius = Math.sqrt(1 - y * y);
    var angle = golden * i;
    points.push({ x: Math.cos(angle) * radius, y: y, z: Math.sin(angle) * radius, phase: i * 1.73 });
  }

  function resize() {
    var box = canvas.getBoundingClientRect();
    width = box.width;
    height = box.height;
    ratio = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    draw(performance.now());
  }

  function draw(now) {
    if (document.hidden) return;
    if (!reducedMotion && now - lastDraw < 32) {
      frame = requestAnimationFrame(draw);
      return;
    }
    lastDraw = now;
    context.clearRect(0, 0, width, height);
    var spin = reducedMotion ? 0.25 : now * 0.00018;
    var tilt = -0.34;
    var scale = Math.min(width, height) * 0.38;
    var projected = points.map(function (point) {
      var wobble = reducedMotion ? 0 : Math.sin(now * 0.0006 + point.phase) * 0.035;
      var x = point.x * Math.cos(spin) - point.z * Math.sin(spin);
      var z = point.x * Math.sin(spin) + point.z * Math.cos(spin);
      var y = point.y * Math.cos(tilt) - z * Math.sin(tilt);
      z = point.y * Math.sin(tilt) + z * Math.cos(tilt) + wobble;
      var perspective = 3.1 / (3.1 - z);
      return { x: width * 0.52 + x * scale * perspective, y: height * 0.47 + y * scale * perspective, z: z, p: perspective };
    });

    var darkTheme = document.documentElement.getAttribute('data-theme') === 'dark';
    var lineColor = darkTheme ? '20,184,166' : '13,148,136';
    var accent = darkTheme ? '245,158,11' : '217,119,6';
    var secondary = darkTheme ? '20,184,166' : '13,148,136';
    context.save();
    context.globalCompositeOperation = 'lighter';
    for (var j = 0; j < projected.length; j++) {
      var a = projected[j];
      [j + 1, j + 5, j + 11].forEach(function (index) {
        if (index >= projected.length) return;
        var b = projected[index];
        var dx = a.x - b.x;
        var dy = a.y - b.y;
        var distance = Math.sqrt(dx * dx + dy * dy);
        if (distance > scale * 0.48) return;
        var alpha = Math.max(0.035, (1 - distance / (scale * 0.48)) * (0.08 + Math.max(a.z, b.z) * 0.06));
        context.beginPath();
        context.moveTo(a.x, a.y);
        context.lineTo(b.x, b.y);
        context.strokeStyle = 'rgba(' + lineColor + ', ' + alpha + ')';
        context.lineWidth = 0.7;
        context.stroke();
      });
    }

    projected.forEach(function (point, index) {
      var front = Math.max(0.12, Math.min(1, (point.z + 1.2) / 2.2));
      var pulse = reducedMotion ? 0 : (Math.sin(now * 0.001 + points[index].phase) + 1) * 0.5;
      var r = (0.8 + pulse * 1.15) * front;
      context.beginPath();
      context.arc(point.x, point.y, r, 0, Math.PI * 2);
      context.fillStyle = index % 9 === 0 ? 'rgba(' + accent + ',' + (0.35 + front * 0.55) + ')' : 'rgba(' + secondary + ',' + (0.18 + front * 0.54) + ')';
      context.fill();
    });
    context.restore();

    var glow = context.createRadialGradient(width * 0.52, height * 0.47, 2, width * 0.52, height * 0.47, scale * 0.8);
    glow.addColorStop(0, 'rgba(167, 139, 250, 0.12)');
    glow.addColorStop(0.48, 'rgba(20, 184, 166, 0.035)');
    glow.addColorStop(1, 'rgba(12, 14, 20, 0)');
    context.fillStyle = glow;
    context.fillRect(0, 0, width, height);
    if (!reducedMotion) frame = requestAnimationFrame(draw);
  }

  if ('ResizeObserver' in window) new ResizeObserver(resize).observe(canvas);
  else window.addEventListener('resize', resize, { passive: true });
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden && !reducedMotion) frame = requestAnimationFrame(draw);
  });
  resize();
  if (!reducedMotion) frame = requestAnimationFrame(draw);
})();
