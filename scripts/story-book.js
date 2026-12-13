// Pembaca buku di bahagian Sinopsis. Scan Buku dan No Book tidak terlibat.
(() => {
  const ambil = id => document.getElementById(id);
  const buka = ambil('openStoryBook');
  const buku = ambil('storyBook');
  const tutup = ambil('storyBookClose');
  const sebelum = ambil('storyBookPrev');
  const selepas = ambil('storyBookNext');
  const gambar = ambil('storyBookPage');
  const helaian = ambil('storyBookLeaf');
  const ruang = ambil('storyBookViewport');
  const status = ambil('storyBookStatus');
  const bahasa = document.documentElement.lang;
  const teks = ({
    ms: ['Buka buku cerita', 'Tutup buku', 'Halaman sebelumnya', 'Halaman seterusnya', 'Kulit buku', 'Halaman', 'Gambar halaman gagal dimuatkan. Cuba sekali lagi.'],
    en: ['Open the storybook', 'Close book', 'Previous page', 'Next page', 'Cover', 'Page', 'The page could not load. Please try again.'],
    dsn: ['Buka buku sorita', 'Tutup buku', 'Halaman mantad', 'Halaman sumambung', 'Kulit buku', 'Halaman', 'Gambal halaman au nokomuat. Cuba vagu.']
  })[bahasa] || ['Open the storybook', 'Close book', 'Previous page', 'Next page', 'Cover', 'Page', 'The page could not load. Please try again.'];

  ambil('storyBookOpenLabel').textContent = teks[0];
  buka.setAttribute('aria-label', teks[0]);
  tutup.setAttribute('aria-label', teks[1]);
  sebelum.setAttribute('aria-label', teks[2]);
  selepas.setAttribute('aria-label', teks[3]);
  const muka = [buka.querySelector('img').getAttribute('src'), ...window.NUNUK_CONFIG.pages.map(p => p.thumb)];
  const akhir = muka.length - 1;
  let nombor = 0, sedangSelak = false, animasi, sentuh, sesi = 0;

  function papar(n) {
    nombor = n;
    gambar.src = muka[n];
    gambar.alt = n === 0 ? 'Legenda Nunuk Ragang — ' + teks[4] : teks[5] + ' ' + n;
    status.textContent = n === 0 ? teks[4] : `${teks[5]} ${n} / ${akhir}`;
    sebelum.disabled = n === 0;
    selepas.disabled = n === akhir;
  }

  async function selak(arah) {
    const sasaran = nombor + arah;
    if (!buku.open || sedangSelak || sasaran < 0 || sasaran > akhir) return;
    sedangSelak = true;
    const kaliIni = sesi;
    const lama = gambar.src;
    try {
      const calon = new Image();
      calon.src = muka[sasaran];
      await calon.decode();
      if (sesi !== kaliIni || !buku.open) return;
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
        const maju = arah === 1;
        helaian.src = maju ? lama : calon.src;
        if (maju) gambar.src = calon.src;
        helaian.hidden = false;
        const bingkai = [{transform:'rotateY(0)'}, {transform:'rotateY(-100deg)'}];
        animasi = helaian.animate(maju ? bingkai : bingkai.slice().reverse(), {duration:360,easing:'ease-in-out',fill:'forwards'});
        await animasi.finished;
      }
      if (sesi === kaliIni && buku.open) papar(sasaran);
    } catch (_) {
      if (sesi === kaliIni && buku.open) { gambar.src = lama; status.textContent = teks[6]; }
    } finally {
      if (sesi === kaliIni) {
        helaian.hidden = true;
        animasi?.cancel();
        animasi = null;
        sedangSelak = false;
      }
    }
  }

  buka.addEventListener('click', () => {
    if (buku.open) return;
    papar(1);
    buku.showModal();
  });
  tutup.addEventListener('click', () => buku.close());
  buku.addEventListener('close', () => {
    sesi++;
    animasi?.cancel();
    animasi = sentuh = null;
    helaian.hidden = true;
    sedangSelak = false;
    buka.focus({preventScroll:true});
  });
  sebelum.addEventListener('click', () => selak(-1));
  selepas.addEventListener('click', () => selak(1));
  buku.addEventListener('keydown', e => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    e.stopPropagation();
    selak(e.key === 'ArrowRight' ? 1 : -1);
  });
  ruang.addEventListener('touchstart', e => {
    sentuh = e.touches.length === 1 ? [e.touches[0].clientX, e.touches[0].clientY] : null;
  }, {passive:true});
  ruang.addEventListener('touchend', e => {
    if (!sentuh) return;
    const [x,y] = sentuh;
    sentuh = null;
    const jari = e.changedTouches[0];
    const beza = jari.clientX - x;
    if (Math.abs(beza) > 50 && Math.abs(beza) > Math.abs(jari.clientY-y)*1.4) selak(beza < 0 ? 1 : -1);
  }, {passive:true});
  ruang.addEventListener('touchcancel', () => { sentuh = null; }, {passive:true});
})();
