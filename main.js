(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* loader */
  const start = () => {
    $('#loader')?.classList.add('hide');
    document.body.classList.add('ready');
  };
  if (!$('#loader') || document.documentElement.classList.contains('no-loader')) start();
  else {
    addEventListener('load', () => setTimeout(start, reduce ? 0 : 1700));
    setTimeout(start, 4000);
  }

  /* header, progress, fab */
  const header = $('#header'), bar = $('.progress'), fab = $('.fab');
  const onScroll = () => {
    const y = scrollY, h = document.documentElement.scrollHeight - innerHeight;
    header.classList.toggle('solid', y > 40);
    bar.style.transform = `scaleX(${h > 0 ? y / h : 0})`;
    fab?.classList.toggle('show', y > innerHeight * .8);
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* mobile menu */
  const burger = $('#burger'), menu = $('#menu');
  burger.addEventListener('click', () => {
    const o = menu.classList.toggle('open');
    burger.setAttribute('aria-expanded', o);
    header.classList.toggle('menu-open', o);
    document.body.style.overflow = o ? 'hidden' : '';
  });
  $$('#menu a').forEach(a => a.addEventListener('click', () => {
    menu.classList.remove('open'); header.classList.remove('menu-open'); burger.setAttribute('aria-expanded', false); document.body.style.overflow = ''; onScroll();
  }));

  /* 좁은 화면에서 현재 탭이 보이도록 탭 줄만 가로로 이동 */
  const tab = $('.tabs [aria-current]');
  if (tab) tab.parentNode.scrollLeft = tab.offsetLeft - (tab.parentNode.clientWidth - tab.offsetWidth) / 2;

  /* reveal + counters */
  const countUp = el => {
    const to = +el.dataset.count, suf = el.dataset.suffix || '', t0 = performance.now(), d = 1600;
    const tick = t => {
      const p = Math.min((t - t0) / d, 1), e = 1 - Math.pow(1 - p, 4);
      el.textContent = Math.round(to * e) + suf;
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in');
    $$('[data-count]', e.target).forEach(countUp);
    if (e.target.classList.contains('timer')) startTimer();
    io.unobserve(e.target);
  }), { threshold: .15, rootMargin: '0px 0px -6% 0px' });
  $$('.reveal,.reveal-left').forEach(el => io.observe(el));

  /* magnetic buttons */
  if (fine && !reduce) $$('.magnetic').forEach(b => {
    b.addEventListener('pointermove', e => {
      const r = b.getBoundingClientRect();
      b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .18}px,${(e.clientY - r.top - r.height / 2) * .28}px)`;
    });
    b.addEventListener('pointerleave', () => b.style.transform = '');
  });

  /* card tilt */
  if (fine && !reduce) $$('.tilt').forEach(c => {
    c.addEventListener('pointermove', e => {
      const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      c.style.transform = `perspective(900px) rotateX(${(.5 - y) * 10}deg) rotateY(${(x - .5) * 12}deg) translateY(-6px)`;
    });
    c.addEventListener('pointerleave', () => c.style.transform = '');
  });

  /* home hero */
  if ($('#hero')) {
    /* hero monitor parallax */
    const mon = $('.monitor');
    if (fine && !reduce) $('#hero').addEventListener('pointermove', e => {
      const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5;
      mon.style.transform = `rotateY(${-8 + x * 10}deg) rotateX(${4 - y * 8}deg)`;
    });

    /* particles */
    const cv = $('#particles'), ctx = cv.getContext('2d');
    let W, H, P = [];
    const mouse = { x: -999, y: -999 };
    const size = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      P = Array.from({ length: Math.min(70, Math.floor(W / 20)) }, () => ({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35, r: Math.random() * 1.6 + .6 }));
    };
    size(); addEventListener('resize', size);
    $('#hero').addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; });
    let visible = true;
    new IntersectionObserver(([e]) => visible = e.isIntersecting).observe($('#hero'));
    const loop = () => {
      requestAnimationFrame(loop);
      if (!visible || reduce) return;
      ctx.clearRect(0, 0, W, H);
      for (const p of P) {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > W) p.vx *= -1; if (p.y < 0 || p.y > H) p.vy *= -1;
        const dx = p.x - mouse.x, dy = p.y - mouse.y, d = Math.hypot(dx, dy);
        if (d < 140) { p.x += dx / d * 1.2; p.y += dy / d * 1.2; }
        ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill();
      }
      for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) {
        const d = Math.hypot(P[i].x - P[j].x, P[i].y - P[j].y);
        if (d < 120) { ctx.strokeStyle = `rgba(255,120,140,${(1 - d / 120) * .3})`; ctx.beginPath(); ctx.moveTo(P[i].x, P[i].y); ctx.lineTo(P[j].x, P[j].y); ctx.stroke(); }
      }
    };
    loop();

    /* BPM jitter */
    const bpm = $('#bpm');
    setInterval(() => bpm.textContent = 108 + Math.floor(Math.random() * 6), 1200);
  }

  /* mode tabs */
  const sw = $('.switch');
  const setTab = t => {
    $$('.switch button').forEach(b => b.classList.toggle('on', b.dataset.tab === t));
    sw.classList.toggle('right', t === 'dispatch');
    $$('.panel').forEach(p => p.classList.toggle('on', p.dataset.panel === t));
  };
  $$('.switch button').forEach(b => b.addEventListener('click', () => setTab(b.dataset.tab)));

  /* golden time timer */
  let timerStarted = false;
  function startTimer() {
    if (timerStarted) return; timerStarted = true;
    $('.timer').classList.add('go');
    const el = $('#tcount'), t0 = performance.now();
    const tick = t => { const p = Math.min((t - t0) / 3500, 1); el.textContent = Math.round(p * 4); if (p < 1) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  }

  /* apply form */
  const form = $('#applyForm');
  if (form) {
    const syncMode = () => {
      const m = form.mode.value, d = m === 'dispatch';
      form.addr.required = d;
      form.addr.disabled = !d;
      if (!d) form.addr.closest('.f').classList.remove('bad');
      form.addr.nextElementSibling.textContent = d ? '교육 장소 주소 *' : '교육 장소 주소 (출강교육 선택 시 입력)';
    };
    $$('input[name=mode]').forEach(r => r.addEventListener('change', syncMode));
    /* apply.html?mode=dispatch 처럼 들어오면 교육 방식을 미리 선택 */
    const want = new URLSearchParams(location.search).get('mode');
    if (want === 'visit' || want === 'dispatch') form.mode.value = want;
    syncMode();

    form.addEventListener('submit', e => {
      e.preventDefault();
      $$('.bad', form).forEach(x => x.classList.remove('bad'));
      let first = null;
      $$('[required]', form).forEach(i => {
        const ok = i.type === 'checkbox' ? i.checked : i.value.trim() && i.checkValidity();
        if (!ok) { const w = i.closest('.f,.agree'); w.classList.add('bad'); first ||= i; }
      });
      const err = $('#formErr');
      if (first) { err.textContent = '필수 항목을 확인해 주세요.'; first.focus(); return; }
      err.textContent = '';
      const data = Object.fromEntries(new FormData(form));
      const now = new Date(), p = n => String(n).padStart(2, '0');
      const no = `BR-${now.getFullYear()}${p(now.getMonth() + 1)}${p(now.getDate())}-${Math.floor(1000 + Math.random() * 9000)}`;
      try {
        const list = JSON.parse(localStorage.getItem('barun_apps') || '[]');
        list.push({ no, status: '접수', createdAt: now.toISOString(), ...data });
        localStorage.setItem('barun_apps', JSON.stringify(list));
      } catch (_) {}
      $('#rcpt').textContent = no;
      $('#done').hidden = false;
      form.reset(); syncMode();
    });
    $('#doneClose').addEventListener('click', () => $('#done').hidden = true);
  }

  /* calendar (sample confirmed events) */
  if ($('#calDays')) {
    const base = new Date();
    const ev = [
      [3, 'visit', '방문교육 · ○○기업'], [9, 'dispatch', '출강 · △△어린이집'], [14, 'visit', '방문교육 · □□학교'],
      [21, 'dispatch', '출강 · ◇◇요양원'], [27, 'visit', '방문교육 · ☆☆센터']
    ];
    let cur = new Date(base.getFullYear(), base.getMonth(), 1);
    const renderCal = () => {
      const y = cur.getFullYear(), m = cur.getMonth();
      $('#calTitle').textContent = `${y}년 ${m + 1}월`;
      const first = new Date(y, m, 1).getDay(), last = new Date(y, m + 1, 0).getDate();
      let html = '';
      for (let i = 0; i < first; i++) html += '<span class="blank"></span>';
      for (let d = 1; d <= last; d++) {
        const e = ev.find(x => x[0] === d), t = base.getFullYear() === y && base.getMonth() === m && base.getDate() === d;
        html += `<span class="d${t ? ' today' : ''}${e ? ' ev ' + e[1] : ''}" style="--i:${d}"${e ? ` data-t="${e[2]}"` : ''}>${d}</span>`;
      }
      html += '<span class="blank"></span>'.repeat(42 - first - last); /* 항상 6주로 그려 달을 넘겨도 높이가 같음 */
      $('#calDays').innerHTML = html;
      /* 휴대폰·태블릿: 마우스를 올릴 수 없으므로 일정을 목록으로도 표시 */
      $('#calList').innerHTML = ev.map(([d, type, t]) => `<li><i class="l-${type}"></i><b>${m + 1}월 ${d}일</b>${t}</li>`).join('');
    };
    $('#prevM').onclick = () => { cur.setMonth(cur.getMonth() - 1); renderCal(); };
    $('#nextM').onclick = () => { cur.setMonth(cur.getMonth() + 1); renderCal(); };
    renderCal();
  }

  /* courses.html#cpr 등: 선택한 과정 카드 강조 (스크롤 이동 없음) */
  const pick = () => $$('[data-course]').forEach(c => c.classList.toggle('picked', c.dataset.course === location.hash.slice(1)));
  addEventListener('hashchange', pick); pick();
})();
