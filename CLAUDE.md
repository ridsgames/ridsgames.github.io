# Commit mesajları

- Commit mesajı her zaman sadece "Güncelleme" olsun.
- Kullanıcının isteğini, sohbetteki ifadeleri ya da yapılan değişikliğin detayını commit mesajına yazma.
- Commit mesajına Co-Authored-By veya Claude-Session satırı ekleme.

# Yeni oyun eklerken

- Kullanıcıya sormadan istatistik paneline de ekle: `panel/index.html` içinde `GAMES` (kapak, `rules`/`cpu`/`solo`), `PAGES` ve `modeLabel`.
- Aynı işte ana sayfa kartını (`index.html`) ve gizlilik sayfasını (`web-gizlilik.html`: kapsam ve tarayıcıda tutulan veriler) da güncelle.

# Yayına alma

- Kullanıcının "birleştir" demesini bekleme: her push'tan sonra main'e de birleştir (`git fetch -q origin main && git merge-base --is-ancestor origin/main HEAD && git push origin HEAD:main`).

# Kod yorumları

- Kodun içine hiçbir yorum yazma: JS (`//`, `/* */`), CSS (`/* */`), HTML (`<!-- -->`), YAML (`#`).
- Üçüncü taraf lisans notları (`/*! ... */`) ve küçültülmüş kütüphaneler olduğu gibi kalır.
