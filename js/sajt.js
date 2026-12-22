'use strict';

const nadji = (selektor) => document.querySelector(selektor);
const mirno = matchMedia('(prefers-reduced-motion: reduce)');
const meni = nadji('.meni');
const mobilni = nadji('#mobilni');
const izbor = nadji('.izbor');
let tajmerPoruke;

function poruka(tekst) {
  clearTimeout(tajmerPoruke);
  nadji('#poruka').textContent = tekst;
  tajmerPoruke = setTimeout(() => nadji('#poruka').textContent = '', 3600);
}

function prikaziMeni(otvori) {
  mobilni.hidden = !otvori;
  meni.setAttribute('aria-expanded', String(otvori));
  meni.setAttribute('aria-label', otvori ? 'Zatvori meni' : 'Otvori meni');
}
meni.onclick = () => prikaziMeni(mobilni.hidden);
document.addEventListener('click', (e) => {
  if (!izbor.contains(e.target)) izbor.open = false;
  if (!meni.contains(e.target)) prikaziMeni(false);
});
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  if (!mobilni.hidden) { prikaziMeni(false); meni.focus(); }
  if (izbor.open) { izbor.open = false; izbor.querySelector('summary').focus(); }
});
document.querySelectorAll('dialog').forEach(prozor => {
  prozor.querySelector('[data-close]').onclick = () => prozor.close();
  prozor.onclick = e => { if (e.target === prozor) prozor.close(); };
});

// Ni video ni muzika se ne pokreću pre interakcije posetioca.
const zvuk = nadji('.zvuk');
const muzika = nadji('#muzika');
muzika.volume = 0.55;
function ukljuci() {
  muzika.play().catch(e => {
    if (e.name !== 'AbortError') poruka('Muzika nije dostupna u ovom pregledaču.');
  });
}
zvuk.onclick = () => muzika.paused ? ukljuci() : muzika.pause();
function statusZvuka() {
  zvuk.setAttribute('aria-pressed', String(!muzika.paused));
  zvuk.title = muzika.paused ? 'Uključi muziku' : 'Isključi muziku';
}
muzika.onplay = muzika.onpause = statusZvuka;
const bioskop = nadji('#bioskop');
if (bioskop) {
  const film = nadji('video');
  let nastavi = false;
  nadji('[data-film]').onclick = () => {
    nastavi = !muzika.paused;
    muzika.pause();
    bioskop.showModal();
    film.currentTime = 0;
    film.play().catch(() => { /* Ručno pokretanje preko kontrola video-plejera. */ });
  };
  bioskop.onclose = () => {
    film.pause();
    if (nastavi) ukljuci();
  };
}

// Klizač direktno upravlja mešanjem dva sloja. Dugmad animiraju do kraja skale.
const hero = nadji('.hero');
if (hero) {
  const sat = nadji('#sat');
  let prelaz;
  function osvetli(vrednost) {
    sat.value = Math.round(vrednost);
    hero.style.setProperty('--t', sat.value / 100);
    hero.classList.toggle('tamno', sat.valueAsNumber >= 52);
    sat.setAttribute('aria-valuetext', sat.value == 0 ? 'Dan' :
      sat.value == 100 ? 'Noć' : 'Prelaz u noć, ' + sat.value + '%');
  }
  osvetli(sat.valueAsNumber);
  sat.onpointerdown = () => cancelAnimationFrame(prelaz);
  sat.oninput = () => { cancelAnimationFrame(prelaz); osvetli(sat.valueAsNumber); };
  document.querySelectorAll('[data-sat]').forEach(dugme => {
    dugme.onclick = () => {
      cancelAnimationFrame(prelaz);
      const od = sat.valueAsNumber, doKraja = Number(dugme.dataset.sat);
      const pocetak = performance.now();
      function korak(vreme) {
        const t = mirno.matches ? 1 : Math.min(1, Math.max(0, vreme - pocetak) / 900);
        osvetli(od + (doKraja - od) * t * t * (3 - 2 * t));
        if (t < 1) prelaz = requestAnimationFrame(korak);
      }
      prelaz = requestAnimationFrame(korak);
    };
  });

  // Dva plana svetlosnih čestica, sa različitim brzinama i dubinom.
  const platno = nadji('#sjaj');
  const ctx = platno.getContext('2d');
  const cestice = Array.from({length:78}, () => ({
    x: Math.random(), y: Math.random(), z: Math.random(), faza: Math.random() * 6.28
  }));
  const velicina = new ResizeObserver(() => {
    platno.width = platno.clientWidth;
    platno.height = platno.clientHeight;
  });
  velicina.observe(platno);
  let kadar, poslednji = -100, vidljivo = false;
  function sjaj(ms) {
    kadar = requestAnimationFrame(sjaj);
    if (ms - poslednji < 33) return;
    poslednji = ms;
    const t = ms / 1000, w = platno.width, h = platno.height;
    ctx.clearRect(0, 0, w, h);
    for (const c of cestice) {
      const x = w * (.32 + .7 * c.x) + 16 * Math.sin(.5 * t + c.faza);
      const y = h * (1 - (c.y + t * (.007 + .019 * c.z)) % 1);
      const r = .55 + c.z * c.z * 2.1;
      const intenzitet = .26 + .48 * Math.sin(c.faza + t * c.z) ** 2;
      ctx.globalAlpha = intenzitet * (c.z > .85 ? .36 : .95);
      ctx.fillStyle = '#fff8db';
      ctx.beginPath();
      ctx.arc(x, y, c.z > .85 ? r * 1.8 : r, 0, 2 * Math.PI);
      ctx.fill();
    }
  }
  function proveri() {
    cancelAnimationFrame(kadar);
    if (vidljivo && !mirno.matches && !document.hidden && !bioskop.open) {
      kadar = requestAnimationFrame(sjaj);
    } else ctx.clearRect(0, 0, platno.width, platno.height);
  }
  new IntersectionObserver(([stavka]) => { vidljivo = stavka.isIntersecting; proveri(); }).observe(hero);
  mirno.addEventListener('change', proveri);
  document.addEventListener('visibilitychange', proveri);
  new MutationObserver(proveri).observe(bioskop, {attributes:true, attributeFilter:['open']});
}

// Velike fotografije se čitaju tek kad se zatraže u galeriji.
const galerija = nadji('#galerija');
if (galerija) {
  const parfemi = [...document.querySelectorAll('.parfem')];
  const velika = nadji('#velika');
  let indeks = 0, dodir;
  function prikazi(i) {
    indeks = (i + parfemi.length) % parfemi.length;
    const parfem = parfemi[indeks];
    velika.src = 'slike/' + parfem.dataset.slika + '.webp';
    velika.alt = parfem.querySelector('h2').textContent;
    nadji('#ime').textContent = velika.alt;
    nadji('#broj').textContent = (indeks + 1) + ' / ' + parfemi.length;
  }
  parfemi.forEach((parfem, i) => {
    const foto = parfem.querySelector('button');
    foto.onclick = () => { prikazi(i); galerija.showModal(); };
    foto.onpointermove = e => {
      if (mirno.matches || e.pointerType !== 'mouse') return;
      const okvir = foto.getBoundingClientRect();
      const x = (e.clientX - okvir.left) / okvir.width, y = (e.clientY - okvir.top) / okvir.height;
      foto.style.setProperty('--rx', (0.5 - y) * 7 + 'deg');
      foto.style.setProperty('--ry', (x - 0.5) * 7 + 'deg');
      foto.style.setProperty('--x', x * 100 + '%');
      foto.style.setProperty('--y', y * 100 + '%');
    };
    foto.onpointerleave = () => foto.removeAttribute('style');
  });
  galerija.querySelectorAll('[data-korak]').forEach(b => {
    b.onclick = () => prikazi(indeks + Number(b.dataset.korak));
  });
  galerija.onkeydown = e => {
    if (e.key === 'ArrowRight') prikazi(indeks + 1);
    if (e.key === 'ArrowLeft') prikazi(indeks - 1);
  };
  velika.addEventListener('touchstart', e => {
    dodir = e.touches.length === 1 ? e.touches[0] : null;
  }, {passive: true});
  velika.addEventListener('touchend', e => {
    if (!dodir) return;
    const dx = e.changedTouches[0].clientX - dodir.clientX;
    const dy = e.changedTouches[0].clientY - dodir.clientY;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) prikazi(indeks + (dx < 0 ? 1 : -1));
    dodir = null;
  }, {passive: true});
}

// Otvori note tačno onog parfema do kog vodi rezultat kviza.
function prikaziNote() {
  const kartica = document.getElementById(location.hash.slice(1));
  if (kartica?.classList.contains('parfem')) {
    kartica.querySelector('details').open = true;
    kartica.scrollIntoView({block:'start', behavior:'instant'});
  }
}
if (galerija) {
  prikaziNote();
  window.addEventListener('hashchange', prikaziNote);
}
