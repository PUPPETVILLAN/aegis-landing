/* Aegis Core — a lightweight canvas particle field.
   No WebGL, no dependencies. Points are projected in 3D and sorted visually
   by depth; orbit rings add structure; pointer and scroll feed the rotation. */
(function () {
  'use strict';

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

  function CoreField(canvas, options) {
    if (!canvas) return;
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.opts = Object.assign({
      count: 560,
      radius: 0.37,
      speed: 0.22,
      colorA: '#8ea2ff',
      colorB: '#55d6c2',
      glowA: 'rgba(78, 100, 255, .32)',
      glowB: 'rgba(42, 190, 166, .2)',
      rings: true,
      mesh: true,
      pointer: true
    }, options || {});
    this.dpr = Math.min(2, window.devicePixelRatio || 1);
    this.w = 0;
    this.h = 0;
    this.cx = 0;
    this.cy = 0;
    this.baseRx = -0.2;
    this.baseRy = 0.35;
    this.rx = this.baseRx;
    this.ry = this.baseRy;
    this.pointerX = 0;
    this.pointerY = 0;
    this.progress = 0;
    this.spin = 0;
    this.last = 0;
    this.raf = null;
    this.visible = true;
    this.points = [];
    this.ringPoints = [];
    this.meshPoints = [];
    this.initPoints();
    this.resize();
    this.observe();
    if (this.opts.pointer) this.bindPointer();
    if (reduce || !('requestAnimationFrame' in window)) {
      this.render();
    } else {
      this.start();
    }
  }

  CoreField.prototype.initPoints = function () {
    var count = this.opts.count;
    var i, y, r, theta, phi = Math.PI * (3 - Math.sqrt(5));
    for (i = 0; i < count; i++) {
      y = 1 - (i / (count - 1)) * 2;
      r = Math.sqrt(Math.max(0, 1 - y * y));
      theta = phi * i;
      this.points.push({
        x: Math.cos(theta) * r,
        y: y,
        z: Math.sin(theta) * r,
        s: 0.7 + Math.random() * 1.4,
        hot: Math.random() > 0.82
      });
    }
    if (this.opts.mesh) {
      var lat, lon, j, a, angle, rr, loop;
      for (lat = -60; lat <= 60; lat += 30) {
        angle = lat * Math.PI / 180;
        rr = Math.cos(angle);
        loop = [];
        for (j = 0; j <= 88; j++) {
          a = (j / 88) * Math.PI * 2;
          loop.push({ x: Math.cos(a) * rr, y: Math.sin(angle), z: Math.sin(a) * rr });
        }
        this.meshPoints.push(loop);
      }
      for (lon = 0; lon < 8; lon++) {
        angle = (lon / 8) * Math.PI;
        loop = [];
        for (j = 0; j <= 88; j++) {
          a = (j / 88) * Math.PI * 2;
          loop.push({
            x: Math.cos(a) * Math.cos(angle),
            y: Math.sin(a),
            z: Math.cos(a) * Math.sin(angle)
          });
        }
        this.meshPoints.push(loop);
      }
    }
    if (this.opts.rings) {
      var ring, radius, ringData;
      for (ring = 0; ring < 2; ring++) {
        ringData = [];
        radius = 1.16 + ring * 0.13;
        for (var k = 0; k <= 100; k++) {
          a = (k / 100) * Math.PI * 2;
          if (ring === 0) {
            ringData.push({ x: Math.cos(a) * radius, y: Math.sin(a) * radius * 0.42, z: 0 });
          } else {
            ringData.push({ x: Math.cos(a) * radius, y: 0, z: Math.sin(a) * radius });
          }
        }
        this.ringPoints.push(ringData);
      }
    }
  };

  CoreField.prototype.resize = function () {
    var rect = this.canvas.getBoundingClientRect();
    var w = Math.max(1, Math.round(rect.width));
    var h = Math.max(1, Math.round(rect.height));
    if (w === this.w && h === this.h) return;
    this.w = w;
    this.h = h;
    this.canvas.width = Math.round(w * this.dpr);
    this.canvas.height = Math.round(h * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    this.cx = w / 2;
    this.cy = h * 0.48;
    if (reduce) this.render();
  };

  CoreField.prototype.observe = function () {
    if (!('IntersectionObserver' in window)) return;
    var self = this;
    this.io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        self.visible = entry.isIntersecting;
        if (self.visible && !reduce) self.start();
        else if (!self.visible) self.stop();
      });
    }, { rootMargin: '140px' });
    this.io.observe(this.canvas);
    if ('ResizeObserver' in window) {
      this.ro = new ResizeObserver(function () { self.resize(); });
      this.ro.observe(this.canvas);
    } else {
      window.addEventListener('resize', function () { self.resize(); });
    }
  };

  CoreField.prototype.bindPointer = function () {
    var self = this;
    var target = this.canvas.parentElement || this.canvas;
    target.addEventListener('pointermove', function (ev) {
      var r = target.getBoundingClientRect();
      self.pointerX = clamp((ev.clientX - r.left) / r.width - 0.5, -0.5, 0.5) * 2;
      self.pointerY = clamp((ev.clientY - r.top) / r.height - 0.5, -0.5, 0.5) * 2;
    }, { passive: true });
    target.addEventListener('pointerleave', function () {
      self.pointerX = 0;
      self.pointerY = 0;
    });
  };

  CoreField.prototype.setProgress = function (p) {
    this.progress = clamp(p, 0, 1);
    if (reduce) this.render();
  };

  CoreField.prototype.start = function () {
    if (this.raf || reduce) return;
    this.last = 0;
    var self = this;
    function loop(ts) {
      if (!self.raf) return;
      var dt = self.last ? Math.min(0.05, (ts - self.last) / 1000) : 0.016;
      self.last = ts;
      self.spin += dt * self.opts.speed;
      var targetRx = self.baseRx + self.pointerY * 0.4 + self.progress * 0.45;
      var targetRy = self.baseRy + self.spin + self.pointerX * 0.65 + self.progress * 1.6;
      self.rx += (targetRx - self.rx) * 0.055;
      self.ry += (targetRy - self.ry) * 0.055;
      self.render();
      self.raf = requestAnimationFrame(loop);
    }
    this.raf = requestAnimationFrame(loop);
  };

  CoreField.prototype.stop = function () {
    if (this.raf) {
      cancelAnimationFrame(this.raf);
      this.raf = null;
    }
  };

  CoreField.prototype.project = function (p, scale, scaleZ) {
    var cy = Math.cos(this.ry), sy = Math.sin(this.ry);
    var cx = Math.cos(this.rx), sx = Math.sin(this.rx);
    var x1 = p.x * cy + p.z * sy;
    var z1 = -p.x * sy + p.z * cy;
    var y1 = p.y * cx - z1 * sx;
    var z2 = p.y * sx + z1 * cx;
    var persp = 2.7 / (2.7 - z2 * 0.92);
    return {
      x: this.cx + x1 * scale * persp,
      y: this.cy + y1 * scale * persp,
      z: z2,
      a: 0.13 + ((z2 + 1) / 2) * 0.72,
      s: (0.65 + ((z2 + 1) / 2) * 1.55) * persp
    };
  };

  CoreField.prototype.render = function () {
    if (!this.ctx || this.w < 2 || this.h < 2) return;
    var ctx = this.ctx;
    var w = this.w, h = this.h;
    var scale = Math.min(w, h) * this.opts.radius * (1 + this.progress * 0.07);
    ctx.clearRect(0, 0, w, h);

    var glow = ctx.createRadialGradient(this.cx, this.cy, scale * 0.15, this.cx, this.cy, scale * 2.1);
    glow.addColorStop(0, this.opts.glowA);
    glow.addColorStop(0.46, this.opts.glowB);
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);

    if (this.opts.mesh) {
      for (var m = 0; m < this.meshPoints.length; m++) {
        var mesh = this.meshPoints[m];
        ctx.beginPath();
        for (var mi = 0; mi < mesh.length; mi++) {
          var mp = this.project(mesh[mi], scale);
          if (mi === 0) ctx.moveTo(mp.x, mp.y);
          else ctx.lineTo(mp.x, mp.y);
        }
        ctx.strokeStyle = m % 2 ? 'rgba(85,214,194,.045)' : 'rgba(142,162,255,.06)';
        ctx.lineWidth = 0.55;
        ctx.stroke();
      }
    }

    if (this.opts.rings) {
      for (var r = 0; r < this.ringPoints.length; r++) {
        var pts = this.ringPoints[r];
        ctx.beginPath();
        for (var j = 0; j < pts.length; j++) {
          var q = this.project(pts[j], scale);
          if (j === 0) ctx.moveTo(q.x, q.y);
          else ctx.lineTo(q.x, q.y);
        }
        ctx.strokeStyle = r === 0 ? 'rgba(142,162,255,.13)' : 'rgba(85,214,194,.1)';
        ctx.lineWidth = 0.8;
        ctx.stroke();
      }
    }

    var projected = [];
    for (var i = 0; i < this.points.length; i++) {
      var p = this.points[i];
      var out = this.project(p, scale);
      out.color = p.hot ? this.opts.colorB : this.opts.colorA;
      out.size = p.s;
      projected.push(out);
    }
    projected.sort(function (a, b) { return a.z - b.z; });

    for (var k = 0; k < projected.length; k++) {
      var pt = projected[k];
      ctx.globalAlpha = pt.a;
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, Math.max(0.45, pt.size * 0.72), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    var core = ctx.createRadialGradient(this.cx, this.cy, 0, this.cx, this.cy, scale * 0.52);
    core.addColorStop(0, 'rgba(244,241,233,.11)');
    core.addColorStop(0.32, 'rgba(142,162,255,.1)');
    core.addColorStop(1, 'rgba(142,162,255,0)');
    ctx.fillStyle = core;
    ctx.beginPath();
    ctx.arc(this.cx, this.cy, scale * 0.52, 0, Math.PI * 2);
    ctx.fill();
  };

  window.CoreField = CoreField;
})();
