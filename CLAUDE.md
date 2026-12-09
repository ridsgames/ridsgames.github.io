# Commit mesajları

- Commit mesajı her zaman sadece "Güncelleme" olsun.
- Kullanıcının isteğini, sohbetteki ifadeleri ya da yapılan değişikliğin detayını commit mesajına yazma.
- Commit mesajına Co-Authored-By veya Claude-Session satırı ekleme.

# Yeni oyun eklerken

- Kullanıcıya sormadan istatistik paneline de ekle: `panel/index.html` içinde `GAMES` (kapak, `rules`/`cpu`/`solo`), `PAGES` ve `modeLabel`.
- Aynı işte ana sayfa kartını (`index.html`) ve gizlilik sayfasını (`web-gizlilik.html`: kapsam ve tarayıcıda tutulan veriler) da güncelle.
- `sitemap.xml`'e de ekle (`https://www.ridsgames.com/<oyun>/`, `lastmod` yayın günü). Yeni rehber ve bilgi sayfaları da girer, gizli tutulan oyunlar (Akın) girmez.

# Yayına alma

- Kullanıcının "birleştir" demesini bekleme: her push'tan sonra main'e de birleştir (`git fetch -q origin main && git merge-base --is-ancestor origin/main HEAD && git push origin HEAD:main`).

# Kod yorumları

- Kodun içine hiçbir yorum yazma: JS (`//`, `/* */`), CSS (`/* */`), HTML (`<!-- -->`), YAML (`#`).
- Üçüncü taraf lisans notları (`/*! ... */`) ve küçültülmüş kütüphaneler olduğu gibi kalır.

# Önbellek ve eski tarayıcılar

- Değişen her JS/CSS dosyasının çağrıldığı yerde `?v=` numarasını artır; eski sayfayı tutan cihazlar eski ve yeni dosyayı karıştırmasın.
- Dosya adını, kayıt anahtarını (`localStorage`) ve kayıt yapısını eskisiyle uyumlu tut; eski kayıt yeni kodda açılabilsin.
- Yeni yazılan kodda eski tarayıcıların okuyamadığı yazımı kullanma: nesne yayma `{...a}`, `?.`, `??`. Yerine `Object.assign`, açık kontrol kullan.
- Çalışan eski koda bu yüzden toplu dokunma; sadece panelde hata görünen dosyayı düzelt.

# YouTube açıklaması

Video açıklamasını hep bu düzende yaz, kopyalanabilir kod bloğu içinde ver:

```
<Oyunun ne olduğunu ve videoda ne yapıldığını anlatan 1-2 cümle.>

Hemen oyna: https://www.ridsgames.com/<oyun>

<Oyun> ücretsiz ve indirme gerektirmiyor. Telefonda da bilgisayarda da doğrudan tarayıcıda açılıyor.

• <özellik>
• <özellik>

<Kısa kural açıklaması.>

Diğer oyunlar:
<Ana sayfada "mobil" kategorisindeki diğer oyunlar, videodaki oyun hariç, her satırda "Ad: https://www.ridsgames.com/<slug>/">
Ve birçok tarayıcı oyunu için sayfamızı ziyaret edebilirsiniz
www.ridsgames.com

#<oyun> #<tür> #ridsgames
```
