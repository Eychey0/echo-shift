# ECHO//SHIFT: Last Frequency

A browser-based, neon-cyberpunk arena shooter in retro pixel style. Reveal hidden enemies with **ECHO**, dash through attacks with **SHIFT**, survive waves and bosses, and keep the last frequency alive.

**Play:** https://eychey0.github.io/echo-shift/

Pure HTML / CSS / JavaScript. No dependencies, no build step, works offline. The game ships with a **Turkish / English** language switch (button on the main menu) and picks your browser language on first launch.

🇹🇷 Türkçe açıklama aşağıda: [Türkçe](#türkçe)

## Controls

| Key | Action |
|---|---|
| `W A S D` | Move |
| `SPACE` | Sound Wave (ECHO): reveals hidden enemies, freezes them for 2 s and deals damage |
| `SHIFT` | Phase Dash: you take no damage while dashing and can pass through pillars |
| `Left click` | Fire a resonance round toward the cursor |
| `ESC` | Pause |

## Features

- Three enemy types (Hunter, Pouncer, Watcher), a wave system and bosses
- Four stone pillars as cover, a 3D-style arena with lighting
- NEXUS OMEGA boss on wave 6, followed by a choice of four dimensions
- Upgrade cards on level-up and career stats (saved in your browser via `localStorage`)
- Turkish / English UI
- No external dependencies, fully offline

## Run locally

No build needed. Either:

1. Open `index.html` in your browser, **or**
2. Start a local server: `python3 -m http.server 8000` and visit `http://localhost:8000`.

## Publish with GitHub Pages

Repository → **Settings → Pages → Branch: `main` / root → Save**. After a few minutes the game is live.

## Project structure

```
index.html   page and UI skeleton
game.js      game logic (enemies, waves, bosses, abilities, sound)
retro.js     pixel sprite rendering
depth.js     3D depth, lighting, cover and collision layer
i18n.js      TR/EN localization (translation table lives here)
style.css    base styles
depth.css    HUD, menu and modal styles
fonts/       Press Start 2P and VT323 (OFL)
docs/        release notes (Turkish)
```

## Adding a language

The `EN` table in `i18n.js` maps Turkish source strings to English. To add another language, create a new table with the same structure and point `t()` at it. Dynamic strings in `game.js` are wrapped in `T('...')`.

## Debug tools

Press `F3` to open the developer test panel (wave skip, power mode, boss test).

## How it was made

This project was built entirely through **vibe coding**: by prompting AI coding assistants. The game idea, design direction, characters and gameplay decisions were steered by the developer, while most of the code was written by AI. The pre-release cleanup, the Turkish/English localization and this README were also done with Claude (Anthropic).

## License

Code: [MIT](LICENSE). Fonts: SIL OFL 1.1 ([fonts/](fonts/)).

---

# Türkçe

## ECHO//SHIFT: Son Frekans

Tarayıcıda çalışan, neon siberpunk temalı, retro piksel görünümlü bir arena nişancı oyunu. Karanlıkta gizlenen düşmanları **ECHO** ile ortaya çıkar, **SHIFT** ile faz atıl, dalgaları ve boss'ları geç, son frekansı hayatta tut.

**Oyna:** https://eychey0.github.io/echo-shift/

Saf HTML / CSS / JavaScript. Bağımlılık yok, derleme yok, çevrimdışı çalışır. Oyunda **Türkçe / İngilizce** dil seçeneği var (ana menüdeki düğme); ilk açılışta tarayıcı dilini seçer.

### Kontroller

| Tuş | İşlev |
|---|---|
| `W A S D` | Hareket |
| `SPACE` | Ses Dalgası (ECHO): gizli düşmanları gösterir, 2 sn dondurur, hasar verir |
| `SHIFT` | Faz Atılması: atılma sırasında hasar almazsın, sütunların içinden geçebilirsin |
| `Sol tık` | Rezonans mermisi (imleç yönüne) |
| `ESC` | Duraklat |

### Özellikler

- 3 düşman türü (Avcı, Sıçrayıcı, Gözcü), dalga sistemi ve boss'lar
- 4 sütunluk siper sistemi, 3B derinlikli arena
- 6. dalgada NEXUS OMEGA boss'u, ardından 4 farklı boyut seçeneği
- Yetenek yükseltme kartları, kariyer istatistikleri (tarayıcıda `localStorage`)
- Türkçe / İngilizce arayüz
- Harici bağımlılık yok, çevrimdışı çalışır

### Çalıştırma

Derleme gerekmez. İki yol:

1. `index.html` dosyasını tarayıcıda aç, **veya**
2. Yerel sunucu: `python3 -m http.server 8000` ve `http://localhost:8000` adresine git.

### GitHub Pages ile yayınlama

Repo → **Settings → Pages → Branch: `main` / root → Save**. Birkaç dakika sonra oyun yayında olur.

### Yeni dil eklemek

`i18n.js` içindeki `EN` tablosu Türkçe kaynak metni İngilizceye eşler. Başka bir dil için aynı yapıda yeni bir tablo ekleyip `t()` fonksiyonunu ona yönlendirmen yeterli. `game.js` içindeki dinamik metinler `T('...')` ile sarılıdır.

### Test araçları

`F3` tuşu geliştirici test panelini açar (dalga atlama, güç modu, boss testi).

### Nasıl yapıldı?

Bu proje tamamen **vibe coding** ile, yani AI kodlama asistanlarıyla konuşarak geliştirildi. Oyun fikri, tasarım yönü, karakterler ve oynanış kararları geliştiricinin yönlendirmesiyle şekillendi; kodun büyük bölümü AI tarafından yazıldı. Yayın öncesi temizlik, Türkçe/İngilizce dil desteği ve bu README'nin hazırlanması da Claude (Anthropic) ile yapıldı.

### Lisans

Kod: [MIT](LICENSE). Yazı tipleri: SIL OFL 1.1 ([fonts/](fonts/)).
