/* FutureStack "three lifts" intro, about 5 seconds. Add ?intro to the URL to replay. */
(function () {
  var MESSAGE = 'We won’t let you down.';
  var reduced = matchMedia('(prefers-reduced-motion: reduce)');
  var INK = '#141413', END = 5.4;
  var clamp = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; };
  var at = function (t, a, b) { return clamp((t - a) / (b - a)); };
  var mix = function (a, b, p) { return a + (b - a) * p; };
  var out = function (p) { return 1 - Math.pow(1 - p, 4); };
  var io = function (p, n) { return p < .5 ? Math.pow(2 * p, n) / 2 : 1 - Math.pow(2 - 2 * p, n) / 2; };

  function findTarget() {
    var img = document.querySelector('header [data-fs-logo]');
    if (!img) return null;
    var word = img.closest('a').querySelector('.brand-word');
    return { rect: img.getBoundingClientRect(), text: word.getBoundingClientRect(), style: getComputedStyle(word) };
  }

  function play() {
    if (location.pathname !== '/' || document.getElementById('fs-intro')) return;
    var root = document.createElement('dialog');
    var cv = document.createElement('canvas'), c = cv.getContext('2d');
    if (!c || !root.showModal) return;
    root.id = 'fs-intro';
    // Reserve only the space a visible scrollbar was already using.
    root.toggleAttribute('data-scrollbar', window.innerWidth > document.documentElement.clientWidth);
    root.setAttribute('aria-label', 'FutureStack. ' + MESSAGE);
    cv.setAttribute('aria-hidden', 'true');
    var skip = document.createElement('button');
    skip.type = 'button';
    skip.textContent = 'Skip intro';
    root.append(cv, skip);
    document.body.appendChild(root);
    root.showModal();
    dispatchEvent(new Event('fs-intro-start'));
    var start = null, done = false, target, peek, animation;
    var entrances = [];
    var timeout = setTimeout(finish, 7000);

    // Start the page reveal on the same clock as the returning wordmark.
    // Backwards fill holds each element until its turn without changing layout.
    function revealPage() {
      if (!root.animate) return;
      function enter(element, when, duration, offset) {
        if (!element) return;
        var from = { opacity: 0 }, to = { opacity: 1 };
        if (offset) {
          from.transform = 'translateY(' + offset + ')';
          to.transform = 'translateY(0)';
        }
        var effect = element.animate([from, to], {
          duration: duration, fill: 'backwards',
          easing: 'cubic-bezier(.22,.68,.2,1)'
        });
        // A busy first frame must not delay the DOM logo relative to the canvas.
        effect.startTime = start + when * 1000;
        entrances.push(effect);
      }
      enter(document.querySelector('.site-header .brand'), 5.27, 100);
      if (reduced.matches) return;
      enter(document.querySelector('.hero-intro-row'), 5.14, 400, '6px');
      document.querySelectorAll('.light-message .hero-line > b').forEach(function (line, i) {
        enter(line, 5.08 + i * .065, 560, '.36em');
      });
      enter(document.querySelector('.light-message .section-description'), 5.29, 480, '12px');
      enter(document.querySelector('.light-message .actions'), 5.36, 440, '10px');
    }

    function finish(completed) {
      if (done) return;
      done = true;
      if (completed !== true) entrances.forEach(function (effect) { effect.cancel(); });
      cancelAnimationFrame(animation);
      clearTimeout(timeout);
      root.close();
      root.remove();
      removeEventListener('pagehide', finish);
      reduced.removeEventListener('change', finish);
      dispatchEvent(new Event('fs-intro-done'));
    }
    root.onclick = finish;
    root.oncancel = finish;
    addEventListener('pagehide', finish);
    reduced.addEventListener('change', finish);

    function path(p) {
      c.beginPath();
      p.forEach(function (q, i) { c[i ? 'lineTo' : 'moveTo'](q[0], q[1]); });
      c.closePath();
    }
    function poly(p) { path(p); c.fill(); }

    function frame(now) {
      if (done) return;
      if (start === null) start = now;
      var t = (now - start) / 1000;
      var W = root.clientWidth, H = root.clientHeight, d = Math.min(devicePixelRatio || 1, 2);
      if (cv.width !== Math.round(W * d) || cv.height !== Math.round(H * d)) {
        cv.width = Math.round(W * d);
        cv.height = Math.round(H * d);
        if (target) target = findTarget();
      }
      c.setTransform(d, 0, 0, d, 0, 0);
      c.clearRect(0, 0, W, H);

      if (t > 3.1 && peek === undefined) peek = findTarget();
      // Prepare the first homepage frame while the completed message is still
      // stationary, before the seam starts moving at 4.4s.
      if (t >= 4.2 && target === undefined) {
        target = findTarget();
        revealPage();
        root.setAttribute('data-landing', '');
        dispatchEvent(new Event('fs-intro-reveal'));
      }
      var ref = target || peek, st = ref && ref.style;
      var tr = target ? target.rect : { left: 24, top: 20, width: 32 };

      var big = Math.min(W * .5, H * .36, 340), small = Math.max(48, Math.min(W * .13, H * .25, 120));
      var u0 = big / 120, a = Math.max(15, big * .12);
      var font = function (size) {
        c.font = (st ? st.fontWeight : 600) + ' ' + size + 'px ' + (st ? st.fontFamily : 'system-ui, sans-serif');
        if ('letterSpacing' in c) c.letterSpacing = (st ? parseFloat(st.letterSpacing) / parseFloat(st.fontSize) : -.055) * size + 'px';
      };
      font(small * .66);
      var gap = small * .24, lockX = (W - small - gap - c.measureText('FutureStack').width) / 2;
      var cx0 = W / 2, cy0 = H / 2 + 30 * u0;
      var hits = [.9, 1.55, 2.25]; /* short, medium, long */
      var bars = [[[-60, 30], [-12, 30], [-36, 60], [-60, 60]], [[-60, -15], [24, -15], [0, 15], [-60, 15]],
        [[-60, -60], [60, -60], [36, -30], [-60, -30]]];
      var rest = [72, 36, 0]; /* drop that stands all three on one baseline, like a bar chart */
      var back = function (p) { return 1 + 2.7 * Math.pow(p - 1, 3) + 1.7 * Math.pow(p - 1, 2); };
      var lock = io(at(t, 3.2, 3.65), 3);
      var travel = at(t, 4.6, 5.27);
      var fx = travel * travel * (3 - 2 * travel);
      var fy = fx + .26 * fx * (1 - fx);

      /* stand upright, push one by one, level the tops, then turn back into the logo */
      function logo(T, alpha, color) {
        var turn = at(T, 2.82, 3.3), home = io(at(T, 2.82, 3.3), 3);
        var angle = Math.PI / 2 * (turn > 0 ? 1 - back(turn) : 1) + .14 * Math.sin(Math.PI * at(T, 2.7, 2.94));
        var x = mix(mix(mix(cx0, W / 2, home), lockX + small / 2, lock), tr.left + tr.width / 2, fx);
        var y = mix(mix(cy0, H / 2, home), tr.top + tr.width / 2, fy);
        var s = mix(mix(big, small, lock), tr.width, fx);
        c.save();
        c.translate(x, y); c.rotate(angle); c.scale(s / 120, s / 120);
        c.fillStyle = color;
        bars.forEach(function (bar, i) {
          if (T < hits[i] - .2) return;
          var p = at(T, hits[i] - .2, hits[i]), age = Math.max(0, T - hits[i]);
          var wob = Math.sin(age * 24) * Math.exp(-age * 9);
          var drop = p < 1 ? mix((H - cy0) / u0 + 90, rest[i], p) : rest[i] - 14 * wob;
          drop *= 1 - back(at(T, 2.48, 2.78));
          for (var g = p < 1 ? 3 : 0; g >= 0; g--) { /* speed smear while rising */
            c.globalAlpha = alpha * (g ? .2 / g : 1);
            poly(bar.map(function (q) { return [-60 + (q[0] + 60) * (1 - .16 * wob) + drop + g * 26, q[1]]; }));
          }
        });
        c.restore();
      }

      function mark(color, wordColor, dim) {
        logo(t, dim, color);
        if (t < 3.3) return;
        var wx = lockX + small + gap, cy = H / 2, size = small * .66, al = dim;
        if (target && target.text) {
          wx = mix(wx, target.text.left, fx);
          cy = mix(cy, target.text.top + target.text.height / 2, fy);
          size = mix(size, parseFloat(st.fontSize), fx);
        } else if (target !== undefined) al *= 1 - at(t, 4.55, 4.85);
        c.save();
        font(size);
        c.beginPath(); c.rect(0, cy - size * .7, W, size * 1.35); c.clip();
        c.fillStyle = wordColor; c.textBaseline = 'middle'; c.globalAlpha = al;
        var name = 'FutureStack';
        if (fx > 0) {
          // Align the canvas baseline with the header's CSS line box.
          var metrics = c.measureText(name);
          if (metrics.fontBoundingBoxAscent !== undefined) {
            cy += fx * (metrics.fontBoundingBoxAscent - metrics.fontBoundingBoxDescent) / 2;
          }
        }
        if (t >= 4) c.fillText(name, wx, cy);
        else for (var n = 0; n < name.length; n++) {
          var rise = out(at(t, 3.3 + n * .025, 3.75 + n * .025));
          if (rise > 0) c.fillText(name[n], wx + c.measureText(name.slice(0, n)).width, cy + (1 - rise) * size * 1.2);
        }
        c.restore();
      }

      function message() {
        var alpha = 1 - at(t, 4.4, 4.6);
        if (t < 3.4 || alpha <= 0) return;
        var fs = Math.max(18, Math.min(W * .065, H * .1, 42));
        c.save();
        font(fs);
        if ('letterSpacing' in c) c.letterSpacing = -.02 * fs + 'px';
        var line = MESSAGE, lx = (W - c.measureText(line).width) / 2;
        var yy = H / 2 + small / 2 + fs * 1.55, before = '';
        c.beginPath(); c.rect(0, yy - fs * .75, W, fs * 1.5); c.clip();
        c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.globalAlpha = alpha;
        line.split(' ').forEach(function (word, i) {
          var p = out(at(t, 3.4 + i * .08, 3.9 + i * .08));
          if (p > 0) c.fillText(word, lx + c.measureText(before).width, yy + (1 - p) * fs * 1.5);
          before += word + ' ';
        });
        c.restore();
      }

      /* climb, fall, get pushed: every fall starts higher, every push is stronger */
      var P = function (x, y) { return [cx0 + x * u0, cy0 + y * u0 - a * .35]; };
      function arrow() {
        var fade = 1 - at(t, 2.5, 2.75);
        if (t < .2 || fade <= 0) return;
        /* legs: start time, end time, from x, to x, from height, peak, landing height.
           The first leg only falls. Every rise after it begins with a hit from a block. */
        var legs = [[.2, .9, (-20 - cx0) / u0, -45, -150, -150, 12],
          [.95, 1.55, -45, 0, 12, -112, -24], [1.6, 2.25, 0, 45, -24, -168, -60]];
        var pos = function (T) {
          if (T < 2.3) {
            var L = legs[T >= 1.6 ? 2 : T >= .95 ? 1 : 0], p = at(T, L[0], L[1]);
            var up = Math.sqrt(L[4] - L[5]), peak = up / (up + Math.sqrt(L[6] - L[5]));
            var y = L[5] + Math.pow((p - peak) / (1 - peak), 2) * (L[6] - L[5]); /* true gravity arc */
            return P(mix(L[2], L[3], p), y);
          }
          var top = P(45, -60), far = (H + 100) * (1 - Math.pow(1 - at(T, 2.3, 2.75), 2));
          return [top[0] + .8 * far, top[1] - far];
        };
        var trace = function (from, to) {
          c.beginPath();
          for (var k = 0; k <= 48; k++) { var q = pos(mix(from, to, k / 48)); c[k ? 'lineTo' : 'moveTo'](q[0], q[1]); }
          c.stroke();
        };
        var from = Math.max(.2, t - .34), head = pos(t), tail = pos(from), prev = pos(t - .012);
        var n = hits.filter(function (h) { return t >= h; }).length;
        var falling = head[1] > prev[1] && t > .2 ? Math.min(1, (head[1] - prev[1]) / (2.5 * u0)) : 0;
        var power = (1 + .25 * n) * (1 - .4 * falling), z = a * (.75 + .25 * power);
        c.save();
        c.lineCap = 'round';
        c.globalAlpha = fade * .16; c.strokeStyle = '#fff'; c.lineWidth = 1.5; trace(.2, Math.min(t, 2.3));
        var g = c.createLinearGradient(tail[0], tail[1], head[0], head[1]);
        g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, '#fff');
        c.globalAlpha = fade * Math.min(1, power); c.strokeStyle = g; c.fillStyle = '#fff';
        c.lineWidth = Math.max(4, big * .028) * power; c.shadowColor = '#fff'; c.shadowBlur = 22 * power;
        trace(from, t);
        var mvx = head[0] - prev[0], mvy = head[1] - prev[1]; /* while held on a block, point into it */
        c.translate(head[0], head[1]); c.rotate(Math.abs(mvx) + Math.abs(mvy) < .01 ? Math.PI / 2 : Math.atan2(mvy, mvx));
        path([[z * .3, 0], [-z * 1.7, -z * .85], [-z * 1.15, 0], [-z * 1.7, z * .85]]);
        c.fill(); c.shadowBlur = 0; c.strokeStyle = INK; c.lineWidth = 2.5; c.stroke(); /* stays distinct on contact */
        c.restore();
      }

      function extras() {
        hits.forEach(function (hit, i) {
          var glow = at(t, hit - .2, hit - .08) * (1 - at(t, hit, hit + .45));
          if (glow <= 0) return;
          var px = cx0 + (i - 1) * 45 * u0, from = cy0 + (60 - 24) * u0;
          var g = c.createLinearGradient(0, from, 0, H);
          g.addColorStop(0, 'rgba(255,255,255,' + .4 * glow + ')'); g.addColorStop(1, 'rgba(255,255,255,0)');
          c.fillStyle = g; c.fillRect(px - 15 * u0, from, 30 * u0, H - from);
        });
        var base = out(at(t, .6, 1)), gone = 1 - at(t, 2.4, 2.65);
        if (base > 0 && gone > 0) { /* the chart's baseline */
          c.strokeStyle = 'rgba(255,255,255,' + .35 * gone + ')'; c.lineWidth = 1.5;
          c.beginPath(); c.moveTo(cx0 - 80 * u0, cy0 + 68 * u0); c.lineTo(cx0 + (160 * base - 80) * u0, cy0 + 68 * u0); c.stroke();
        }
        hits.forEach(function (hit, i) { /* the burst goes up with the push */
          var p = at(t, hit, hit + .34);
          if (p <= 0 || p >= 1) return;
          var px = cx0 + (i - 1) * 45 * u0, py = cy0 + (12 - 36 * i) * u0;
          c.strokeStyle = 'rgba(255,255,255,' + (1 - p) + ')'; c.lineWidth = 2 + i * .7;
          for (var j = 0; j < 7; j++) {
            var ang = -.35 - j * .41, r1 = (18 + (40 + 18 * i) * out(p)) * u0, r2 = r1 + 24 * u0 * (1 - p);
            c.beginPath(); c.moveTo(px + Math.cos(ang) * r1, py + Math.sin(ang) * r1);
            c.lineTo(px + Math.cos(ang) * r2, py + Math.sin(ang) * r2); c.stroke();
          }
        });
      }

      var sy = 0;
      hits.forEach(function (hit, i) {
        var age = t - hit;
        if (age > 0 && age < .35) sy -= [8, 12, 19][i] * Math.sin(age * 60) * Math.exp(-age * 11);
      });

      /* exit: a seam runs up the logo's angle and the screen parts along it */
      var seam = function (Y) { return lockX + small - .8 * (Y - (H - small) / 2); };
      var open = io(at(t, 4.6, 5.38), 3), K = W + H, D = open * K;
      var panels = [[[0, 0], [W, 0], [W, H], [0, H]]];
      if (open > 0) {
        var move = function (p, s) { return p.map(function (q) { return [q[0] + s * .781 * D, q[1] + s * .625 * D]; }); };
        panels = [
          move([[-K, -K], [seam(-K), -K], [seam(H + K), H + K], [-K, H + K]], -1),
          move([[seam(-K), -K], [W + K, -K], [W + K, H + K], [seam(H + K), H + K]], 1)];
        // Let the page surface show through as the panels separate.
        c.fillStyle = '#f7f8fa';
        c.globalAlpha = 1 - io(at(t, 4.86, 5.37), 2);
        c.fillRect(0, 0, W, H);
        c.globalAlpha = 1;
        mark(INK, st ? st.color : INK, target ? 1 - at(t, 5.27, 5.37) : 1 - at(t, 5.1, 5.38));
        c.globalAlpha = 1;
      }
      panels.forEach(function (panel) {
        c.save();
        c.fillStyle = INK; poly(panel); c.clip();
        c.translate(0, sy);
        mark('#fff', '#fff', 1);
        c.globalAlpha = 1;
        extras(); arrow(); message();
        c.restore();
      });

      var seamUp = out(at(t, 4.4, 4.62));
      if (seamUp > 0 && open < .4) {
        var yy = H - (H + 40) * seamUp;
        c.save();
        c.globalAlpha = 1 - open / .4; c.strokeStyle = '#fff'; c.lineWidth = 2; c.shadowColor = '#fff'; c.shadowBlur = 18;
        c.beginPath(); c.moveTo(seam(H), H); c.lineTo(seam(yy), yy); c.stroke();
        c.restore();
      }

      if (t < END) animation = requestAnimationFrame(frame); else finish(true);
    }
    frame(performance.now());
  }

  window.FutureStackIntro = { play: play };
  function autoplay() {
    var cover = document.getElementById('fs-intro-cover');
    if (!cover) return;
    cover.remove();
    try { sessionStorage.setItem('fsIntro', '1'); } catch {}
    play();
  }
  if (document.body) autoplay();
  else document.addEventListener('DOMContentLoaded', autoplay, { once: true });
})();
