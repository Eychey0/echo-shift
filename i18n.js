/* ECHO//SHIFT — TR / EN language support
   Kaynak dil Türkçedir. İngilizce çeviriler aşağıdaki tabloda tutulur.
   Source language is Turkish; English translations live in the table below.
   Dynamic strings in game.js go through T(); static HTML is translated by a DOM walker. */
(function () {
  'use strict';

  var EN = {
    /* ---- Page / HUD ---- */
    'ECHO//SHIFT: Son Frekans': 'ECHO//SHIFT: Last Frequency',
    'SİNYAL BÜTÜNLÜĞÜ (CAN)': 'SIGNAL INTEGRITY (HP)',
    'MÜHİMMAT': 'AMMO',
    'DOLUM': 'RELOAD',
    'FREKANS SEVİYESİ & REZONANS': 'FREQUENCY LEVEL & RESONANCE',
    'SEKTÖR DALGASI': 'SECTOR WAVE',
    'DALGA 1': 'WAVE 1',
    'Kalan Anomali:': 'Anomalies left:',
    'FREKANS SÜRESİ': 'FREQUENCY TIME',
    'TOPLANAN ENERJİ (SKOR)': 'ENERGY COLLECTED (SCORE)',
    'DİKKAT // BÖLGE TEHDİDİ': 'WARNING // ZONE THREAT',
    'NEXUS REZONANS ÇEKİRDEĞİ': 'NEXUS RESONANCE CORE',
    'ANOMALİLER YAKLAŞIYOR': 'ANOMALIES APPROACHING',
    'SES DALGASI (ECHO)': 'SOUND WAVE (ECHO)',
    'HAZIR': 'READY',
    'FAZ ATILMASI (SHIFT)': 'PHASE DASH (SHIFT)',
    '[ESC] Duraklat • [WASD] Hareket • [SOL TIK] Tekli Rezonans Atışı · Maks. 12 CPS':
      '[ESC] Pause • [WASD] Move • [LEFT CLICK] Single Resonance Shot · Max. 12 CPS',

    /* ---- Main menu ---- */
    'SON FREKANS': 'LAST FREQUENCY',
    'Karanlığın içindeki anomaliler yaklaşıyor. Ses dalgalarınla onları açığa çıkar, faz atılmasıyla parçala ve son frekansı hayatta tut.':
      'Anomalies are closing in from the dark. Reveal them with your sound waves, tear them apart with phase dashes, and keep the last frequency alive.',
    'REKOR SKOR': 'HIGH SCORE',
    'EN UZUN SÜRE': 'LONGEST TIME',
    'EN YÜKSEK DALGA': 'HIGHEST WAVE',
    'BAĞLANTIYI BAŞLAT': 'START CONNECTION',
    'NASIL OYNANIR': 'HOW TO PLAY',
    'AYARLAR & İSTATİSTİKLER': 'SETTINGS & STATS',
    'VANILLA WEB GL/CANVAS ARCHITECTURE • %100 ÇEVRİMDIŞI': 'VANILLA WEB GL/CANVAS ARCHITECTURE • 100% OFFLINE',

    /* ---- How to play ---- */
    'PROTOKOL VE KONTROLLER': 'PROTOCOL & CONTROLS',
    'Akıcı Hareket': 'Fluid Movement',
    'Arenada manevra yap. Sektör sınırlarından dışarı çıkamazsın.': 'Maneuver around the arena. You cannot leave the sector boundaries.',
    'Ses Dalgası (ECHO)': 'Sound Wave (ECHO)',
    'Karanlıkta gizlenen düşmanları anında görünür yapar, 2 saniye dondurur ve hasar verir.': 'Instantly reveals enemies hiding in the dark, freezes them for 2 seconds and deals damage.',
    'Faz Atılması (SHIFT)': 'Phase Dash (SHIFT)',
    'Kısa mesafeli ışık hızı atılması. Atılma anında hasar almazsın ve düşmanları biçersin.': 'A short light-speed dash. You take no damage while dashing and you cut through enemies.',
    'SOL TIK': 'LEFT CLICK',
    'Rezonans Mermisi': 'Resonance Round',
    'İmleç yönüne doğrudan plazma frekansı fırlatarak uzaktaki hedefleri vur.': 'Fire a plasma frequency straight toward the cursor to hit distant targets.',
    'Frekansı Dondur (Duraklat)': 'Freeze Frequency (Pause)',
    'Zamanı ve tüm anomalileri durdurur.': 'Stops time and all anomalies.',
    'Enerji Kristalleri': 'Energy Crystals',
    'Yok edilen anomaliler enerji bırakır. Yaklaşarak topla; skorunu artırır, canını yeniler ve seviye atlatır!': 'Destroyed anomalies drop energy. Move close to collect it; it raises your score, restores health and levels you up!',
    '♦ AVCI': '♦ HUNTER',
    'Takipçi Anomali': 'Chaser Anomaly',
    'Kararlı bir şekilde oyuncuyu kovalar. Temas hasarı yüksektir.': 'Relentlessly chases the player. Contact damage is high.',
    '▴ SIÇRAYICI': '▴ POUNCER',
    'Ani Hücum Eden Anomali': 'Charging Anomaly',
    'Yaklaştığında etrafında turuncu bir şarj halkası belirir, ardından yüksek hızla hücum eder!': 'When it gets close, an orange charge ring appears around it, then it lunges at high speed!',
    '⬢ GÖZCÜ': '⬢ WATCHER',
    'Menzilli Anomali': 'Ranged Anomaly',
    'Mesafesini korur ve mor lazer nişan çizgisiyle hedeflenip uzaktan plazma mermisi sıkar.': 'Keeps its distance, aims with a purple laser line and fires plasma rounds from afar.',
    '☠ BOSS': '☠ BOSS',
    'Nexus Rezonans Çekirdeği (Dalga 3 Sonu)': 'Nexus Resonance Core (End of Wave 3)',
    'Dairesel Nova patlamaları ve doğrusal ezici hücumlar yapar. Kırmızı görsel işaretleri izleyip Faz Atılması ile kaç veya içinden geçerek vur!': 'Unleashes circular nova blasts and linear crushing charges. Watch the red warning marks and dodge with Phase Dash, or dash through to strike!',
    'ANLADIM': 'GOT IT',

    /* ---- Settings ---- */
    'AYARLAR VE İSTATİSTİKLER': 'SETTINGS AND STATS',
    'SES VE AKUSTİK PROTOKOLLERİ': 'SOUND AND ACOUSTIC PROTOCOLS',
    'SES MOTORU': 'SOUND ENGINE',
    'ANA SES SEVİYESİ': 'MASTER VOLUME',
    'SİNYAL KARİYER İSTATİSTİKLERİ': 'SIGNAL CAREER STATS',
    'EN YÜKSEK SKOR': 'HIGHEST SCORE',
    'TOPLAM YOK EDİLEN': 'TOTAL DESTROYED',
    'TOPLAM SEANS': 'TOTAL SESSIONS',
    'İSTATİSTİKLERİ SIFIRLA': 'RESET STATS',
    'KAYDET VE DÖN': 'SAVE AND RETURN',

    /* ---- Pause ---- */
    'FREKANS ASKIYA ALINDI': 'FREQUENCY SUSPENDED',
    'Tüm zamansal akış durduruldu.': 'All temporal flow has been halted.',
    'SES SEVİYESİ': 'VOLUME',
    'DEVAM ET (ESC)': 'RESUME (ESC)',
    'YENİDEN BAŞLAT [R]': 'RESTART [R]',
    'ANA MENÜ [M]': 'MAIN MENU [M]',

    /* ---- Upgrades / dimensions / game over ---- */
    'FREKANS GÜÇLENDİRİCİ AKTİF': 'FREQUENCY BOOSTER ACTIVE',
    'YENİ FREKANS REZONANSI': 'NEW FREQUENCY RESONANCE',
    'Bir protokol seçerek frekans sinyalini güçlendir. [1, 2, 3 tuşları kullanılabilir]': 'Pick a protocol to strengthen your frequency signal. [Keys 1, 2, 3 can be used]',
    'BOYUT KAPISI AÇILDI': 'DIMENSION GATE OPENED',
    'YENİ BOYUT SEÇ': 'CHOOSE A NEW DIMENSION',
    'Bir sonraki bölgeni belirle.': 'Choose your next zone.',
    'Her geçitte seçeneklerin sırası değişir · Ziyaret edilen boyutlar tekrar sunulmaz': 'Option order changes at every gate · Visited dimensions are not offered again',
    'TÜM BOYUTLAR EŞLEŞTİRİLDİ': 'ALL DIMENSIONS MAPPED',
    'REZONANS AĞI TAMAMLANDI': 'RESONANCE NETWORK COMPLETE',
    'Dört boyutun boss’u yenildi. Yeni bir koşu başlatarak boyutları tekrar keşfedebilirsin.': 'The bosses of all four dimensions have been defeated. Start a new run to explore the dimensions again.',
    'YENİ KOŞU BAŞLAT': 'START NEW RUN',
    'SİNYAL KAYBEDİLDİ': 'SIGNAL LOST',
    'SON FREKANS SÖNDÜ': 'THE LAST FREQUENCY HAS FADED',
    '★ YENİ REKOR! ★': '★ NEW RECORD! ★',
    'HAYATTA KALMA SÜRESİ': 'SURVIVAL TIME',
    'TOPLANAN ENERJİ': 'ENERGY COLLECTED',
    'ULAŞILAN DALGA': 'WAVE REACHED',
    'ULAŞILAN SEVİYE': 'LEVEL REACHED',
    'YOK EDİLEN ANOMALİLER': 'ANOMALIES DESTROYED',
    'KİŞİSEL EN YÜKSEK REKOR': 'PERSONAL BEST RECORD',
    'SİNYALİ YENİDEN KUR [R / ENTER]': 'RE-ESTABLISH SIGNAL [R / ENTER]',

    /* ---- game.js: dynamic pieces ---- */
    'DALGA ': 'WAVE ',
    'SES: AÇIK': 'SOUND: ON',
    'SES: KAPALI': 'SOUND: OFF',
    'YENİ PROTOKOL': 'NEW PROTOCOL',
    ']</span> SEÇMEK İÇİN TIKLA</div>': ']</span> CLICK TO SELECT</div>',
    'Tüm kariyer istatistikleri ve rekorlar sıfırlansın mı?': 'Reset all career stats and records?',
    'ANOMALİ İSTİLASI BAŞLIYOR': 'ANOMALY INVASION BEGINS',
    'ANOMALİ İSTİLASI DEVAM EDİYOR': 'ANOMALY INVASION CONTINUES',
    'GÖZCÜLER VE ÇEVİK TEHDİTLER': 'WATCHERS AND AGILE THREATS',
    'YOĞUN FREKANS FIRTINASI // KADEME ': 'INTENSE FREQUENCY STORM // TIER ',
    'SONSUZ FREKANS DÖNGÜSÜ': 'ENDLESS FREQUENCY LOOP',
    ' TEMİZLENDİ': ' CLEARED',
    'YENİ FREKANS YÜKLENİYOR...': 'LOADING NEW FREQUENCY...',
    'NEXUS REZONANS ÇEKİRDEĞİ // SEVİYE ': 'NEXUS RESONANCE CORE // LEVEL ',
    'NEXUS REZONANS ÇEKİRDEĞİ (SEVİYE ': 'NEXUS RESONANCE CORE (LEVEL ',
    'BÖLGE TEHDİDİ BELİRDİ!': 'ZONE THREAT DETECTED!',
    'BOSS // ': 'BOSS // ',
    'BOSS // SEVİYE ': 'BOSS // LEVEL ',
    ' ➔ GEÇİŞ': ' ➔ TRANSIT',
    '1 (BOSS)': '1 (BOSS)',
    'TEHDİT ETKİSİZ HALE GETİRİLDİ!': 'THREAT NEUTRALIZED!',
    'REZONANS ÇEKİRDEĞİ ÇÖKTÜ': 'RESONANCE CORE COLLAPSED',
    'Keşif ': 'Explored ',
    ' / 4 · Her boyut yalnızca bir kez ziyaret edilebilir': ' / 4 · Each dimension can only be visited once',
    'THALASSA // OKYANUS KORUYUCUSU': 'THALASSA // OCEAN GUARDIAN',
    'VİRÜS KOLONİSİ': 'VIRUS COLONY',
    'ZAMAN BOZUCUSU': 'TIME DISTORTER',
    'CHRONOS // ZAMAN BOZUCUSU': 'CHRONOS // TIME DISTORTER',
    'KÜL DEVİ // VORATH': 'ASH COLOSSUS // VORATH',
    'VORATH // KÜL DEVİ': 'VORATH // ASH COLOSSUS',
    'Derin deniz mabedi · Gelgit halkaları ve biyolüminesan sütunlar': 'Deep-sea temple · Tidal rings and bioluminescent pillars',
    'Enfekte laboratuvar · Spor kümeleri ve zehirli neon damarlar': 'Infected laboratory · Spore clusters and toxic neon veins',
    'Kırık saat mabedi · Dönen rünler ve parçalanmış zaman halkaları': 'Broken clock temple · Spinning runes and shattered time rings',
    'Kor çoraklığı · Lav çatlakları ve bazalt kalıntıları': 'Ember wasteland · Lava cracks and basalt ruins',
    'BOYUTA GİR': 'ENTER DIMENSION',
    '</small><b>BOYUTA GİR <span>↗</span></b></span></button>': '</small><b>ENTER DIMENSION <span>↗</span></b></span></button>',

    /* ---- Upgrades ---- */
    'ECHO ses dalgasının etki alanını ve hasarını artırır.': 'Increases the area and damage of the ECHO sound wave.',
    'Rezonans mermilerinin vuruş gücünü ve nüfuz etkisini yükseltir.': 'Boosts the impact power and penetration of resonance rounds.',
    'Maksimum nano-gövde canını artırır ve anında tamir protokolü uygular.': 'Raises max nano-hull health and applies an instant repair protocol.',
    'Mermi hızını artırır ve düşmanların sersemleme süresini uzatır.': 'Increases projectile speed and extends enemy stun duration.',
    'Oyuncunun hareket hızını artırır.': 'Increases the player\u2019s movement speed.',
    'Faz Kapasitörü': 'Phase Capacitor',
    '15. seviyeden itibaren SHIFT bekleme süresini 0,1 saniye azaltır.': 'From level 15 onward, reduces the SHIFT cooldown by 0.1 seconds.',
    'Dalga Alanı: +%': 'Wave Area: +%',
    ' | Hasar: +': ' | Damage: +',
    'Mermi Hasarı: +': 'Projectile Damage: +',
    'Maks. Can: +30 HP | +30 Anında İyileşme': 'Max HP: +30 | +30 Instant Heal',
    'Mermi Hızı: +%18 | Sersemletme: +0.4s': 'Projectile Speed: +18% | Stun: +0.4s',
    'Hareket Hızı: +40': 'Move Speed: +40',
    'SHIFT bekleme süresi: -0,1 sn': 'SHIFT cooldown: -0.1 s',

    /* ---- Debug panel (F3) ---- */
    'Düşman: ': 'Enemies: ',
    'Dalga: ': 'Wave: ',
    'Durum: ': 'State: ',
    'Parçacık: ': 'Particles: ',
    'Kristal: ': 'Crystals: ',
    'Mermi P/EP: ': 'Projectiles P/EP: ',
    'Pool serbest P/EP/Part: ': 'Pool free P/EP/Part: ',
    'GÜÇ MODU: ': 'POWER MODE: ',
    'AÇIK': 'ON',
    'KAPALI': 'OFF',
    'GÜÇ MODU: KAPALI': 'POWER MODE: OFF',
    '+3 DALGA': '+3 WAVES',
    '6. SEVİYE BOSS TESTİ': 'LEVEL 6 BOSS TEST',
    'SEÇİM EKRANI TESTİ': 'CHOICE SCREEN TEST',
    'Stres (+20)': 'Stress (+20)',
    'Skip Dalga': 'Skip Wave'
  };

  var lang = 'tr';
  try {
    var saved = localStorage.getItem('echoshift_lang');
    if (saved === 'tr' || saved === 'en') lang = saved;
    else lang = ((navigator.language || '').toLowerCase().indexOf('tr') === 0) ? 'tr' : 'en';
  } catch (e) {}

  function has(k) { return Object.prototype.hasOwnProperty.call(EN, k); }

  /* t(): Türkçe kaynak metni geçerli dile çevirir / translates a Turkish source string */
  function t(s) { return (lang === 'en' && has(s)) ? EN[s] : s; }

  var originals = typeof WeakMap === 'function' ? new WeakMap() : null;

  function translateNode(node) {
    var raw = node.nodeValue;
    var key = raw.replace(/\s+/g, ' ').trim();
    var orig = originals ? originals.get(node) : undefined;
    if (orig === undefined) {
      if (!key || !has(key)) return;
      orig = raw;
      if (originals) originals.set(node, orig);
    }
    if (lang === 'en') {
      var okey = orig.replace(/\s+/g, ' ').trim();
      if (has(okey)) {
        var lead = (orig.match(/^\s*/) || [''])[0], trail = (orig.match(/\s*$/) || [''])[0];
        node.nodeValue = lead + EN[okey] + trail;
      }
    } else {
      node.nodeValue = orig;
    }
  }

  function apply(root) {
    root = root || document.body;
    if (!root) return;
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null, false);
    var n, list = [];
    while ((n = walker.nextNode())) {
      var p = n.parentNode && n.parentNode.nodeName;
      if (p === 'SCRIPT' || p === 'STYLE') continue;
      list.push(n);
    }
    for (var i = 0; i < list.length; i++) translateNode(list[i]);
    document.documentElement.lang = lang;
    document.title = t('ECHO//SHIFT: Son Frekans');
    var lb = document.getElementById('lang-toggle-text');
    if (lb) lb.textContent = lang === 'tr' ? 'DİL: TÜRKÇE' : 'LANGUAGE: ENGLISH';
  }

  function setLang(l) {
    if (l !== 'tr' && l !== 'en') return;
    lang = l;
    try { localStorage.setItem('echoshift_lang', l); } catch (e) {}
    apply(document.body);
    if (window.game && typeof window.game.refreshLanguage === 'function') window.game.refreshLanguage();
  }

  window.I18N = { t: t, apply: apply, setLang: setLang, toggle: function () { setLang(lang === 'tr' ? 'en' : 'tr'); }, get lang() { return lang; } };
  window.T = t;
})();
