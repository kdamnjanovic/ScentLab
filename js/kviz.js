'use strict';

const pitanja = [
  {
    naslov: 'Kada želiš da nosiš parfem?',
    ponudjeno: ['Tokom dana', 'Uveče', 'Od jutra do večeri'],
    slika: 'ruza'
  },
  {
    naslov: 'Koje note te najviše privlače?',
    ponudjeno: ['Citrusne i sveže', 'Cvetne i puderaste', 'Slatke i kremaste', 'Biljne i drvenaste'],
    slika: 'dan'
  },
  {
    naslov: 'Kakav mirisni trag ti prija?',
    ponudjeno: ['Diskretan, blizu kože', 'Nežan, ali primetan', 'Intenzivan i upečatljiv'],
    slika: 'somot'
  },
  {
    naslov: 'Koji prizor te najviše privlači?',
    ponudjeno: ['Sunčano jutro na obali', 'Vrt u punom cvatu', 'Šuma posle kiše', 'Večera uz sveće'],
    slika: 'noc'
  }
];

// Indeksi u nizovima odgovaraju redosledu ponuđenih odgovora.
// Ocene opisuju sličnost od 0 do 4. Jačina ide od 0 (blag) do 2 (intenzivan).
const profili = [
  {id:12, note:[4,2,1,1], jacina:1, prizor:[4,2,0,0],
    opis:'Limun i mandarina daju ti vedar, svež početak. Cvet narandže i neroli zadržavaju tu lakoću i kad se citrusi povuku.'},
  {id:9, note:[1,4,2,0], jacina:1, prizor:[1,4,0,2],
    opis:'Ako voliš nežne cvetne mirise, u ovom se posebno izdvajaju ruža i božur. Vanila i beli mošus daju im mekan završetak.'},
  {id:8, note:[4,2,0,3], jacina:0, prizor:[3,2,3,0],
    opis:'Zelena jabuka i menta daju osećaj svežine, a zeleni čaj i đurđevak ostavljaju lagan trag koji se oseća tek izbliza.'},
  {id:10, note:[0,1,4,1], jacina:0, prizor:[1,1,0,4],
    opis:'Badem i ši puter čine ovu kombinaciju toplom i kremastom. Cvet pamuka joj daje mekoću, a vanila blagu slatkoću.'},
  {id:11, note:[3,0,0,4], jacina:1, prizor:[1,0,4,0],
    opis:'Eukaliptus i menta otvaraju svež, biljni miris. Žalfija, ruzmarin i kedar daju mu karakter šume posle kiše.'},
  {id:1, note:[1,4,1,2], jacina:1, prizor:[0,3,3,3],
    opis:'Puderasti iris i ljubičica su u središtu ovog mirisa. Sandalovina mu daje toplinu koja se otkriva postepeno.'},
  {id:3, note:[0,2,3,2], jacina:2, prizor:[0,2,2,4],
    opis:'Tamna trešnja i crna ruža daju dubok, voćno-cvetni miris. Zemljani pačuli uravnotežuje njihovu slatkoću.'},
  {id:4, note:[4,2,0,2], jacina:0, prizor:[4,1,2,0],
    opis:'Vodeni akord i bergamot daju osećaj svežine, dok beli čaj i jasmin ostavljaju diskretan trag na koži.'},
  {id:5, note:[0,1,4,0], jacina:2, prizor:[0,1,0,4],
    opis:'Crna trešnja i gorki badem otvaraju bogat miris. Vanila i tonka daju mu prepoznatljiv, sladak trag.'},
  {id:6, note:[2,4,1,0], jacina:0, prizor:[2,4,0,1],
    opis:'Noćni jasmin i magnolija daju prozračan cvetni miris. Beli mošus ga zaokružuje nežnim tragom.'},
  {id:2, note:[0,0,0,4], jacina:2, prizor:[0,0,4,3],
    opis:'Crni biber i kardamom donose začinsku toplinu. Tamjan i dimljena kedrovina ostavljaju izražen, drvenast trag.'},
  {id:7, note:[1,3,4,1], jacina:1, prizor:[1,4,0,2],
    opis:'Vanila orhideja i beli božur spajaju cvetne i slatke note. Kremasta sandalovina daje im nežnu završnicu.'}
];

function preporuka([prilika, note, jacina, prizor]) {
  const kolekcija = ['dnevna', 'vecernja', null][prilika];
  const kandidati = profili.filter(p => !kolekcija || katalog[p.id].kolekcija === kolekcija);
  // Mirisne note imaju najveću pojedinačnu težinu. Kod izjednačenja
  // prednost imaju bliže note, pa bliža jačina, pa redosled u kolekciji.
  const bodovi = p => p.note[note] * 3 + p.prizor[prizor] * 2 - Math.abs(p.jacina - jacina) * 3;
  kandidati.sort((a,b) => bodovi(b) - bodovi(a) || b.note[note] - a.note[note] ||
    Math.abs(a.jacina - jacina) - Math.abs(b.jacina - jacina));
  return kandidati[0];
}

const odgovori = [];
let korak = 0;
const kviz = nadji('.kviz');
const rezultat = nadji('.rezultat');
const pitanje = nadji('#pitanje');
const opcije = nadji('#odgovori');
const nazad = nadji('#nazad');

function fokus(element) {
  element.focus({preventScroll:true});
  if (kviz.parentElement.getBoundingClientRect().top < 0) {
    kviz.parentElement.scrollIntoView({block:'start',behavior:'instant'});
  }
}

function prikaziPitanje(pocetak = false) {
  rezultat.hidden = true;
  kviz.hidden = false;
  const trenutno = pitanja[korak];
  nadji('#kadar').src = 'slike/' + trenutno.slika + '.webp';
  nadji('#korak').textContent = 'Pitanje ' + (korak + 1) + ' od ' + pitanja.length;
  document.querySelectorAll('.napredak i').forEach((deo,i) => deo.classList.toggle('popunjen', i <= korak));
  nazad.hidden = korak === 0;
  pitanje.textContent = trenutno.naslov;
  opcije.replaceChildren();
  trenutno.ponudjeno.forEach((tekst, izbor) => {
    const dugme = nadji('#odgovor').content.firstElementChild.cloneNode(true);
    dugme.querySelector('.slovo').textContent = 'ABCD'[izbor];
    dugme.querySelector('.slovo').setAttribute('aria-hidden','true');
    dugme.querySelector('.tekst-izbora').textContent = tekst;
    dugme.setAttribute('aria-pressed', String(odgovori[korak] === izbor));
    dugme.onclick = () => {
      odgovori[korak] = izbor;
      korak++;
      if (korak === pitanja.length) prikaziRezultat();
      else prikaziPitanje();
    };
    opcije.append(dugme);
  });
  if (!pocetak) fokus(pitanje);
}

function prikaziRezultat() {
  const izbor = preporuka(odgovori);
  const parfem = katalog[izbor.id];
  nadji('#bocica').src = 'slike/' + izbor.id + '.webp';
  nadji('#bocica').alt = parfem.ime;
  nadji('#izbor-parfema').textContent = parfem.ime;
  nadji('#prica-mirisa').textContent = izbor.opis;
  document.querySelectorAll('.piramida dd').forEach((polje,i) => polje.textContent = parfem.note[i]);
  nadji('#u-kolekciji').href = parfem.kolekcija + '.html#' + parfem.sidro;
  kviz.hidden = true;
  rezultat.hidden = false;
  fokus(nadji('#izbor-parfema'));
}

nazad.onclick = nadji('#promeni').onclick = () => {
  korak = Math.max(0, korak - 1);
  prikaziPitanje();
};
nadji('#ponovi').onclick = () => {
  korak = 0;
  odgovori.length = 0;
  prikaziPitanje();
};
prikaziPitanje(true);
