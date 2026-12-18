(() => {
  // ===== EDIT PESAN AKHIR DI SINI (satu string = satu baris) =====
  const FINAL_MESSAGE = ["Thank you for being here. \u2661", "Merry Christmas!"];
  // ===============================================================

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s) => document.querySelector(s);
  const wait = (ms) => new Promise((r) => setTimeout(r, reduce ? 0 : ms));
  const env = $('#envelope'), scene = $('#scene1'), letter = $('#letter');
  const gift = $('#gift'), final = $('#finalMsg');
  const toast = $('#nudgeToast'), modal = $('#nudgeModal');
  const closeNudge = $('#closeNudge');
  const nudgeImage = $('#nudgeModal .photo-popup-frame img');
  const likeModal = $('#likeModal'), likeYes = $('#likeYes'), likeNo = $('#likeNo');
  const closeLike = $('#closeLike');
  let reminderTimers = [];

  if (!env || !scene || !letter || !gift || !final || !$('.lights') || !$('.deco')) {
    console.error('Christmas Letter: elemen penting tidak ditemukan. Periksa index.html.');
    return;
  }

  final.innerHTML = FINAL_MESSAGE.map((t, i) => `<p class="${i ? 'big' : ''}">${t}</p>`).join('');

  const lights = $('.lights');
  for (let i = 0; i < 14; i++) { const b = document.createElement('i'); b.style.setProperty('--i', i); lights.append(b); }

  const deco = $('.deco');
  // Gentle snowfall starts only after the letter is revealed.
  for (let i = 0; i < 34; i++) {
    const flake = document.createElement('i');
    flake.className = 'snowflake';
    flake.style.cssText = `left:${Math.random()*100}%;--fall:${8+Math.random()*12}s;--delay:${-Math.random()*18}s;--drift:${-35+Math.random()*70}px;--size:${2+Math.random()*4}px`;
    deco.append(flake);
  }
  for (let i = 0; i < 16; i++) {
    const s = document.createElement('b');
    s.className = 'sp'; s.textContent = '\u2726';
    const left = Math.random() < .5 ? 1 + Math.random() * 7 : 92 + Math.random() * 7;
    s.style.cssText = `left:${left}%;top:${16 + Math.random() * 78}%;--d:${(Math.random() * 3).toFixed(2)}s;font-size:${10 + Math.random() * 10}px`;
    deco.append(s);
  }

  const clearReminders = () => {
    reminderTimers.forEach(clearTimeout);
    reminderTimers = [];
    toast?.classList.remove('show');
    modal?.classList.remove('show');
  };
  const startReminders = () => {
    reminderTimers.push(setTimeout(() => {
      if (env.dataset.open) return;
      toast?.classList.add('show');
      reminderTimers.push(setTimeout(() => {
        if (!env.dataset.open) {
          if (nudgeImage && !nudgeImage.getAttribute('src')) {
            nudgeImage.src = nudgeImage.dataset.src;
          }
          modal?.classList.add('show');
        }
      }, 5000));
    }, 30000));
  };
  const openLetter = async () => {
    if (env.dataset.open) return;
    env.dataset.open = 1;
    clearReminders();
    env.classList.remove('nudge');
    env.classList.add('opening'); await wait(1000);   // flap membuka, segel memudar
    env.classList.add('pull');    await wait(1400);   // kertas ditarik keluar
    env.classList.add('zoom'); scene.classList.add('fade'); await wait(600); // mendekat ke penonton
    letter.classList.add('on'); letter.removeAttribute('aria-hidden');
    // Load gallery photos only after the recipient opens the letter.
    document.querySelectorAll('.gallery img[data-src]').forEach((img) => {
      img.src = img.dataset.src;
      img.removeAttribute('data-src');
    });
    await wait(1200);
    for (const s of ['garland', 'bows', 'lights', 'tree', 'orn', 'sparkle']) {
      letter.classList.add('s-' + s);
      await wait(s === 'lights' ? 2200 : s === 'tree' ? 1800 : 900);
    }
  };
  env.addEventListener('click', openLetter);
  closeNudge?.addEventListener('click', () => modal?.classList.remove('show'));
  modal?.addEventListener('click', (e) => { if (e.target === modal) modal.classList.remove('show'); });
  startReminders();
  const nudgeLoop = setInterval(() => {
    if (env.dataset.open) { clearInterval(nudgeLoop); return; }
    env.classList.remove('nudge');
    void env.offsetWidth;
    env.classList.add('nudge');
  }, 5000);

  const io = 'IntersectionObserver' in window
    ? new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { root: $('.scroll'), threshold: .25 })
    : null;
  document.querySelectorAll('[data-reveal]').forEach((el) => io ? io.observe(el) : el.classList.add('in'));

  gift.addEventListener('click', async (event) => {
    event.preventDefault();
    if (gift.classList.contains('open')) return;
    gift.classList.add('untie'); await wait(800);     // pita terurai
    gift.classList.add('open');                       // tutup kotak terbuka
    const zone = $('#giftZone');
    for (let i = 0; i < 18; i++) {
      const s = document.createElement('b');
      s.className = 'burst'; s.textContent = '\u2726';
      const a = (i / 18) * Math.PI * 2, d = 70 + Math.random() * 90;
      s.style.cssText = `--x:${Math.cos(a) * d}px;--y:${Math.sin(a) * d - 40}px;font-size:${10 + Math.random() * 12}px`;
      zone.append(s); setTimeout(() => s.remove(), 1500);
    }
    await wait(700);
    final.classList.add('show');
    final.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
    await wait(5000);
    likeModal?.classList.add('show');
    likeModal?.setAttribute('aria-hidden', 'false');
  });

  let yesScale = 1;
  likeNo?.addEventListener('click', () => {
    yesScale = Math.min(yesScale + 0.28, 3.4);
    if (likeYes) {
      likeYes.style.transform = `scale(${yesScale})`;
      likeYes.style.fontSize = `${1 + (yesScale - 1) * 0.22}rem`;
    }
  });
  likeYes?.addEventListener('click', () => {
    likeModal?.classList.remove('show');
    likeModal?.setAttribute('aria-hidden', 'true');
    if (final) final.innerHTML = "<p class='big'>I knew you would. ♡</p>";
  });
  closeLike?.addEventListener('click', () => { likeModal?.classList.remove('show'); likeModal?.setAttribute('aria-hidden', 'true'); });
  likeModal?.addEventListener('click', (e) => {
    if (e.target === likeModal) { likeModal.classList.remove('show'); likeModal.setAttribute('aria-hidden', 'true'); }
  });
})();