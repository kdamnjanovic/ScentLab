# ScentLab

ScentLab je statična veb aplikacija za prezentaciju parfema fiktivne prodavnice ScentLab. Posetioci mogu da istraže dnevnu i večernju kolekciju i kroz kratak kviz pronađu miris koji odgovara njihovom ukusu.

[Poseti sajt na Netlify-ju](https://the-scent-lab-rs.netlify.app/)

## Lokalno pokretanje

Potreban je Python 3. Sajt koristi HTML, CSS i JavaScript. Nema dodatnih paketa za instalaciju.

1. Kloniraj repozitorijum i pokreni lokalni server iz njegovog glavnog direktorijuma.

   ```sh
   git clone https://github.com/kdamnjanovic/ScentLab.git
   cd ScentLab
   python -m http.server 8000 --bind 127.0.0.1
   ```

2. Otvori [početnu stranicu](http://127.0.0.1:8000/) u pregledaču.
3. Za zaustavljanje servera pritisni Ctrl+C u terminalu.

Ako se Python na tvom sistemu pokreće komandom `python3` ili `py`, upotrebi je umesto `python`.

## Verzije

| Oznaka | Sadržaj | Izvorna arhiva |
| --- | --- | --- |
| v1 | Početna strana, kolekcije, informacije o prodavnici i kontakt | The-Scent-Lab-inicijalna-verzija.zip |
| v2 | Dopunjena dnevna kolekcija i fotografije parfema | The-Scent-Lab-dodata-dnevna.zip |
| v3 | Mirisni kviz, video, lokalni fontovi i WebP slike | The-Scent-Lab-DodatKviz.zip |

Za pregled ranije verzije pokreni, na primer, `git switch --detach v2` i osveži stranicu. Za povratak na najnoviju verziju pokreni `git switch main`.
