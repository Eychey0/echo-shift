/**
 * ECHO//SHIFT: Son Frekans
 * 2D Top-Down Arena Survival
 * Vanilla JavaScript & HTML5 Canvas
 * %100 Çevrimdışı & Harici Bağımlılıksız
 *
 * TEKNİK SÜRÜM 2 — Sağlamlaştırılmış Temel
 *  • Sabit zaman adımı (Fixed Timestep, 1/60 s)
 *  • Merkezi CONFIG nesnesi
 *  • Nesne Havuzları (Particle, Projectile, EnemyProjectile)
 *  • Izgara tabanlı çarpışma optimizasyonu (SpatialGrid)
 *  • F3 Debug Paneli + Stres Test
 */

// ============================================================================
// 0. MERKEZİ DENGE / CONFIG NESNESİ
// ============================================================================
var CONFIG = {
  // --- Oyuncu ---
  PLAYER_RADIUS:          18,
  PLAYER_BASE_SPEED:      330,
  PLAYER_FRICTION:        0.88,
  PLAYER_MAX_HEALTH:      100,
  PLAYER_INVULN_TIME:     0.8,   // saniye, hasar sonrası dokunulmazlık

  // --- ECHO ---
  ECHO_COOLDOWN:          3.2,   // saniye
  ECHO_RADIUS:            380,
  ECHO_GROWTH_SPEED:      650,
  ECHO_DAMAGE:            25,
  ECHO_STUN_DURATION:     2.0,

  // --- SHIFT / Dash ---
  SHIFT_COOLDOWN:         1.0,   // saniye
  SHIFT_DASH_SPEED:       950,
  SHIFT_DASH_DURATION:    0.18,

  // --- Oyuncu Mermisi / Mühimmat dengesi ---
  PROJ_SPEED:             680,
  PROJ_DAMAGE:            35,
  PROJ_LIFETIME:          1.4,
  PROJ_RADIUS:            4,
  PLAYER_AMMO_START:      60,
  PLAYER_AMMO_LEVEL_BONUS: 5,
  PLAYER_AMMO_MAX_CAP:    150,
  AMMO_REFILL_INTERVAL:   25.0,
  AMMO_REFILL_AMOUNT:     15,
  AMMO_PICKUP_CHANCE:     0.20,
  AMMO_PICKUP_AMOUNT:     10,

  // --- Düşman Mermisi ---
  EPROJ_RADIUS:           5,
  EPROJ_DAMAGE:           12,
  EPROJ_LIFETIME:         4.0,
  WATCHER_BULLET_SPEED:   380,

  // --- Hunter ---
  HUNTER_SPEED_BASE:      130,
  HUNTER_SPEED_RAND:      35,
  HUNTER_RADIUS:          16,
  HUNTER_MAX_HEALTH:      60,
  HUNTER_CONTACT_DAMAGE:  15,

  // --- Jumper ---
  JUMPER_SPEED_BASE:      115,
  JUMPER_SPEED_RAND:      25,
  JUMPER_RADIUS:          15,
  JUMPER_MAX_HEALTH:      45,
  JUMPER_CONTACT_DAMAGE:  18,
  JUMPER_LUNGE_COOLDOWN:  1.6,
  JUMPER_LUNGE_RAND:      1.0,
  JUMPER_WINDUP_TIME:     0.65,
  JUMPER_LUNGE_TIME:      0.32,
  JUMPER_LUNGE_SPEED:     490,
  JUMPER_LUNGE_DIST:      230,

  // --- Watcher ---
  WATCHER_SPEED_BASE:     95,
  WATCHER_SPEED_RAND:     20,
  WATCHER_RADIUS:         17,
  WATCHER_MAX_HEALTH:     50,
  WATCHER_CONTACT_DAMAGE: 12,
  WATCHER_SHOOT_COOLDOWN: 2.4,
  WATCHER_SHOOT_RAND:     1.2,
  WATCHER_IDEAL_MIN:      210,
  WATCHER_IDEAL_MAX:      310,
  WATCHER_TELEGRAPH_TIME: 0.7,

  // --- Zehirci ---
  POISONER_SPEED:         82,
  POISONER_RADIUS:        20,
  POISONER_MAX_HEALTH:    72,
  POISONER_CONTACT_DAMAGE: 10,
  POISONER_SHOOT_COOLDOWN: 2.35,
  POISON_DAMAGE_PER_SEC:  7,
  POISON_DURATION:        3.0,

  // --- Ağır zırhlı Bulwark ---
  BULWARK_SPEED:          58,
  BULWARK_RADIUS:         24,
  BULWARK_MAX_HEALTH:     145,
  BULWARK_CONTACT_DAMAGE: 24,

  // --- Boss ---
  BOSS_BASE_RADIUS:       54,
  BOSS_RADIUS_PER_LVL:    3,
  BOSS_RADIUS_MAX_BONUS:  12,
  BOSS_BASE_HP:           700,
  BOSS_HP_PER_LVL:        300,
  BOSS_BASE_SPEED:        112,
  BOSS_SPEED_PER_LVL:     10,
  BOSS_SPEED_MAX_BONUS:   30,
  BOSS_CONTACT_BASE:      22,
  BOSS_CONTACT_PER_LVL:   6,
  BOSS_PROJ_BASE:         13,
  BOSS_PROJ_PER_LVL:      4,
  BOSS_ATTACK_COOLDOWN:   1.9,
  BOSS_ATTACK_MIN:        1.25,
  BOSS_ATTACK_DEC:        0.25,
  BOSS_NOVA_TELEGRAPH:    1.1,
  BOSS_CHARGE_TELEGRAPH:  1.0,
  BOSS_CHARGE_TIME:       0.42,
  BOSS_CHARGE_SPEED:      440,
  BOSS_CHARGE_SPEED_BONUS:35,
  BOSS_NOVA_BULLETS_BASE: 12,
  BOSS_NOVA_SPEED_BASE:   390,
  BOSS_NOVA_SPEED_BONUS:  25,

  // --- Dash Çarpışma Hasarı ---
  DASH_ENEMY_DAMAGE:      90,
  DASH_BOSS_DAMAGE:       110,

  // --- Kristal ---
  CRYSTAL_RADIUS:         7,
  CRYSTAL_LIFETIME:       22.0,
  CRYSTAL_MAGNET_RADIUS:  110,
  CRYSTAL_MAGNET_SPEED:   460,
  CRYSTAL_BASE_VALUE:     10,
  CRYSTAL_HEAL_ON_PICKUP: 4,
  BOSS_CRYSTAL_BASE:      25,
  BOSS_CRYSTAL_PER_LVL:   5,

  // --- Partiküller ---
  PARTICLE_POOL_SIZE:     300,   // havuz kapasite
  PARTICLE_SCREEN_MAX:    200,   // aynı anda ekranda en fazla

  // --- Mermi Havuzları ---
  PROJ_POOL_SIZE:         60,
  EPROJ_POOL_SIZE:        120,

  // --- Spawn ---
  SPAWN_INTERVAL_BASE:    2.2,
  SPAWN_INTERVAL_MIN:     0.85,
  SPAWN_INTERVAL_DEC:     0.3,   // dalga başına azalma

  // --- Dalga ---
  WAVE1_ENEMIES:          10,
  WAVE1_SIMULTANEOUS:     6,
  WAVE2_ENEMIES:          15,
  WAVE2_SIMULTANEOUS:     8,
  INTERMISSION_TIME:      3.5,
  BOSS_INTERMISSION_TIME: 4.0,

  // --- Yükseltmeler ---
  UPGRADE_AMPLIFIER_RADIUS: 0.20,
  UPGRADE_AMPLIFIER_DAMAGE: 15,
  UPGRADE_AMPLIFIER_CD_DEC: 0.2,
  UPGRADE_AMPLIFIER_CD_MIN: 1.8,
  UPGRADE_OVERDRIVE_DAMAGE: 12,
  UPGRADE_VITALITY_HP:      30,
  UPGRADE_RESONANCE_SPEED:  120,
  UPGRADE_RESONANCE_STUN:   0.4,
  UPGRADE_SWIFT_SPEED:      40,
  UPGRADE_SWIFT_CD_DEC:     0.18,
  UPGRADE_SWIFT_CD_MIN:     0.8,

  // --- Fixed Timestep ---
  FIXED_DT:               1 / 60,  // 60 mantıksal FPS
  MAX_STEPS_PER_FRAME:    5,       // sekme dönüşünde maksimum catch-up adımı

  // --- Izgara Çarpışma Optimizasyonu ---
  GRID_CELL_SIZE:         80,

  // --- Ses Dalgası (ECHO) İkincil Titreşim ---
  ECHO_SECONDARY_OFFSET:  28,

  // =========================================================================
  // GAME FEEL & GÖRSEL CİLA
  // =========================================================================

  // --- Ekran Sarsıntısı (Screen Shake) ---
  FX_SHAKE_ON:            true,    // kullanıcı ayarıyla değişir
  FX_SHAKE_HIT:           0.35,
  FX_SHAKE_HIT_I:         14,
  FX_SHAKE_KILL:          0.18,
  FX_SHAKE_KILL_I:        7,
  FX_SHAKE_DASH:          0.15,
  FX_SHAKE_DASH_I:        6,
  FX_SHAKE_BOSS_HIT:      0.25,
  FX_SHAKE_BOSS_HIT_I:    12,
  FX_SHAKE_BOSS_KILL:     0.65,
  FX_SHAKE_BOSS_KILL_I:   20,
  FX_SHAKE_ECHO:          0.2,
  FX_SHAKE_ECHO_I:        5,

  // --- Efekt Yoğunluğu (0.0 – 1.0) ---
  FX_INTENSITY:           1.0,

  // --- Hit-Stop (frame sayısı, her biri 1/60 s) ---
  FX_HITSTOP_ENEMY:       3,
  FX_HITSTOP_KILL:        4,
  FX_HITSTOP_BOSS:        5,

  // --- Hasar Sayıları (Damage Numbers) ---
  FX_DMGNUM_POOL:         40,
  FX_DMGNUM_LIFE:         0.85,
  FX_DMGNUM_SPEED:        70,

  // --- Spawn Uyarı İşareti ---
  FX_SPAWN_WARN_DURATION: 0.7,
  FX_SPAWN_WARN_RADIUS:   22,

  // --- Arka Plan Atmosfer Nokta Parçacıkları ---
  FX_BG_PARTICLES_MAX:    30,
  FX_BG_PARTICLE_SPEED:   18,

  // --- Düşük Can Nabız Kenarı ---
  FX_LOWHEALTH_THRESHOLD: 0.35,
  FX_LOWHEALTH_MAX_ALPHA: 0.55,

  // --- Vinyet ---
  FX_VIGNETTE_ALPHA:      0.38,
};

// ============================================================================
// 1. SES MOTORU (Web Audio API - %100 Prosedürel, Harici Dosyasız)
// ============================================================================
class SoundEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.volume = parseFloat(localStorage.getItem('echoshift_volume') || '0.7');
    this.enabled = localStorage.getItem('echoshift_sound') !== 'false';
  }

  init() {
    if (!this.ctx) {
      var AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.setValueAtTime(this.enabled ? this.volume : 0, this.ctx.currentTime);
        this.masterGain.connect(this.ctx.destination);
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  getOutput() {
    this.init();
    return this.masterGain || (this.ctx ? this.ctx.destination : null);
  }

  setVolume(vol) {
    this.volume = Math.max(0, Math.min(1, vol));
    try { localStorage.setItem('echoshift_volume', this.volume.toString()); } catch (e) {}
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setValueAtTime(this.enabled ? this.volume : 0, this.ctx.currentTime);
    }
  }

  toggle() {
    this.enabled = !this.enabled;
    try { localStorage.setItem('echoshift_sound', this.enabled.toString()); } catch (e) {}
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setValueAtTime(this.enabled ? this.volume : 0, this.ctx.currentTime);
    }
    return this.enabled;
  }

  playUiClick() {
    if (!this.enabled || !this.ctx) return;
    var out = this.getOutput(); if (!out) return;
    var now = this.ctx.currentTime;
    var osc = this.ctx.createOscillator(), gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(800, now);
    osc.frequency.exponentialRampToValueAtTime(1400, now + 0.05);
    gain.gain.setValueAtTime(0.15, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    osc.connect(gain); gain.connect(out);
    osc.start(now); osc.stop(now + 0.05);
  }

  playEchoWave() {
    if (!this.enabled || !this.ctx) return;
    var out = this.getOutput(); if (!out) return;
    var now = this.ctx.currentTime;
    var osc = this.ctx.createOscillator(), gain = this.ctx.createGain(), filter = this.ctx.createBiquadFilter();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.35);
    osc.frequency.exponentialRampToValueAtTime(70, now + 0.7);
    filter.type = 'bandpass'; filter.frequency.setValueAtTime(450, now); filter.Q.setValueAtTime(3.5, now);
    gain.gain.setValueAtTime(0.35, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.75);
    osc.connect(filter); filter.connect(gain); gain.connect(out);
    osc.start(now); osc.stop(now + 0.75);
  }

  playDash() {
    if (!this.enabled || !this.ctx) return;
    var out = this.getOutput(); if (!out) return;
    var now = this.ctx.currentTime;
    var osc = this.ctx.createOscillator(), gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(110, now + 0.22);
    gain.gain.setValueAtTime(0.3, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    osc.connect(gain); gain.connect(out);
    osc.start(now); osc.stop(now + 0.22);
  }

  playShoot() {
    if (!this.enabled || !this.ctx) return;
    var out = this.getOutput(); if (!out) return;
    var now = this.ctx.currentTime;
    var osc = this.ctx.createOscillator(), gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(650, now);
    osc.frequency.exponentialRampToValueAtTime(220, now + 0.12);
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    osc.connect(gain); gain.connect(out);
    osc.start(now); osc.stop(now + 0.12);
  }

  playHit() {
    if (!this.enabled || !this.ctx) return;
    var out = this.getOutput(); if (!out) return;
    var now = this.ctx.currentTime;
    var osc = this.ctx.createOscillator(), gain = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(320, now);
    osc.frequency.exponentialRampToValueAtTime(90, now + 0.1);
    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    osc.connect(gain); gain.connect(out);
    osc.start(now); osc.stop(now + 0.1);
  }

  playCrystalPickup() {
    if (!this.enabled || !this.ctx) return;
    var out = this.getOutput(); if (!out) return;
    var now = this.ctx.currentTime;
    var osc = this.ctx.createOscillator(), gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(580, now);
    osc.frequency.exponentialRampToValueAtTime(1160, now + 0.18);
    gain.gain.setValueAtTime(0.25, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    osc.connect(gain); gain.connect(out);
    osc.start(now); osc.stop(now + 0.2);
  }

  playPlayerDamage() {
    if (!this.enabled || !this.ctx) return;
    var out = this.getOutput(); if (!out) return;
    var now = this.ctx.currentTime;
    var osc = this.ctx.createOscillator(), gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(180, now);
    osc.frequency.exponentialRampToValueAtTime(45, now + 0.3);
    gain.gain.setValueAtTime(0.4, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
    osc.connect(gain); gain.connect(out);
    osc.start(now); osc.stop(now + 0.32);
  }

  playGameOver() {
    if (!this.enabled || !this.ctx) return;
    var out = this.getOutput(); if (!out) return;
    var now = this.ctx.currentTime;
    var osc = this.ctx.createOscillator(), gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(260, now);
    osc.frequency.linearRampToValueAtTime(40, now + 0.9);
    gain.gain.setValueAtTime(0.4, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.95);
    osc.connect(gain); gain.connect(out);
    osc.start(now); osc.stop(now + 0.95);
  }

  playLevelUp() {
    if (!this.enabled || !this.ctx) return;
    var out = this.getOutput(); if (!out) return;
    var now = this.ctx.currentTime;
    var self = this;
    [440, 554.37, 659.25, 880].forEach(function(freq, idx) {
      var osc = self.ctx.createOscillator(), gain = self.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + idx * 0.08);
      gain.gain.setValueAtTime(0.25, now + idx * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.35);
      osc.connect(gain); gain.connect(out);
      osc.start(now + idx * 0.08); osc.stop(now + idx * 0.08 + 0.35);
    });
  }

  playUpgradeSelect() {
    if (!this.enabled || !this.ctx) return;
    var out = this.getOutput(); if (!out) return;
    var now = this.ctx.currentTime;
    var osc = this.ctx.createOscillator(), gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(440, now);
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.16);
    gain.gain.setValueAtTime(0.3, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    osc.connect(gain); gain.connect(out);
    osc.start(now); osc.stop(now + 0.2);
  }

  playWaveAlert() {
    if (!this.enabled || !this.ctx) return;
    var out = this.getOutput(); if (!out) return;
    var now = this.ctx.currentTime;
    var osc = this.ctx.createOscillator(), gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(320, now);
    osc.frequency.exponentialRampToValueAtTime(640, now + 0.25);
    gain.gain.setValueAtTime(0.3, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
    osc.connect(gain); gain.connect(out);
    osc.start(now); osc.stop(now + 0.3);
  }

  playBossAlarm() {
    if (!this.enabled || !this.ctx) return;
    var out = this.getOutput(); if (!out) return;
    var now = this.ctx.currentTime;
    var self = this;
    [0, 0.25, 0.5].forEach(function(delay) {
      var osc = self.ctx.createOscillator(), gain = self.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(220, now + delay);
      osc.frequency.exponentialRampToValueAtTime(110, now + delay + 0.2);
      gain.gain.setValueAtTime(0.35, now + delay);
      gain.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.22);
      osc.connect(gain); gain.connect(out);
      osc.start(now + delay); osc.stop(now + delay + 0.22);
    });
  }
}

// ============================================================================
// 1.5. NESNE HAVUZLARI (Object Pools)
// ============================================================================

/**
 * Genel amaçlı nesne havuzu.
 * create(fn): nesne oluşturma fabrikası
 * reset(fn):  nesneyi başlangıç durumuna döndüren fonksiyon
 */
class ObjectPool {
  constructor(createFn, resetFn, maxSize) {
    this.createFn = createFn;
    this.resetFn  = resetFn;
    this.maxSize  = maxSize;
    this.pool     = [];   // kullanılabilir (pasif) nesneler
    this.active   = [];   // şu an sahada olan nesneler
  }

  /** Havuzdan nesne al (yoksa yeni oluştur). Sınıra ulaşıldıysa null döner. */
  acquire() {
    if (this.active.length >= this.maxSize) return null;
    var obj = this.pool.length > 0 ? this.pool.pop() : this.createFn();
    this.active.push(obj);
    return obj;
  }

  /** Pasif olan tüm nesneleri havuza iade et (active=false olanlara göre). */
  recycle() {
    var stillActive = [];
    for (var i = 0; i < this.active.length; i++) {
      var obj = this.active[i];
      if (obj.active) {
        stillActive.push(obj);
      } else {
        if (this.resetFn) this.resetFn(obj);
        this.pool.push(obj);
      }
    }
    this.active = stillActive;
  }
}

// ============================================================================
// 1.6. HASAR SAYISI (Damage Number) — havuz ile kullanılır
// ============================================================================
class DamageNumber {
  constructor() {
    this.x      = 0; this.y   = 0;
    this.value  = 0;
    this.color  = '#ffffff';
    this.life   = 0; this.maxLife = CONFIG.FX_DMGNUM_LIFE;
    this.vy     = -CONFIG.FX_DMGNUM_SPEED;
    this.active = false;
    this.size   = 14;
    this.isCrit = false;
  }

  init(x, y, value, color, isCrit) {
    this.x       = x + (Math.random() - 0.5) * 16;
    this.y       = y - 10;
    this.value   = value;
    this.color   = color || '#ffffff';
    this.isCrit  = !!isCrit;
    this.size    = isCrit ? 18 : 14;
    this.life    = CONFIG.FX_DMGNUM_LIFE;
    this.maxLife = CONFIG.FX_DMGNUM_LIFE;
    this.vy      = -(CONFIG.FX_DMGNUM_SPEED + (isCrit ? 30 : 0));
    this.active  = true;
  }

  update(dt) {
    this.life -= dt;
    this.y    += this.vy * dt;
    this.vy   *= 0.92;
    if (this.life <= 0) this.active = false;
  }

  draw(ctx) {
    if (!this.active) return;
    var alpha = Math.min(1, this.life / this.maxLife * 2);
    ctx.save();
    ctx.globalAlpha  = alpha * CONFIG.FX_INTENSITY;
    ctx.font         = 'bold ' + this.size + 'px monospace';
    ctx.textAlign    = 'center';
    ctx.fillStyle    = this.color;
    ctx.shadowBlur   = this.isCrit ? 12 : 6;
    ctx.shadowColor  = this.color;
    ctx.fillText((this.isCrit ? '★' : '') + this.value, this.x, this.y);
    ctx.restore();
  }
}

// ============================================================================
// 1.7. SPAWN UYARI İŞARETİ (SpawnWarning) — doğumdan önce zemin göstergesi
// ============================================================================
class SpawnWarning {
  constructor() {
    this.x        = 0; this.y      = 0;
    this.timer    = 0; this.maxTimer = CONFIG.FX_SPAWN_WARN_DURATION;
    this.type     = 'hunter';
    this.active   = false;
    this.onSpawn  = null; // callback: fonksiyon(x, y, type)
  }

  init(x, y, type, onSpawnFn) {
    this.x        = x; this.y    = y;
    this.type     = type;
    this.timer    = CONFIG.FX_SPAWN_WARN_DURATION;
    this.maxTimer = CONFIG.FX_SPAWN_WARN_DURATION;
    this.active   = true;
    this.onSpawn  = onSpawnFn;
  }

  update(dt) {
    if (!this.active) return;
    this.timer -= dt;
    if (this.timer <= 0) {
      this.active = false;
      if (this.onSpawn) this.onSpawn(this.x, this.y, this.type);
    }
  }

  draw(ctx) {
    if (!this.active) return;
    var ratio  = 1 - (this.timer / this.maxTimer); // 0→1 dolarak büyür
    var alpha  = 0.25 + ratio * 0.55;
    var r      = CONFIG.FX_SPAWN_WARN_RADIUS * (0.4 + ratio * 0.6);
    var color  = this.type === 'watcher' ? '#a82eff'
               : this.type === 'jumper'  ? '#ffaa00'
               : this.type === 'poisoner' ? '#78ff4f'
               : this.type === 'bulwark'  ? '#ff8a35'
               : '#ff0077';

    ctx.save();
    // Dış titreşen halka
    ctx.beginPath();
    ctx.arc(this.x, this.y, r, 0, Math.PI * 2);
    ctx.strokeStyle = color.replace(')', ', ' + (alpha * CONFIG.FX_INTENSITY) + ')').replace('rgb(', 'rgba(').replace('#', 'rgba(').replace(')', ')');
    // Manuel rgba dönüşümü
    ctx.strokeStyle = _hexToRgba(color, alpha * CONFIG.FX_INTENSITY);
    ctx.lineWidth   = 2;
    ctx.shadowBlur  = 8; ctx.shadowColor = color;
    ctx.stroke();
    // İç dolgu
    ctx.beginPath();
    ctx.arc(this.x, this.y, r * 0.5, 0, Math.PI * 2);
    ctx.fillStyle = _hexToRgba(color, alpha * 0.25 * CONFIG.FX_INTENSITY);
    ctx.fill();
    // Artı işareti (merkez)
    ctx.strokeStyle = _hexToRgba(color, alpha * CONFIG.FX_INTENSITY);
    ctx.lineWidth   = 1.5;
    ctx.beginPath(); ctx.moveTo(this.x - 6, this.y); ctx.lineTo(this.x + 6, this.y); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(this.x, this.y - 6); ctx.lineTo(this.x, this.y + 6); ctx.stroke();
    ctx.restore();
  }
}

/** Yardımcı: hex renge rgba dönüştür */
function _hexToRgba(hex, alpha) {
  var r = parseInt(hex.slice(1, 3), 16);
  var g = parseInt(hex.slice(3, 5), 16);
  var b = parseInt(hex.slice(5, 7), 16);
  return 'rgba(' + r + ',' + g + ',' + b + ',' + alpha.toFixed(3) + ')';
}

// ============================================================================
// 2. OYUN NESNELERİ VE SINIFLARI
// ============================================================================

/**
 * Oyuncu Sınıfı
 */
class Player {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.radius = CONFIG.PLAYER_RADIUS;
    this.vx = 0;
    this.vy = 0;
    this.baseSpeed = CONFIG.PLAYER_BASE_SPEED;
    this.friction  = CONFIG.PLAYER_FRICTION;

    this.maxHealth = CONFIG.PLAYER_MAX_HEALTH;
    this.health    = CONFIG.PLAYER_MAX_HEALTH;

    // Temel ve Yükseltilebilir Yetenek İstatistikleri
    this.echoCooldown        = CONFIG.ECHO_COOLDOWN;
    this.shiftCooldown       = CONFIG.SHIFT_COOLDOWN;
    this.dashSpeed           = CONFIG.SHIFT_DASH_SPEED;
    this.echoRadiusMultiplier = 1.0;
    this.echoDamage          = CONFIG.ECHO_DAMAGE;
    this.echoStunDuration    = CONFIG.ECHO_STUN_DURATION;
    this.projectileDamage    = CONFIG.PROJ_DAMAGE;
    this.projectileSpeed     = CONFIG.PROJ_SPEED;
    this.ammoMax             = CONFIG.PLAYER_AMMO_START;
    this.ammo                = this.ammoMax;
    this.poisonTimer         = 0;
    this.poisonTickTimer     = 1.0;

    // Yetenek Sayaçları
    this.echoTimer     = 0;
    this.shiftTimer    = 0;
    this.isDashing     = false;
    this.dashDuration  = CONFIG.SHIFT_DASH_DURATION;
    this.dashTimeLeft  = 0;
    this.dashVx        = 0;
    this.dashVy        = 0;

    // Dokunulmazlık ve Efektler
    this.invulnerableTimer = 0;
    this.facingAngle       = 0;
    this.trail             = [];
  }

  reset(x, y) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.maxHealth           = CONFIG.PLAYER_MAX_HEALTH;
    this.health              = CONFIG.PLAYER_MAX_HEALTH;
    this.baseSpeed           = CONFIG.PLAYER_BASE_SPEED;
    this.echoCooldown        = CONFIG.ECHO_COOLDOWN;
    this.shiftCooldown       = CONFIG.SHIFT_COOLDOWN;
    this.dashSpeed           = CONFIG.SHIFT_DASH_SPEED;
    this.echoRadiusMultiplier = 1.0;
    this.echoDamage          = CONFIG.ECHO_DAMAGE;
    this.echoStunDuration    = CONFIG.ECHO_STUN_DURATION;
    this.projectileDamage    = CONFIG.PROJ_DAMAGE;
    this.projectileSpeed     = CONFIG.PROJ_SPEED;
    this.ammoMax             = CONFIG.PLAYER_AMMO_START;
    this.ammo                = this.ammoMax;
    this.poisonTimer         = 0;
    this.poisonTickTimer     = 1.0;
    this.echoTimer           = 0;
    this.shiftTimer          = 0;
    this.isDashing           = false;
    this.dashTimeLeft        = 0;
    this.invulnerableTimer   = 0;
    this.facingAngle         = 0;
    this.trail               = [];
  }

  update(dt, input, arenaWidth, arenaHeight) {
    // Bekleme Süreleri
    if (this.echoTimer > 0)        this.echoTimer -= dt;
    if (this.shiftTimer > 0)       this.shiftTimer -= dt;
    if (this.invulnerableTimer > 0) this.invulnerableTimer -= dt;

    // Atılma Durumu
    if (this.isDashing) {
      this.dashTimeLeft -= dt;
      this.x += this.dashVx * dt;
      this.y += this.dashVy * dt;

      // Hayalet İz Bırak
      if (Math.random() < 0.6) {
        this.trail.push({ x: this.x, y: this.y, angle: this.facingAngle, alpha: 0.65 });
      }

      if (this.dashTimeLeft <= 0) {
        this.isDashing = false;
      }
    } else {
      // Normal WASD Hareketi
      var moveX = 0, moveY = 0;
      if (input.keys['KeyW'] || input.keys['ArrowUp'])    moveY -= 1;
      if (input.keys['KeyS'] || input.keys['ArrowDown'])  moveY += 1;
      if (input.keys['KeyA'] || input.keys['ArrowLeft'])  moveX -= 1;
      if (input.keys['KeyD'] || input.keys['ArrowRight']) moveX += 1;

      var len = Math.hypot(moveX, moveY);
      if (len > 0) {
        moveX /= len; moveY /= len;
        this.vx += moveX * this.baseSpeed * 8 * dt;
        this.vy += moveY * this.baseSpeed * 8 * dt;
        if (!input.hasMouseAngle) {
          this.facingAngle = Math.atan2(moveY, moveX);
        }
      }

      // Sürtünme ve Konum Güncelleme
      var frPow = Math.pow(this.friction, dt * 60);
      this.vx *= frPow;
      this.vy *= frPow;
      this.x += this.vx * dt;
      this.y += this.vy * dt;

      if (input.hasMouseAngle) {
        this.facingAngle = input.mouseAngle;
      }
    }

    // İzleri Sönümle
    for (var i = this.trail.length - 1; i >= 0; i--) {
      this.trail[i].alpha -= dt * 3.5;
      if (this.trail[i].alpha <= 0) this.trail.splice(i, 1);
    }

    // Arena Sınırları
    var margin = this.radius + 6;
    if (this.x < margin)               { this.x = margin;               this.vx = 0; }
    if (this.x > arenaWidth - margin)  { this.x = arenaWidth - margin;  this.vx = 0; }
    if (this.y < margin)               { this.y = margin;               this.vy = 0; }
    if (this.y > arenaHeight - margin) { this.y = arenaHeight - margin; this.vy = 0; }
  }

  triggerDash(inputDirX, inputDirY) {
    if (this.shiftTimer > 0 || this.isDashing) return false;
    var dirX = inputDirX, dirY = inputDirY;
    var len = Math.hypot(dirX, dirY);
    if (len > 0) { dirX /= len; dirY /= len; }
    else { dirX = Math.cos(this.facingAngle); dirY = Math.sin(this.facingAngle); }
    this.isDashing    = true;
    this.dashTimeLeft = this.dashDuration;
    this.shiftTimer   = this.shiftCooldown;
    this.dashVx       = dirX * this.dashSpeed;
    this.dashVy       = dirY * this.dashSpeed;
    return true;
  }

  takeDamage(amount) {
    if (this.invulnerableTimer > 0 || this.isDashing) return false;
    this.health = Math.max(0, this.health - amount);
    this.invulnerableTimer = CONFIG.PLAYER_INVULN_TIME;
    return true;
  }

  heal(amount) {
    this.health = Math.min(this.maxHealth, this.health + amount);
  }

  draw(ctx) {
    // Hayalet İz
    var self = this;
    this.trail.forEach(function(t) {
      ctx.save();
      ctx.translate(t.x, t.y); ctx.rotate(t.angle);
      ctx.strokeStyle = 'rgba(0, 243, 255, ' + (t.alpha * 0.7) + ')';
      ctx.fillStyle   = 'rgba(168, 46, 255, ' + (t.alpha * 0.3) + ')';
      ctx.lineWidth   = 2;
      self.drawGeometry(ctx);
      ctx.restore();
    });

    ctx.save();
    ctx.translate(this.x, this.y);

    if (this.invulnerableTimer > 0 && Math.floor(Date.now() / 80) % 2 === 0) {
      ctx.globalAlpha = 0.35;
    }
    if (this.isDashing) {
      ctx.shadowBlur  = 24; ctx.shadowColor = '#00f3ff';
    } else {
      ctx.shadowBlur  = 14; ctx.shadowColor = 'rgba(0, 243, 255, 0.6)';
    }

    ctx.rotate(this.facingAngle);
    ctx.strokeStyle = '#00f3ff';
    ctx.fillStyle   = this.isDashing ? '#00f3ff' : '#0c1226';
    ctx.lineWidth   = 2.5;
    this.drawGeometry(ctx);

    ctx.beginPath();
    ctx.arc(0, 0, 4, 0, Math.PI * 2);
    ctx.fillStyle   = '#ff0077';
    ctx.shadowBlur  = 10; ctx.shadowColor = '#ff0077';
    ctx.fill();
    ctx.restore();
  }

  drawGeometry(ctx) {
    var r = this.radius;
    ctx.beginPath();
    ctx.moveTo(r * 1.25, 0);
    ctx.lineTo(-r * 0.9, -r * 0.85);
    ctx.lineTo(-r * 0.45, 0);
    ctx.lineTo(-r * 0.9, r * 0.85);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
}

/**
 * Ses Dalgası (ECHO Pulse)
 */
class SoundWave {
  constructor(x, y, maxRadius, growthSpeed, damage, stunDuration) {
    this.init(x, y, maxRadius, growthSpeed, damage, stunDuration);
  }

  init(x, y, maxRadius, growthSpeed, damage, stunDuration) {
    this.x             = x;
    this.y             = y;
    this.radius        = 10;
    this.maxRadius     = maxRadius  || CONFIG.ECHO_RADIUS;
    this.growthSpeed   = growthSpeed || CONFIG.ECHO_GROWTH_SPEED;
    this.damage        = damage      || CONFIG.ECHO_DAMAGE;
    this.stunDuration  = stunDuration || CONFIG.ECHO_STUN_DURATION;
    this.alpha         = 1.0;
    this.active        = true;
    this.affectedEnemies = new Set();
  }

  update(dt) {
    this.radius += this.growthSpeed * dt;
    this.alpha   = Math.max(0, 1 - (this.radius / this.maxRadius));
    if (this.radius >= this.maxRadius) this.active = false;
  }

  draw(ctx) {
    if (!this.active || this.alpha <= 0) return;
    ctx.save();
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(0, 243, 255, ' + (this.alpha * 0.85) + ')';
    ctx.lineWidth   = 3.5;
    ctx.shadowBlur  = 20; ctx.shadowColor = '#00f3ff';
    ctx.stroke();
    if (this.radius > 30) {
      ctx.beginPath();
      ctx.arc(this.x, this.y, Math.max(5, this.radius - CONFIG.ECHO_SECONDARY_OFFSET), 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(168, 46, 255, ' + (this.alpha * 0.6) + ')';
      ctx.lineWidth   = 2;
      ctx.stroke();
    }
    ctx.restore();
  }
}

/**
 * Rezonans Mermisi (Player Projectile) — havuz ile kullanılır
 */
class Projectile {
  constructor() {
    this.x       = 0; this.y   = 0;
    this.vx      = 0; this.vy  = 0;
    this.speed   = CONFIG.PROJ_SPEED;
    this.radius  = CONFIG.PROJ_RADIUS;
    this.active  = false;
    this.lifetime= CONFIG.PROJ_LIFETIME;
    this.damage  = CONFIG.PROJ_DAMAGE;
  }

  init(x, y, angle, speed, damage) {
    this.x        = x; this.y    = y;
    this.speed    = speed  || CONFIG.PROJ_SPEED;
    this.damage   = damage || CONFIG.PROJ_DAMAGE;
    this.vx       = Math.cos(angle) * this.speed;
    this.vy       = Math.sin(angle) * this.speed;
    this.lifetime = CONFIG.PROJ_LIFETIME;
    this.active   = true;
  }

  update(dt, arenaWidth, arenaHeight) {
    this.lifetime -= dt;
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    if (this.lifetime <= 0 || this.x < 0 || this.x > arenaWidth ||
        this.y < 0 || this.y > arenaHeight) {
      this.active = false;
    }
  }

  draw(ctx) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fillStyle  = '#00f3ff';
    ctx.shadowBlur = 12; ctx.shadowColor = '#00f3ff';
    ctx.fill();
    ctx.restore();
  }
}

/**
 * Düşman Mermisi — havuz ile kullanılır
 */
class EnemyProjectile {
  constructor() {
    this.x       = 0; this.y  = 0;
    this.vx      = 0; this.vy = 0;
    this.radius  = CONFIG.EPROJ_RADIUS;
    this.color   = '#ff0077';
    this.damage  = CONFIG.EPROJ_DAMAGE;
    this.active  = false;
    this.lifetime= CONFIG.EPROJ_LIFETIME;
    this.isPoison = false;
  }

  init(x, y, vx, vy, radius, color, damage, isPoison) {
    this.x        = x; this.y    = y;
    this.vx       = vx; this.vy  = vy;
    this.radius   = radius || CONFIG.EPROJ_RADIUS;
    this.color    = color  || '#ff0077';
    this.damage   = (damage == null ? CONFIG.EPROJ_DAMAGE : damage);
    this.isPoison = !!isPoison;
    this.lifetime = CONFIG.EPROJ_LIFETIME;
    this.active   = true;
  }

  update(dt, arenaWidth, arenaHeight) {
    this.lifetime -= dt;
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    if (this.lifetime <= 0 || this.x < 0 || this.x > arenaWidth ||
        this.y < 0 || this.y > arenaHeight) {
      this.active = false;
    }
  }

  draw(ctx) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fillStyle  = this.color;
    ctx.shadowBlur = 10; ctx.shadowColor = this.color;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius * 0.45, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.restore();
  }
}

/**
 * Düşman (Anomali) Sınıfı
 */
class Enemy {
  constructor(x, y, type, speedMult) {
    type      = type      || 'hunter';
    speedMult = speedMult || 1.0;
    this.x = x; this.y = y;
    this.type = type;
    this.vx = 0; this.vy = 0;
    this.active = true;
    this.revealedTimer   = 0;
    this.stunTimer       = 0;
    this.baseStealthAlpha = 1.0;
    this.damageMultiplier = 1.0;
    this.pulsePhase      = Math.random() * Math.PI * 2;

    if (type === 'jumper') {
      this.radius        = CONFIG.JUMPER_RADIUS;
      this.speed         = (CONFIG.JUMPER_SPEED_BASE + Math.random() * CONFIG.JUMPER_SPEED_RAND) * speedMult;
      this.maxHealth     = CONFIG.JUMPER_MAX_HEALTH;
      this.health        = CONFIG.JUMPER_MAX_HEALTH;
      this.color         = '#ffaa00';
      this.contactDamage = CONFIG.JUMPER_CONTACT_DAMAGE;
      this.jumperState   = 'NORMAL';
      this.lungeCooldown = CONFIG.JUMPER_LUNGE_COOLDOWN + Math.random() * CONFIG.JUMPER_LUNGE_RAND;
      this.windupTimer   = 0;
      this.lungeTimer    = 0;
      this.lungeDirX     = 0; this.lungeDirY = 0;
    } else if (type === 'poisoner') {
      this.radius = CONFIG.POISONER_RADIUS;
      this.speed = CONFIG.POISONER_SPEED * speedMult;
      this.maxHealth = CONFIG.POISONER_MAX_HEALTH;
      this.health = this.maxHealth;
      this.color = '#78ff4f';
      this.contactDamage = CONFIG.POISONER_CONTACT_DAMAGE;
      this.shootCooldown = 1.1 + Math.random() * 0.7;
      this.chargeTimer = 0;
      this.targetAimAngle = 0;
    } else if (type === 'bulwark') {
      this.radius = CONFIG.BULWARK_RADIUS;
      this.speed = CONFIG.BULWARK_SPEED * speedMult;
      this.maxHealth = CONFIG.BULWARK_MAX_HEALTH;
      this.health = this.maxHealth;
      this.color = '#ff8a35';
      this.contactDamage = CONFIG.BULWARK_CONTACT_DAMAGE;
    } else if (type === 'watcher') {
      this.radius        = CONFIG.WATCHER_RADIUS;
      this.speed         = (CONFIG.WATCHER_SPEED_BASE + Math.random() * CONFIG.WATCHER_SPEED_RAND) * speedMult;
      this.maxHealth     = CONFIG.WATCHER_MAX_HEALTH;
      this.health        = CONFIG.WATCHER_MAX_HEALTH;
      this.color         = '#a82eff';
      this.contactDamage = CONFIG.WATCHER_CONTACT_DAMAGE;
      this.shootCooldown = CONFIG.WATCHER_SHOOT_COOLDOWN + Math.random() * CONFIG.WATCHER_SHOOT_RAND;
      this.chargeTimer   = 0;
      this.targetAimAngle = 0;
    } else {
      this.type          = 'hunter';
      this.radius        = CONFIG.HUNTER_RADIUS;
      this.speed         = (CONFIG.HUNTER_SPEED_BASE + Math.random() * CONFIG.HUNTER_SPEED_RAND) * speedMult;
      this.maxHealth     = CONFIG.HUNTER_MAX_HEALTH;
      this.health        = CONFIG.HUNTER_MAX_HEALTH;
      this.color         = '#ff0077';
      this.contactDamage = CONFIG.HUNTER_CONTACT_DAMAGE;
    }
  }

  reveal(duration) {
    duration = duration || 5.0;
    this.revealedTimer = Math.max(this.revealedTimer, duration);
  }

  stun(duration) {
    duration = duration || 2.0;
    this.stunTimer = Math.max(this.stunTimer, duration);
  }

  takeDamage(amount) {
    this.health -= amount;
    this.reveal(3.0);
    if (this.health <= 0) this.active = false;
  }

  update(dt, targetX, targetY, eprojPool) {
    this.pulsePhase += dt * 4;
    if (this.revealedTimer > 0) this.revealedTimer -= dt;
    if (this.stunTimer > 0) {
      this.stunTimer -= dt;
      this.vx = 0; this.vy = 0;
      return;
    }
    var dx   = targetX - this.x;
    var dy   = targetY - this.y;
    var dist = Math.hypot(dx, dy);

    if      (this.type === 'jumper')  this.updateJumper(dt, dx, dy, dist);
    else if (this.type === 'watcher') this.updateWatcher(dt, dx, dy, dist, eprojPool);
    else if (this.type === 'poisoner') this.updatePoisoner(dt, dx, dy, dist, eprojPool);
    else                              this.updateHunter(dt, dx, dy, dist);
  }

  updateHunter(dt, dx, dy, dist) {
    if (dist > 5) {
      this.vx = (dx / dist) * this.speed;
      this.vy = (dy / dist) * this.speed;
      this.x += this.vx * dt;
      this.y += this.vy * dt;
    }
  }

  updateJumper(dt, dx, dy, dist) {
    if (this.jumperState === 'NORMAL') {
      this.lungeCooldown -= dt;
      if (dist > 5) {
        this.vx = (dx / dist) * this.speed;
        this.vy = (dy / dist) * this.speed;
        this.x += this.vx * dt;
        this.y += this.vy * dt;
      }
      if (dist < CONFIG.JUMPER_LUNGE_DIST && this.lungeCooldown <= 0) {
        this.jumperState = 'WINDUP';
        this.windupTimer = CONFIG.JUMPER_WINDUP_TIME;
        this.lungeDirX   = dx / Math.max(1, dist);
        this.lungeDirY   = dy / Math.max(1, dist);
        this.vx = 0; this.vy = 0;
      }
    } else if (this.jumperState === 'WINDUP') {
      this.windupTimer -= dt;
      if (this.windupTimer <= 0) {
        this.jumperState = 'LUNGE';
        this.lungeTimer  = CONFIG.JUMPER_LUNGE_TIME;
      }
    } else if (this.jumperState === 'LUNGE') {
      this.x += this.lungeDirX * CONFIG.JUMPER_LUNGE_SPEED * dt;
      this.y += this.lungeDirY * CONFIG.JUMPER_LUNGE_SPEED * dt;
      this.lungeTimer -= dt;
      if (this.lungeTimer <= 0) {
        this.jumperState   = 'COOLDOWN';
        this.lungeCooldown = CONFIG.JUMPER_LUNGE_COOLDOWN;
      }
    } else if (this.jumperState === 'COOLDOWN') {
      this.lungeCooldown -= dt;
      if (dist > 5) {
        this.x += (dx / dist) * (this.speed * 0.65) * dt;
        this.y += (dy / dist) * (this.speed * 0.65) * dt;
      }
      if (this.lungeCooldown <= 0) this.jumperState = 'NORMAL';
    }
  }

  updateWatcher(dt, dx, dy, dist, eprojPool) {
    var min = CONFIG.WATCHER_IDEAL_MIN, max = CONFIG.WATCHER_IDEAL_MAX;
    if (dist < min && dist > 1) {
      this.vx = (-dx / dist) * this.speed;
      this.vy = (-dy / dist) * this.speed;
    } else if (dist > max) {
      this.vx = (dx / dist) * this.speed;
      this.vy = (dy / dist) * this.speed;
    } else {
      this.vx *= 0.85; this.vy *= 0.85;
    }
    this.x += this.vx * dt;
    this.y += this.vy * dt;

    this.shootCooldown -= dt;
    var telegraphTime = CONFIG.WATCHER_TELEGRAPH_TIME;
    if (this.shootCooldown <= telegraphTime && this.chargeTimer <= 0) {
      this.chargeTimer = telegraphTime;
    }
    if (this.chargeTimer > 0) {
      this.chargeTimer -= dt;
      this.targetAimAngle = Math.atan2(dy, dx);
      if (this.chargeTimer <= 0 && eprojPool) {
        var ep = eprojPool.acquire();
        if (ep) {
          var bspd = CONFIG.WATCHER_BULLET_SPEED;
          ep.init(this.x, this.y,
            Math.cos(this.targetAimAngle) * bspd,
            Math.sin(this.targetAimAngle) * bspd,
            CONFIG.EPROJ_RADIUS, '#a82eff', CONFIG.EPROJ_DAMAGE * this.damageMultiplier, false);
        }
        this.shootCooldown = CONFIG.WATCHER_SHOOT_COOLDOWN + Math.random() * CONFIG.WATCHER_SHOOT_RAND + 0.4;
      }
    }
  }

  updatePoisoner(dt, dx, dy, dist, eprojPool) {
    // Uzak mesafeyi koruyan zehirci; yeşil mermi isabet edince hasar-zaman etkisi uygular.
    if (dist < 220 && dist > 1) {
      this.x -= (dx / dist) * this.speed * dt;
      this.y -= (dy / dist) * this.speed * dt;
    } else if (dist > 320) {
      this.x += (dx / dist) * this.speed * dt;
      this.y += (dy / dist) * this.speed * dt;
    }
    this.shootCooldown -= dt;
    if (this.shootCooldown <= 0 && eprojPool) {
      this.targetAimAngle = Math.atan2(dy, dx);
      var ep = eprojPool.acquire();
      if (ep) {
        var speed = 265 + Math.min(100, (this.damageMultiplier - 1) * 45);
        ep.init(this.x, this.y, Math.cos(this.targetAimAngle) * speed,
          Math.sin(this.targetAimAngle) * speed, 7, '#78ff4f',
          (CONFIG.EPROJ_DAMAGE + 2) * this.damageMultiplier, true);
      }
      this.shootCooldown = CONFIG.POISONER_SHOOT_COOLDOWN + Math.random() * 0.65;
    }
  }

  draw(ctx) {
    var isRevealed = this.revealedTimer > 0;
    var isStunned  = this.stunTimer > 0;
    ctx.save();

    // Gözcü nişan çizgisi
    if (this.type === 'watcher' && this.chargeTimer > 0) {
      ctx.beginPath();
      ctx.moveTo(this.x, this.y);
      ctx.lineTo(this.x + Math.cos(this.targetAimAngle) * 360,
                 this.y + Math.sin(this.targetAimAngle) * 360);
      var cr = 1 - (this.chargeTimer / CONFIG.WATCHER_TELEGRAPH_TIME);
      ctx.strokeStyle = 'rgba(168, 46, 255, ' + (0.3 + cr * 0.7) + ')';
      ctx.lineWidth   = 1.5 + cr * 1.5;
      ctx.setLineDash([6, 4]); ctx.stroke(); ctx.setLineDash([]);
    }

    // Sıçrayıcı şarj halkası
    if (this.type === 'jumper' && this.jumperState === 'WINDUP') {
      var wr = 1 - (this.windupTimer / CONFIG.JUMPER_WINDUP_TIME);
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius + 12 * wr, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255, 170, 0, ' + (0.5 + wr * 0.5) + ')';
      ctx.lineWidth   = 2.5; ctx.stroke();
    }

    ctx.translate(this.x, this.y);
    var alpha = 1.0;
    ctx.globalAlpha = alpha;

    var mainColor = this.color, glowColor = this.color;
    if (isStunned) { mainColor = '#00f3ff'; glowColor = 'rgba(0, 243, 255, 0.8)'; }

    ctx.strokeStyle = mainColor;
    ctx.fillStyle   = isRevealed ? 'rgba(20, 10, 35, 0.8)' : 'rgba(10, 5, 20, 0.4)';
    ctx.lineWidth   = 2.2;
    ctx.shadowBlur  = 16; ctx.shadowColor = glowColor;

    if (this.type === 'jumper') {
      var angle = (this.jumperState === 'WINDUP' || this.jumperState === 'LUNGE')
        ? Math.atan2(this.lungeDirY, this.lungeDirX)
        : Math.atan2(this.vy, this.vx);
      ctx.rotate(angle || 0);
      ctx.beginPath();
      ctx.moveTo(this.radius * 1.3, 0);
      ctx.lineTo(-this.radius * 0.9, -this.radius * 0.9);
      ctx.lineTo(-this.radius * 0.4, 0);
      ctx.lineTo(-this.radius * 0.9, this.radius * 0.9);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (this.type === 'watcher') {
      ctx.beginPath();
      for (var i = 0; i < 6; i++) {
        var a = (i * Math.PI) / 3;
        var hx = Math.cos(a) * this.radius, hy = Math.sin(a) * this.radius;
        if (i === 0) ctx.moveTo(hx, hy); else ctx.lineTo(hx, hy);
      }
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = '#e7c8ff'; ctx.fill();
    } else if (this.type === 'poisoner') {
      // Asit kapsülü gövdesi, belirgin dikenler ve yeşil çekirdek.
      ctx.beginPath();
      for (var pi = 0; pi < 8; pi++) {
        var pa = pi * Math.PI / 4;
        var pr = (pi % 2 === 0) ? this.radius * 1.28 : this.radius * 0.82;
        var px = Math.cos(pa) * pr, py = Math.sin(pa) * pr;
        if (pi === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, this.radius * 0.43, 0, Math.PI * 2);
      ctx.fillStyle = '#d8ffb8'; ctx.fill();
      ctx.beginPath(); ctx.arc(0, 0, this.radius * 0.18, 0, Math.PI * 2);
      ctx.fillStyle = '#37ff59'; ctx.fill();
    } else if (this.type === 'bulwark') {
      ctx.beginPath();
      ctx.rect(-this.radius * 0.78, -this.radius * 0.78, this.radius * 1.56, this.radius * 1.56);
      ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#ffe0aa'; ctx.lineWidth = 3;
      ctx.strokeRect(-this.radius * 0.42, -this.radius * 0.42, this.radius * 0.84, this.radius * 0.84);
      ctx.fillStyle = '#fff0d0'; ctx.fillRect(-4, -4, 8, 8);
    } else {
      ctx.beginPath();
      ctx.moveTo(0, -this.radius * 1.1);
      ctx.lineTo(this.radius, 0);
      ctx.lineTo(0, this.radius * 1.1);
      ctx.lineTo(-this.radius, 0);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }

    if (isStunned) {
      ctx.beginPath();
      ctx.arc(0, -this.radius - 8, 5 + Math.sin(this.pulsePhase * 3) * 2, 0, Math.PI * 2);
      ctx.strokeStyle = '#00f3ff'; ctx.lineWidth = 1.8; ctx.stroke();
    }
    if (this.health < this.maxHealth || this.type === 'poisoner' || this.type === 'bulwark') {
      var bW = 28, bH = 3;
      var hp = Math.max(0, this.health / this.maxHealth);
      ctx.fillStyle = 'rgba(0,0,0,0.6)';
      ctx.fillRect(-bW / 2, this.radius + 6, bW, bH);
      ctx.fillStyle = this.color;
      ctx.fillRect(-bW / 2, this.radius + 6, bW * hp, bH);
    }
    ctx.restore();
  }
}

/**
 * Boss Sınıfı (NEXUS Rezonans Çekirdeği)
 */
class BossEnemy {
  constructor(x, y, level, empowered) {
    level = Math.max(1, level || 1);
    this.empowered = !!empowered;
    this.x     = x; this.y = y;
    this.level = level;
    this.radius      = CONFIG.BOSS_BASE_RADIUS + Math.min(CONFIG.BOSS_RADIUS_MAX_BONUS, (level - 1) * CONFIG.BOSS_RADIUS_PER_LVL);
    this.maxHealth   = (CONFIG.BOSS_BASE_HP + level * CONFIG.BOSS_HP_PER_LVL) * (this.empowered ? 8 : 1);
    this.health      = this.maxHealth;
    this.speed       = CONFIG.BOSS_BASE_SPEED + Math.min(CONFIG.BOSS_SPEED_MAX_BONUS, (level - 1) * CONFIG.BOSS_SPEED_PER_LVL);
    this.active      = true;
    this.contactDamage   = CONFIG.BOSS_CONTACT_BASE + level * CONFIG.BOSS_CONTACT_PER_LVL;
    this.projectileDamage = (CONFIG.BOSS_PROJ_BASE + level * CONFIG.BOSS_PROJ_PER_LVL) * (this.empowered ? 1.8 : 1);
    this.revealedTimer   = 9999;
    this.stunTimer       = 0;
    this.rotation        = 0;
    this.attackCooldown  = Math.max(CONFIG.BOSS_ATTACK_MIN, CONFIG.BOSS_ATTACK_COOLDOWN - (level - 1) * CONFIG.BOSS_ATTACK_DEC);
    this.currentAttack   = null;
    this.telegraphTimer  = 0;
    this.attackPhaseTimer = 0;
    this.chargeDirX      = 0; this.chargeDirY = 0;
  }

  reveal() { this.revealedTimer = 9999; }

  stun(duration) {
    duration = duration || 1.0;
    this.stunTimer = Math.max(this.stunTimer, duration * 0.5);
  }

  takeDamage(amount) {
    this.health -= amount;
    if (this.health <= 0) this.active = false;
  }

  update(dt, targetX, targetY, eprojPool, gameEngine) {
    this.rotation += dt * 1.6;
    if (this.stunTimer > 0) { this.stunTimer -= dt; return; }

    var dx   = targetX - this.x;
    var dy   = targetY - this.y;
    var dist = Math.hypot(dx, dy);

    if (!this.currentAttack) {
      this.attackCooldown -= dt;
      if (dist > 15) {
        this.x += (dx / dist) * this.speed * dt;
        this.y += (dy / dist) * this.speed * dt;
      }
      if (this.attackCooldown <= 0) {
        var attacks = this.empowered ? ['NOVA_PULSE','HEAVY_CHARGE','AIMED_BURST','CROSS_BURST'] : ['NOVA_PULSE','HEAVY_CHARGE'];
        this.currentAttack = attacks[Math.floor(Math.random() * attacks.length)];
        if (this.currentAttack === 'NOVA_PULSE' || this.currentAttack === 'CROSS_BURST' || this.currentAttack === 'AIMED_BURST') {
          this.telegraphTimer = CONFIG.BOSS_NOVA_TELEGRAPH;
        } else {
          this.telegraphTimer = CONFIG.BOSS_CHARGE_TELEGRAPH;
          this.chargeDirX = dx / Math.max(1, dist);
          this.chargeDirY = dy / Math.max(1, dist);
        }
      }
    } else if (this.telegraphTimer > 0) {
      this.telegraphTimer -= dt;
      if (this.telegraphTimer <= 0) {
        if (this.currentAttack === 'NOVA_PULSE') {
          var bspd  = CONFIG.BOSS_NOVA_SPEED_BASE + (this.level - 1) * CONFIG.BOSS_NOVA_SPEED_BONUS;
          var bcnt  = this.currentAttack === 'AIMED_BURST' ? 5 : CONFIG.BOSS_NOVA_BULLETS_BASE + Math.min(12, (this.level - 1) * 3);
          for (var i = 0; i < bcnt; i++) {
            var ang = this.currentAttack === 'AIMED_BURST' ? Math.atan2(targetY-this.y,targetX-this.x) + (i-2)*0.16 : (i * Math.PI * 2) / bcnt + (this.currentAttack === 'CROSS_BURST' ? Math.PI / bcnt : 0);
            var ep = eprojPool ? eprojPool.acquire() : null;
            if (ep) ep.init(this.x, this.y,
              Math.cos(ang) * bspd, Math.sin(ang) * bspd,
              7, '#ff0077', this.projectileDamage);
          }
          if (this.currentAttack === 'CROSS_BURST') { for (var shot=-1; shot<=1; shot++) { var aim=Math.atan2(targetY-this.y,targetX-this.x)+shot*.22, aimed=eprojPool&&eprojPool.acquire(); if(aimed) aimed.init(this.x,this.y,Math.cos(aim)*bspd*1.25,Math.sin(aim)*bspd*1.25,9,'#66eaff',this.projectileDamage*1.25); } }
          if (gameEngine) gameEngine.shake(0.3, 10);
          this.currentAttack  = null;
          this.attackCooldown = Math.max(0.95, 1.75 - (this.level - 1) * CONFIG.BOSS_ATTACK_DEC);
        } else {
          this.attackPhaseTimer = CONFIG.BOSS_CHARGE_TIME;
          if (gameEngine) gameEngine.shake(0.2, 8);
        }
      }
    } else if (this.attackPhaseTimer > 0) {
      var cspd = CONFIG.BOSS_CHARGE_SPEED + (this.level - 1) * CONFIG.BOSS_CHARGE_SPEED_BONUS;
      this.x += this.chargeDirX * cspd * dt;
      this.y += this.chargeDirY * cspd * dt;
      this.attackPhaseTimer -= dt;
      if (this.attackPhaseTimer <= 0) {
        this.currentAttack  = null;
        this.attackCooldown = Math.max(0.95, 1.75 - (this.level - 1) * CONFIG.BOSS_ATTACK_DEC);
      }
    }
  }

  draw(ctx) {
    ctx.save();
    // Telegraph görselleri
    if ((this.currentAttack === 'NOVA_PULSE' || this.currentAttack === 'AIMED_BURST') && this.telegraphTimer > 0) {
      var r = 1 - (this.telegraphTimer / CONFIG.BOSS_NOVA_TELEGRAPH);
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius * (1 + r * 2.2), 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255, 34, 82, ' + (0.4 + r * 0.6) + ')';
      ctx.lineWidth   = 3; ctx.stroke();
      ctx.fillStyle   = 'rgba(255, 0, 119, ' + (0.08 + r * 0.15) + ')'; ctx.fill();
    } else if (this.currentAttack === 'HEAVY_CHARGE' && this.telegraphTimer > 0) {
      var r2 = 1 - (this.telegraphTimer / CONFIG.BOSS_CHARGE_TELEGRAPH);
      var ang2 = Math.atan2(this.chargeDirY, this.chargeDirX);
      ctx.save(); ctx.translate(this.x, this.y); ctx.rotate(ang2);
      ctx.beginPath();
      ctx.rect(0, -this.radius * 0.8, 340, this.radius * 1.6);
      ctx.fillStyle   = 'rgba(255, 34, 82, ' + (0.1 + r2 * 0.22) + ')'; ctx.fill();
      ctx.strokeStyle = 'rgba(255, 34, 82, ' + (0.5 + r2 * 0.5) + ')';
      ctx.lineWidth   = 2; ctx.stroke(); ctx.restore();
    }

    ctx.translate(this.x, this.y);
    // Görkemli boss silueti: dış enerji halkası, taç dikenleri ve ikinci yörünge.
    ctx.save(); ctx.rotate(-this.rotation * 0.45);
    ctx.strokeStyle = 'rgba(0,243,255,0.88)'; ctx.lineWidth = 3; ctx.shadowBlur = 24; ctx.shadowColor = '#00f3ff';
    ctx.beginPath(); ctx.ellipse(0, 0, this.radius * 1.72, this.radius * 0.72, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(168,46,255,0.9)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(0, 0, this.radius * 1.38, this.radius * 1.38, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
    if (this.level > 1) {
      ctx.beginPath(); ctx.arc(0, 0, this.radius * 1.35, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255, 170, 0, ' + (0.4 + Math.sin(this.rotation * 2) * 0.25) + ')';
      ctx.lineWidth   = 2.2; ctx.setLineDash([6, 6]); ctx.stroke(); ctx.setLineDash([]);
    }

    ctx.save(); ctx.rotate(this.rotation);
    ctx.strokeStyle = '#ff0077'; ctx.fillStyle = 'rgba(255,0,119,0.15)';
    ctx.lineWidth   = 3; ctx.shadowBlur = 20; ctx.shadowColor = '#ff0077';
    ctx.beginPath();
    for (var i = 0; i < 6; i++) {
      var a = (i * Math.PI) / 3;
      var ox = Math.cos(a) * (this.radius * 1.15), oy = Math.sin(a) * (this.radius * 1.15);
      if (i === 0) ctx.moveTo(ox, oy); else ctx.lineTo(ox, oy);
    }
    ctx.closePath(); ctx.stroke(); ctx.fill();
    for (var crown = 0; crown < 8; crown++) {
      var ca = crown * Math.PI / 4;
      ctx.beginPath(); ctx.moveTo(Math.cos(ca) * this.radius * 0.82, Math.sin(ca) * this.radius * 0.82);
      ctx.lineTo(Math.cos(ca) * this.radius * 1.72, Math.sin(ca) * this.radius * 1.72);
      ctx.strokeStyle = crown % 2 ? '#00f3ff' : '#ff0077'; ctx.lineWidth = 3.2; ctx.stroke();
    }
    ctx.restore();

    ctx.save(); ctx.rotate(-this.rotation * 0.6);
    ctx.strokeStyle = '#00f3ff'; ctx.fillStyle = '#1a0d2e';
    ctx.lineWidth   = 3; ctx.shadowBlur = 18; ctx.shadowColor = '#00f3ff';
    ctx.beginPath();
    ctx.moveTo(0, -this.radius * 0.7); ctx.lineTo(this.radius * 0.7, 0);
    ctx.lineTo(0, this.radius * 0.7);  ctx.lineTo(-this.radius * 0.7, 0);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 8, 0, Math.PI * 2);
    ctx.fillStyle   = '#ff2252'; ctx.shadowBlur = 15; ctx.shadowColor = '#ff2252'; ctx.fill();
    ctx.restore();
    ctx.restore();
  }
}

/**
 * Enerji Kristali
 */
class EnergyCrystal {
  constructor(x, y, value) {
    this.x        = x; this.y   = y;
    this.value    = value || CONFIG.CRYSTAL_BASE_VALUE;
    this.radius   = CONFIG.CRYSTAL_RADIUS;
    this.active   = true;
    this.rotation = Math.random() * Math.PI;
    this.lifetime = CONFIG.CRYSTAL_LIFETIME;
    this.magnetRadius = CONFIG.CRYSTAL_MAGNET_RADIUS;
    this.magnetSpeed  = CONFIG.CRYSTAL_MAGNET_SPEED;
  }

  update(dt, playerX, playerY) {
    this.lifetime -= dt;
    this.rotation += dt * 3;
    if (this.lifetime <= 0) { this.active = false; return; }
    var dx   = playerX - this.x, dy = playerY - this.y;
    var dist = Math.hypot(dx, dy);
    if (dist < this.magnetRadius && dist > 0.01) {
      var factor = (1 - dist / this.magnetRadius) * 2.2;
      this.x += (dx / dist) * this.magnetSpeed * factor * dt;
      this.y += (dy / dist) * this.magnetSpeed * factor * dt;
    }
  }

  draw(ctx) {
    ctx.save(); ctx.translate(this.x, this.y); ctx.rotate(this.rotation);
    ctx.strokeStyle = '#00f3ff'; ctx.fillStyle = '#b829ff';
    ctx.lineWidth   = 1.8; ctx.shadowBlur = 12; ctx.shadowColor = '#00f3ff';
    ctx.beginPath();
    ctx.moveTo(0, -this.radius); ctx.lineTo(this.radius * 0.7, 0);
    ctx.lineTo(0, this.radius);  ctx.lineTo(-this.radius * 0.7, 0);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
}

/**
 * Parçacık — havuz ile kullanılır
 */
class Particle {
  constructor() {
    this.x = 0; this.y = 0; this.vx = 0; this.vy = 0;
    this.color   = '#00f3ff';
    this.maxLife = 0.5; this.life = 0;
    this.size    = 2;
    this.active  = false;
  }

  init(x, y, color, speed, life) {
    this.x       = x; this.y   = y;
    this.color   = color  || '#00f3ff';
    this.maxLife = life   || 0.5;
    this.life    = this.maxLife;
    this.size    = Math.random() * 3 + 1.5;
    this.active  = true;
    var angle = Math.random() * Math.PI * 2;
    var spd   = (Math.random() * 0.8 + 0.3) * (speed || 120);
    this.vx   = Math.cos(angle) * spd;
    this.vy   = Math.sin(angle) * spd;
  }

  update(dt) {
    this.life -= dt;
    this.x += this.vx * dt; this.y += this.vy * dt;
    this.vx *= 0.94; this.vy *= 0.94;
    if (this.life <= 0) this.active = false;
  }

  draw(ctx) {
    var alpha = Math.max(0, this.life / this.maxLife);
    ctx.save();
    ctx.fillStyle   = this.color;
    ctx.globalAlpha = alpha;
    ctx.shadowBlur  = 6; ctx.shadowColor = this.color;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

// ============================================================================
// 2.5. IZGARA TABANLI ÇARPIŞMA OPTİMİZASYONU (Spatial Grid)
// ============================================================================
class SpatialGrid {
  constructor(cellSize) {
    this.cellSize = cellSize || CONFIG.GRID_CELL_SIZE;
    this.cells    = {};
  }

  /** Izgarayı her kare başında temizle. */
  clear() {
    this.cells = {};
  }

  /** Nesneyi uygun hücreye ekle. */
  insert(obj) {
    var key = this._key(obj.x, obj.y);
    if (!this.cells[key]) this.cells[key] = [];
    this.cells[key].push(obj);
  }

  /** Verilen konuma komşu hücrelerdeki nesneleri döndür. */
  query(x, y, r) {
    var minCX = Math.floor((x - r) / this.cellSize);
    var maxCX = Math.floor((x + r) / this.cellSize);
    var minCY = Math.floor((y - r) / this.cellSize);
    var maxCY = Math.floor((y + r) / this.cellSize);
    var result = [];
    for (var cx = minCX; cx <= maxCX; cx++) {
      for (var cy = minCY; cy <= maxCY; cy++) {
        var key = cx + '|' + cy;
        if (this.cells[key]) {
          for (var i = 0; i < this.cells[key].length; i++) {
            result.push(this.cells[key][i]);
          }
        }
      }
    }
    return result;
  }

  _key(x, y) {
    return Math.floor(x / this.cellSize) + '|' + Math.floor(y / this.cellSize);
  }
}

// ============================================================================
// 3. ANA OYUN YÖNETİCİSİ (Game Engine)
// ============================================================================
class GameEngine {
  constructor() {
    this.canvas = document.getElementById('gameCanvas');
    this.ctx    = this.canvas.getContext('2d');
    this.sound  = new SoundEngine();

    // Ekran Boyutları
    this.width  = window.innerWidth;
    this.height = window.innerHeight;

    // Oyun Durumu
    this.state = 'MENU';

    // Skor ve İstatistikler
    this.score        = 0;
    this.survivalTime = 0;
    this.enemiesKilled = 0;

    // XP ve Seviye
    this.level           = 1;
    this.currentXP       = 0;
    this.maxXP           = 50;
    this.pendingLevelUps = 0;
    this.initUpgrades();

    // Dalga Sistemi
    this.currentWave         = 1;
    this.dimension           = 'neon';
    this.visitedDimensions   = [];
    this._dimensionChoiceOrder = [];
    this.waveState           = 'ACTIVE';
    this.waveEnemiesTotal    = CONFIG.WAVE1_ENEMIES;
    this.waveEnemiesSpawned  = 0;
    this.waveMaxSimultaneous = CONFIG.WAVE1_SIMULTANEOUS;
    this.intermissionTimer   = 0;
    this.boss                = null;
    this.waveBannerTimeout   = null;

    // Varlıklar
    this.player       = new Player(this.width / 2, this.height / 2);
    this.enemies      = [];
    this.soundWaves   = [];
    this.crystals     = [];
    this.ammoPickups  = [];
    this.ammoRefillTimer = 25.0;
    this.lastShotAt = -Infinity;

    // --- Nesne Havuzları ---
    this.particlePool = new ObjectPool(
      function() { return new Particle(); },
      function(p) { p.active = false; },
      CONFIG.PARTICLE_POOL_SIZE
    );
    this.projPool = new ObjectPool(
      function() { return new Projectile(); },
      function(p) { p.active = false; },
      CONFIG.PROJ_POOL_SIZE
    );
    this.eprojPool = new ObjectPool(
      function() { return new EnemyProjectile(); },
      function(p) { p.active = false; },
      CONFIG.EPROJ_POOL_SIZE
    );
    this.dmgNumPool = new ObjectPool(
      function() { return new DamageNumber(); },
      function(d) { d.active = false; },
      CONFIG.FX_DMGNUM_POOL
    );

    // Izgara
    this.grid = new SpatialGrid(CONFIG.GRID_CELL_SIZE);

    // Spawn Uyarıları (SpawnWarning listesi — havuzsuz, az sayıda)
    this.spawnWarnings = [];

    // Spawn
    this.spawnTimer = 0;

    // Ekran Sallantısı
    this.screenShakeTime      = 0;
    this.screenShakeIntensity = 0;

    // Hit-Stop: kaç kare daha fizik dondurulsun
    this.hitStopFrames = 0;

    // Arka plan atmosfer zaman sayacı
    this._bgAtmoTimer = 0;

    // Düşük can nabız fazı
    this._lowHealthPhase = 0;

    // Girdi
    this.input = {
      keys: {}, mouseAngle: 0, hasMouseAngle: false,
      mouseX: this.width / 2, mouseY: this.height / 2
    };

    // Fixed Timestep — birikmiş süre
    this.accumulator = 0;
    this.lastTime    = performance.now();

    // FPS Ölçümü (Debug için)
    this._fpsSamples  = [];
    this._fpsLastTime = performance.now();
    this.currentFPS   = 60;

    // Debug Paneli
    this.debugVisible = false;
    this.debugPowerMode = false;
    this._debugPowerSnapshot = null;
    this._buildDebugPanel();

    // DOM Elementleri
    this.dom = {
      hud:             document.getElementById('hud'),
      mainMenu:        document.getElementById('main-menu'),
      howToModal:      document.getElementById('how-to-modal'),
      settingsModal:   document.getElementById('settings-modal'),
      btnCloseSettings: document.getElementById('btn-close-settings'),
      btnBackSettings:  document.getElementById('btn-back-settings'),
      btnSettings:      document.getElementById('btn-settings'),
      volumeSlider:     document.getElementById('volume-slider'),
      volumeValText:    document.getElementById('volume-val-text'),
      pauseVolumeSlider: document.getElementById('pause-volume-slider'),
      pauseVolumeVal:   document.getElementById('pause-volume-val'),
      btnSettingsAudioToggle: document.getElementById('btn-settings-audio-toggle'),
      btnResetStats:    document.getElementById('btn-reset-stats'),
      pauseScreen:      document.getElementById('pause-screen'),
      gameOverScreen:   document.getElementById('game-over-screen'),
      levelupScreen:    document.getElementById('levelup-screen'),
      dimensionScreen:  document.getElementById('dimension-screen'),
      victoryScreen:    document.getElementById('victory-screen'),
      upgradeCardsContainer: document.getElementById('upgrade-cards-container'),
      waveValue:        document.getElementById('wave-value'),
      waveEnemiesLeft:  document.getElementById('wave-enemies-left'),
      bossHud:          document.getElementById('boss-hud'),
      bossName:         document.querySelector('.boss-name'),
      bossHealthFill:   document.getElementById('boss-health-fill'),
      bossHealthVal:    document.getElementById('boss-health-val'),
      bossHealthMax:    document.getElementById('boss-health-max'),
      waveBanner:       document.getElementById('wave-banner'),
      waveBannerTitle:  document.getElementById('wave-banner-title'),
      waveBannerSub:    document.getElementById('wave-banner-sub'),
      healthBar:        document.getElementById('health-bar-fill'),
      ammoBar:          document.getElementById('ammo-bar-fill'),
      ammoValue:        document.getElementById('ammo-value'),
      ammoMaxValue:     document.getElementById('ammo-max-value'),
      ammoRefill:       document.getElementById('ammo-refill-value'),
      healthValue:      document.getElementById('health-value'),
      maxHealthValue:   document.getElementById('max-health-value'),
      levelValue:       document.getElementById('level-value'),
      xpBar:            document.getElementById('xp-bar-fill'),
      xpValue:          document.getElementById('xp-value'),
      xpMaxValue:       document.getElementById('xp-max-value'),
      timerValue:       document.getElementById('timer-value'),
      scoreValue:       document.getElementById('score-value'),
      echoBar:          document.getElementById('echo-cooldown-fill'),
      echoStatus:       document.getElementById('echo-status'),
      shiftBar:         document.getElementById('shift-cooldown-fill'),
      shiftStatus:      document.getElementById('shift-status'),
      menuBestScore:    document.getElementById('menu-best-score'),
      menuBestTime:     document.getElementById('menu-best-time'),
      menuBestWave:     document.getElementById('menu-best-wave'),
      statHighScore:    document.getElementById('stat-high-score'),
      statBestTime:     document.getElementById('stat-best-time'),
      statHighWave:     document.getElementById('stat-high-wave'),
      statTotalKills:   document.getElementById('stat-total-kills'),
      statGamesPlayed:  document.getElementById('stat-games-played'),
      finalTime:        document.getElementById('final-time'),
      finalScore:       document.getElementById('final-score'),
      finalKills:       document.getElementById('final-kills'),
      finalWave:        document.getElementById('final-wave'),
      finalLevel:       document.getElementById('final-level'),
      finalBestScore:   document.getElementById('final-best-score'),
      newRecordBanner:  document.getElementById('new-record-banner'),
      audioToggleText:  document.getElementById('audio-toggle-text')
    };

    this.loadStats();
    this.setupEvents();
    this.updateStatsDisplay();
    this.syncAudioUI();
    this.resizeCanvas();
    this.loop = this.loop.bind(this);
    requestAnimationFrame(this.loop);
  }

  // --------------------------------------------------------------------------
  // DEBUG PANELİ
  // --------------------------------------------------------------------------
  _buildDebugPanel() {
    var panel = document.createElement('div');
    panel.id = 'debug-panel';
    panel.style.cssText = [
      'position:fixed', 'top:8px', 'right:8px', 'z-index:9999',
      'background:rgba(0,0,0,0.82)', 'border:1px solid #00f3ff',
      'color:#00f3ff', 'font:13px/1.6 monospace', 'padding:10px 14px',
      'border-radius:4px', 'pointer-events:none', 'display:none',
      'min-width:220px', 'box-shadow:0 0 12px rgba(0,243,255,0.3)'
    ].join(';');
    panel.innerHTML = [
      '<div style="color:#ff0077;font-weight:bold;margin-bottom:4px">⚙ DEBUG [F3]</div>',
      '<div id="dbg-fps">FPS: --</div>',
      '<div id="dbg-state">Durum: MENU</div>',
      '<div id="dbg-wave">Dalga: --</div>',
      '<div id="dbg-enemies">Düşman: 0</div>',
      '<div id="dbg-proj">Mermi: 0 / 0</div>',
      '<div id="dbg-particles">Parçacık: 0</div>',
      '<div id="dbg-crystals">Kristal: 0</div>',
      '<div id="dbg-pools">Havuz P/EP/Part: 0/0/0</div>',
      '<div style="margin-top:6px;pointer-events:auto"><button id="dbg-btn-advance3" style="background:#00a8c8;border:0;color:white;padding:5px 9px;cursor:pointer;font-weight:bold">+3 DALGA</button></div>',
      '<div style="margin-top:5px;pointer-events:auto"><button id="dbg-btn-power" style="background:#58d64b;border:0;color:#071507;padding:5px 9px;cursor:pointer;font-weight:bold">GÜÇ MODU: KAPALI</button></div>',
      '<div style="margin-top:5px;pointer-events:auto"><button id="dbg-btn-boss-test" style="background:#ff8a24;border:0;color:#1b1000;padding:5px 9px;cursor:pointer;font-weight:bold">6. SEVİYE BOSS TESTİ</button></div>',
      '<div style="margin-top:5px;pointer-events:auto"><button id="dbg-btn-choice-test" style="background:#d34cff;border:0;color:#fff;padding:5px 9px;cursor:pointer;font-weight:bold">SEÇİM EKRANI TESTİ</button></div>',
      '<div id="dbg-fixeddt">Fixed dt: ' + CONFIG.FIXED_DT.toFixed(4) + 's</div>',
      '<div style="margin-top:6px;border-top:1px solid #333;padding-top:6px;pointer-events:auto">',
        '<button id="dbg-btn-stress" style="',
          'background:#ff0077;border:none;color:#fff;font:bold 11px monospace;',
          'padding:3px 8px;cursor:pointer;border-radius:3px;margin-right:4px">',
          'Stres (+20)</button>',
        '<button id="dbg-btn-skip-wave" style="',
          'background:#a82eff;border:none;color:#fff;font:bold 11px monospace;',
          'padding:3px 8px;cursor:pointer;border-radius:3px">',
          'Skip Dalga</button>',
      '</div>'
    ].join('');
    document.body.appendChild(panel);
    this._debugPanel = panel;
    this._dbgFps      = document.getElementById('dbg-fps');
    this._dbgState    = document.getElementById('dbg-state');
    this._dbgWave     = document.getElementById('dbg-wave');
    this._dbgEnemies  = document.getElementById('dbg-enemies');
    this._dbgProj     = document.getElementById('dbg-proj');
    this._dbgParticles = document.getElementById('dbg-particles');
    this._dbgCrystals = document.getElementById('dbg-crystals');
    this._dbgPools    = document.getElementById('dbg-pools');
    var self = this;
    document.getElementById('dbg-btn-stress').addEventListener('click', function() {
      self._stressSpawn(20);
    });
    document.getElementById('dbg-btn-skip-wave').addEventListener('click', function() { self._debugSkipWave(); });
    document.getElementById('dbg-btn-advance3').addEventListener('click', function() { self._debugAdvance3Waves(); });
    document.getElementById('dbg-btn-power').addEventListener('click', function() { self._toggleDebugPower(); });
    document.getElementById('dbg-btn-boss-test').addEventListener('click', function() { self._debugStartBossTest(); });
    document.getElementById('dbg-btn-choice-test').addEventListener('click', function() { self._debugOpenChoiceTest(); });
  }

  _updateDebugPanel() {
    if (!this.debugVisible) return;
    this._dbgFps.innerText      = 'FPS: ' + this.currentFPS.toFixed(1);
    this._dbgState.innerText    = T('Durum: ') + this.state;
    this._dbgWave.innerText     = T('Dalga: ') + this.currentWave + ' [' + this.waveState + ']';
    this._dbgEnemies.innerText  = T('Düşman: ') + this.enemies.length +
      (this.boss && this.boss.active ? ' +BOSS' : '');
    this._dbgProj.innerText     = T('Mermi P/EP: ') + this.projPool.active.length +
      ' / ' + this.eprojPool.active.length;
    this._dbgParticles.innerText = T('Parçacık: ') + this.particlePool.active.length;
    this._dbgCrystals.innerText = T('Kristal: ') + this.crystals.length;
    this._dbgPools.innerText    = T('Pool serbest P/EP/Part: ') +
      this.projPool.pool.length + '/' +
      this.eprojPool.pool.length + '/' +
      this.particlePool.pool.length;
  }

  /** Stres testi: n adet rastgele düşman doğur. */
  _stressSpawn(n) {
    if (this.state !== 'PLAYING') return;
    for (var i = 0; i < n; i++) {
      var side = Math.floor(Math.random() * 4);
      var x, y;
      if (side === 0) { x = Math.random() * this.width; y = -40; }
      else if (side === 1) { x = this.width + 40; y = Math.random() * this.height; }
      else if (side === 2) { x = Math.random() * this.width; y = this.height + 40; }
      else { x = -40; y = Math.random() * this.height; }
      var types = ['hunter', 'jumper', 'watcher', 'poisoner', 'bulwark'];
      var type  = types[Math.floor(Math.random() * types.length)];
      this.enemies.push(new Enemy(x, y, type, 1.0));
    }
  }

  _toggleDebugPower() {
    if (this.state !== 'PLAYING') return;
    var p = this.player;
    var keys = ['maxHealth','health','baseSpeed','echoCooldown','shiftCooldown','dashSpeed','echoRadiusMultiplier','echoDamage','echoStunDuration','projectileDamage','projectileSpeed','ammoMax','ammo','invulnerableTimer'];
    if (!this.debugPowerMode) {
      this._debugPowerSnapshot = {};
      keys.forEach(function(k) { this._debugPowerSnapshot[k] = p[k]; }, this);
      this.debugPowerMode = true;
      p.maxHealth = 1000000; p.health = p.maxHealth; p.baseSpeed *= 1.6;
      p.echoCooldown = 0.12; p.shiftCooldown = 0.12; p.dashSpeed *= 1.8;
      p.echoRadiusMultiplier = 3; p.echoDamage = 1000000; p.projectileDamage = 1000000;
      p.ammoMax = 1000000; p.ammo = p.ammoMax; p.invulnerableTimer = 1;
    } else {
      var saved = this._debugPowerSnapshot;
      keys.forEach(function(k) { p[k] = saved[k]; });
      this._debugPowerSnapshot = null;
      this.debugPowerMode = false;
    }
    var button = document.getElementById('dbg-btn-power');
    if (button) button.innerText = T('GÜÇ MODU: ') + (this.debugPowerMode ? T('AÇIK') : T('KAPALI'));
    this.updateHUD();
  }

  _debugAdvance3Waves() {
    if (this.state !== 'PLAYING' || this.waveState === 'BOSS' || this.currentWave >= 6) return;
    this.enemies = []; this.spawnWarnings = [];
    var steps = Math.min(3, 6 - this.currentWave);
    for (var i = 0; i < steps; i++) {
      this.startNextWave();
      if (i < steps - 1) { this.enemies = []; this.spawnWarnings = []; this.waveEnemiesSpawned = 0; }
    }
  }

  /** Dalga atlatma: mevcut dalgayı zorla bitir. */
  _debugSkipWave() {
    if (this.state !== 'PLAYING' || this.waveState === 'BOSS') return;
    this.enemies = []; this.spawnWarnings = [];
    this.waveEnemiesSpawned = this.waveEnemiesTotal;
    if (this.currentWave >= 6) this.spawnBoss();
    else this.startWaveIntermission();
  }

  /** F3: doğrudan 6. dalga bossunu başlatır; mevcut koşu ve boyut ilerlemesi korunur. */
  _debugStartBossTest() {
    if (this.state !== 'PLAYING' || this.waveState === 'BOSS') return;
    this.enemies = []; this.spawnWarnings = []; this.boss = null;
    this.currentWave = 6; this.waveState = 'ACTIVE';
    this.waveEnemiesTotal = 0; this.waveEnemiesSpawned = 0; this.spawnTimer = 0;
    this.spawnBoss();
    if (this._retroResize) this._retroResize();
  }

  /** F3: boss karşılaşmasını atlayıp boyut seçiminin açılmasını doğrular. */
  _debugOpenChoiceTest() {
    if (this.state !== 'PLAYING') return;
    this.enemies = []; this.spawnWarnings = []; this.boss = null;
    this.currentWave = 6; this.waveState = 'BOSS';
    this.spawnBoss();
    this.boss.health = 0; this.boss.active = false;
    this.onBossKilled();
  }

  // --------------------------------------------------------------------------
  // YÜKSELTİLEBİLİR ÖZELLİKLER
  // --------------------------------------------------------------------------
  initUpgrades() {
    this.upgrades = {
      amplifier: {
        id: 'amplifier', title: 'Amplifier',
        desc: 'ECHO ses dalgasının etki alanını ve hasarını artırır.',
        icon: '🔊', level: 0, maxLevel: 5,
        statDesc: function(lvl) { return (I18N.lang === 'en' ? 'Wave Area: +' + ((lvl + 1) * 20) + '%' : 'Dalga Alanı: +%' + ((lvl + 1) * 20)) + T(' | Hasar: +') + ((lvl + 1) * 15); },
        apply: function(player) {
          player.echoRadiusMultiplier += CONFIG.UPGRADE_AMPLIFIER_RADIUS;
          player.echoDamage           += CONFIG.UPGRADE_AMPLIFIER_DAMAGE;
          player.echoCooldown = Math.max(CONFIG.UPGRADE_AMPLIFIER_CD_MIN, player.echoCooldown - CONFIG.UPGRADE_AMPLIFIER_CD_DEC);
        }
      },
      overdrive: {
        id: 'overdrive', title: 'Overdrive',
        desc: 'Rezonans mermilerinin vuruş gücünü ve nüfuz etkisini yükseltir.',
        icon: '⚡', level: 0, maxLevel: 5,
        statDesc: function(lvl) { return T('Mermi Hasarı: +') + ((lvl + 1) * 12) + ' DMG'; },
        apply: function(player) {
          player.projectileDamage += CONFIG.UPGRADE_OVERDRIVE_DAMAGE;
        }
      },
      vitality: {
        id: 'vitality', title: 'Vitality',
        desc: 'Maksimum nano-gövde canını artırır ve anında tamir protokolü uygular.',
        icon: '💖', level: 0, maxLevel: 5,
        statDesc: function() { return T('Maks. Can: +30 HP | +30 Anında İyileşme'); },
        apply: function(player) {
          player.maxHealth += CONFIG.UPGRADE_VITALITY_HP;
          player.heal(CONFIG.UPGRADE_VITALITY_HP);
        }
      },
      resonance: {
        id: 'resonance', title: 'Resonance',
        desc: 'Mermi hızını artırır ve düşmanların sersemleme süresini uzatır.',
        icon: '🌀', level: 0, maxLevel: 5,
        statDesc: function() { return T('Mermi Hızı: +%18 | Sersemletme: +0.4s'); },
        apply: function(player) {
          player.projectileSpeed   += CONFIG.UPGRADE_RESONANCE_SPEED;
          player.echoStunDuration  += CONFIG.UPGRADE_RESONANCE_STUN;
        }
      },
      swift: {
        id: 'swift', title: 'Swift Movement',
        desc: 'Oyuncunun hareket hızını artırır.',
        icon: '🚀', level: 0, maxLevel: 5,
        statDesc: function() { return T('Hareket Hızı: +40'); },
        apply: function(player) { player.baseSpeed += CONFIG.UPGRADE_SWIFT_SPEED; }
      },
      phaseCapacitor: {
        id: 'phaseCapacitor', title: 'Faz Kapasitörü',
        desc: '15. seviyeden itibaren SHIFT bekleme süresini 0,1 saniye azaltır.',
        icon: '⏱', level: 0, maxLevel: 8,
        statDesc: function() { return T('SHIFT bekleme süresi: -0,1 sn'); },
        apply: function(player) { player.shiftCooldown = Math.max(0.2, Math.round((player.shiftCooldown - 0.1) * 10) / 10); }
      }
    };
  }

  resetUpgrades() { this.initUpgrades(); }

  // --------------------------------------------------------------------------
  // İSTATİSTİKLER
  // --------------------------------------------------------------------------
  loadStats() {
    try {
      var data = JSON.parse(localStorage.getItem('echoshift_stats')) || {};
      this.stats = {
        highScore:    data.highScore    || 0,
        bestTime:     data.bestTime     || 0,
        highestWave:  data.highestWave  || 1,
        totalKills:   data.totalKills   || 0,
        gamesPlayed:  data.gamesPlayed  || 0
      };
    } catch (e) {
      this.stats = { highScore: 0, bestTime: 0, highestWave: 1, totalKills: 0, gamesPlayed: 0 };
    }
  }

  saveStats() {
    try { localStorage.setItem('echoshift_stats', JSON.stringify(this.stats)); } catch (e) {}
  }

  updateStatsDisplay() {
    if (!this.stats) return;
    if (this.dom.menuBestScore) this.dom.menuBestScore.innerText = this.stats.highScore;
    if (this.dom.menuBestTime)  this.dom.menuBestTime.innerText  = this.formatTime(this.stats.bestTime);
    if (this.dom.menuBestWave)  this.dom.menuBestWave.innerText  = T('DALGA ') + this.stats.highestWave;
    if (this.dom.statHighScore)   this.dom.statHighScore.innerText   = this.stats.highScore;
    if (this.dom.statBestTime)    this.dom.statBestTime.innerText    = this.formatTime(this.stats.bestTime);
    if (this.dom.statHighWave)    this.dom.statHighWave.innerText    = T('DALGA ') + this.stats.highestWave;
    if (this.dom.statTotalKills)  this.dom.statTotalKills.innerText  = this.stats.totalKills;
    if (this.dom.statGamesPlayed) this.dom.statGamesPlayed.innerText = this.stats.gamesPlayed;
  }

  resetStats() {
    if (confirm(T('Tüm kariyer istatistikleri ve rekorlar sıfırlansın mı?'))) {
      this.stats = { highScore: 0, bestTime: 0, highestWave: 1, totalKills: 0, gamesPlayed: 0 };
      this.saveStats(); this.updateStatsDisplay(); this.sound.playUiClick();
    }
  }

  recordGameEnd() {
    if (!this.stats) this.loadStats();
    this.stats.gamesPlayed++;
    this.stats.totalKills += this.enemiesKilled;
    var isNewHighScore = false, isNewBestTime = false;
    if (this.score > this.stats.highScore)             { this.stats.highScore   = this.score;           isNewHighScore = true; }
    if (this.survivalTime > this.stats.bestTime)       { this.stats.bestTime    = this.survivalTime;     isNewBestTime  = true; }
    if (this.currentWave > this.stats.highestWave)     { this.stats.highestWave = this.currentWave; }
    this.saveStats(); this.updateStatsDisplay();
    return { isNewHighScore: isNewHighScore, isNewBestTime: isNewBestTime };
  }

  // --------------------------------------------------------------------------
  // SES & AYARLAR
  // --------------------------------------------------------------------------
  showSettings()  { this.sound.playUiClick(); if (this.dom.settingsModal) this.dom.settingsModal.classList.remove('hidden'); this.syncAudioUI(); this.updateStatsDisplay(); }
  hideSettings()  { this.sound.playUiClick(); if (this.dom.settingsModal) this.dom.settingsModal.classList.add('hidden'); }
  showHowTo()     { this.dom.howToModal.classList.remove('hidden'); }
  hideHowTo()     { this.dom.howToModal.classList.add('hidden'); }

  syncAudioUI() {
    var isEnabled = this.sound.enabled;
    var vol       = Math.round(this.sound.volume * 100);
    var txt       = isEnabled ? T('SES: AÇIK') : T('SES: KAPALI');
    if (this.dom.audioToggleText)          this.dom.audioToggleText.innerText       = txt;
    if (this.dom.btnSettingsAudioToggle)   this.dom.btnSettingsAudioToggle.innerText = txt;
    if (this.dom.volumeSlider)             this.dom.volumeSlider.value              = vol;
    if (this.dom.volumeValText)            this.dom.volumeValText.innerText          = vol + '%';
    if (this.dom.pauseVolumeSlider)        this.dom.pauseVolumeSlider.value          = vol;
    if (this.dom.pauseVolumeVal)           this.dom.pauseVolumeVal.innerText         = vol + '%';
  }

  refreshLanguage() {
    try { this.syncAudioUI(); this.updateStatsDisplay(); if (this.updateHUD) this.updateHUD(); } catch (e) {}
    var pb = document.getElementById('dbg-btn-power');
    if (pb) pb.innerText = T('GÜÇ MODU: ') + (this.debugPowerMode ? T('AÇIK') : T('KAPALI'));
  }

  setVolumeFromUI(percent)  { this.sound.setVolume(percent / 100); this.syncAudioUI(); }
  toggleSoundFromUI()       { this.sound.toggle(); this.syncAudioUI(); }

  resizeCanvas() {
    this.width  = window.innerWidth;
    this.height = window.innerHeight;
    if (this.canvas) { this.canvas.width = this.width; this.canvas.height = this.height; }
  }

  // --------------------------------------------------------------------------
  // GİRDİ OLAYLARI
  // --------------------------------------------------------------------------
  setupEvents() {
    var self = this;
    window.addEventListener('resize', function() { self.resizeCanvas(); });

    window.addEventListener('keydown', function(e) {
      self.sound.init();
      self.input.keys[e.code] = true;

      // F3: Debug paneli aç/kapat
      if (self.state === 'DIMENSION_SELECT' && ['Digit1','Numpad1','Digit2','Numpad2','Digit3','Numpad3','Digit4','Numpad4'].indexOf(e.code) >= 0) { e.preventDefault(); self.chooseDimensionByIndex(parseInt(e.code.slice(-1),10)-1); return; }
      if (e.code === 'F3') {
        e.preventDefault();
        self.debugVisible = !self.debugVisible;
        self._debugPanel.style.display = self.debugVisible ? 'block' : 'none';
        return;
      }

      // ESC
      if (e.code === 'Escape') {
        e.preventDefault();
        if (self.dom.settingsModal && !self.dom.settingsModal.classList.contains('hidden')) { self.hideSettings(); return; }
        if (self.dom.howToModal   && !self.dom.howToModal.classList.contains('hidden'))     { self.hideHowTo();   return; }
        if (self.state === 'LEVELUP') return;
        if (self.state === 'PLAYING') self.pauseGame();
        else if (self.state === 'PAUSED') self.resumeGame();
        return;
      }

      // R: Yeniden başlat
      if (e.code === 'KeyR' && (self.state === 'PAUSED' || self.state === 'GAMEOVER')) { e.preventDefault(); self.startGame(); return; }

      // Enter: Yeniden başlat (ölüm ekranı)
      if (e.code === 'Enter' && self.state === 'GAMEOVER') { e.preventDefault(); self.startGame(); return; }

      // M: Ana menü
      if (e.code === 'KeyM' && (self.state === 'PAUSED' || self.state === 'GAMEOVER')) { e.preventDefault(); self.goToMenu(); return; }

      // 1/2/3: Yükseltme seçimi
      if (self.state === 'LEVELUP') {
        if (e.code === 'Digit1' || e.code === 'Numpad1') { e.preventDefault(); self.selectUpgradeByIndex(0); return; }
        if (e.code === 'Digit2' || e.code === 'Numpad2') { e.preventDefault(); self.selectUpgradeByIndex(1); return; }
        if (e.code === 'Digit3' || e.code === 'Numpad3') { e.preventDefault(); self.selectUpgradeByIndex(2); return; }
      }

      // SPACE: ECHO
      if (e.code === 'Space' && self.state === 'PLAYING') { e.preventDefault(); self.triggerEchoWave(); return; }

      // SHIFT: Dash
      if ((e.code === 'ShiftLeft' || e.code === 'ShiftRight') && self.state === 'PLAYING') { e.preventDefault(); self.triggerShiftDash(); return; }
    });

    window.addEventListener('keyup', function(e) { self.input.keys[e.code] = false; });

    window.addEventListener('mousemove', function(e) {
      self.input.mouseX = e.clientX; self.input.mouseY = e.clientY;
      if (self.player) {
        self.input.mouseAngle  = Math.atan2(e.clientY - self.player.y, e.clientX - self.player.x);
        self.input.hasMouseAngle = true;
      }
    });

    // Tek tıklama = tek atış. Basılı tutma otomatik ateş üretmez; 12 CPS kesin üst sınırdır.
    window.addEventListener('mousedown', function(e) {
      if (e.button === 0 && self.state === 'PLAYING') { self.sound.init(); self.fireProjectile(); }
    });

    // Sekme gizlenince/açılınca zaman sıçraması önle
    document.addEventListener('visibilitychange', function() {
      if (!document.hidden) {
        self.lastTime    = performance.now();
        self.accumulator = 0;
      }
    });

    // Menü butonları
    var btnStart = document.getElementById('btn-start');
    if (btnStart) btnStart.addEventListener('click', function() { self.sound.init(); self.startGame(); });

    var btnHowTo = document.getElementById('btn-how-to');
    if (btnHowTo) btnHowTo.addEventListener('click', function() { self.showHowTo(); });

    var btnCloseHowTo = document.getElementById('btn-close-how-to');
    if (btnCloseHowTo) btnCloseHowTo.addEventListener('click', function() { self.hideHowTo(); });

    var btnBackHowTo = document.getElementById('btn-back-how-to');
    if (btnBackHowTo) btnBackHowTo.addEventListener('click', function() { self.hideHowTo(); });

    if (this.dom.btnSettings)      this.dom.btnSettings.addEventListener('click',      function() { self.showSettings(); });
    if (this.dom.btnCloseSettings) this.dom.btnCloseSettings.addEventListener('click', function() { self.hideSettings(); });
    if (this.dom.btnBackSettings)  this.dom.btnBackSettings.addEventListener('click',  function() { self.hideSettings(); });
    if (this.dom.btnSettingsAudioToggle) this.dom.btnSettingsAudioToggle.addEventListener('click', function() { self.toggleSoundFromUI(); });
    if (this.dom.btnResetStats)    this.dom.btnResetStats.addEventListener('click',    function() { self.resetStats(); });
    if (this.dom.volumeSlider)     this.dom.volumeSlider.addEventListener('input',     function(e) { self.setVolumeFromUI(e.target.value); });
    if (this.dom.pauseVolumeSlider) this.dom.pauseVolumeSlider.addEventListener('input', function(e) { self.setVolumeFromUI(e.target.value); });

    var btnAudio = document.getElementById('btn-audio-toggle');
    if (btnAudio) btnAudio.addEventListener('click', function() { self.sound.init(); self.toggleSoundFromUI(); });

    var btnResume = document.getElementById('btn-resume');
    if (btnResume) btnResume.addEventListener('click', function() { self.resumeGame(); });

    var btnRestartPause = document.getElementById('btn-restart-pause');
    if (btnRestartPause) btnRestartPause.addEventListener('click', function() { self.startGame(); });

    var btnMenuPause = document.getElementById('btn-menu-pause');
    if (btnMenuPause) btnMenuPause.addEventListener('click', function() { self.goToMenu(); });

    var btnRestart = document.getElementById('btn-restart');
    if (btnRestart) btnRestart.addEventListener('click', function() { self.startGame(); });

    var btnMenuDeath = document.getElementById('btn-menu-death');
    if (btnMenuDeath) btnMenuDeath.addEventListener('click', function() { self.goToMenu(); });
  }

  // --------------------------------------------------------------------------
  // OYUN DURUM YÖNETİMİ
  // --------------------------------------------------------------------------
  startGame() {
    this.sound.init();
    this.state = 'PLAYING';
    this.debugPowerMode = false; this._debugPowerSnapshot = null;
    var powerButton = document.getElementById('dbg-btn-power'); if (powerButton) powerButton.innerText = T('GÜÇ MODU: KAPALI');
    delete document.body.dataset.dimension;

    this.dom.mainMenu.classList.add('hidden');
    this.dom.howToModal.classList.add('hidden');
    this.dom.pauseScreen.classList.add('hidden');
    this.dom.gameOverScreen.classList.add('hidden');
    this.dom.levelupScreen.classList.add('hidden');
    if (this.dom.dimensionScreen) this.dom.dimensionScreen.classList.add('hidden');
    if (this.dom.victoryScreen) this.dom.victoryScreen.classList.add('hidden');
    if (this.dom.bossHud)    this.dom.bossHud.classList.add('hidden');
    if (this.dom.waveBanner) {
      this.dom.waveBanner.classList.add('hidden');
      this.dom.waveBanner.classList.remove('wave-pulse-active');
    }
    if (this.waveBannerTimeout) clearTimeout(this.waveBannerTimeout);
    this.dom.hud.classList.remove('hidden');

    // Sıfırla
    this.score            = 0;
    this.survivalTime     = 0;
    this.enemiesKilled    = 0;
    this.spawnTimer       = 0;
    this.currentWave      = 1;
    this.dimension        = 'neon';
    this.visitedDimensions = []; this._dimensionChoiceOrder = [];
    this.waveState        = 'ACTIVE';
    this.waveEnemiesTotal = CONFIG.WAVE1_ENEMIES;
    this.waveEnemiesSpawned  = 0;
    this.waveMaxSimultaneous = CONFIG.WAVE1_SIMULTANEOUS;
    this.intermissionTimer   = 0;
    this.boss             = null;

    // Havuzları temizle
    this.projPool.active  = []; this.projPool.pool  = [];
    this.eprojPool.active = []; this.eprojPool.pool = [];
    this.particlePool.active = []; this.particlePool.pool = [];
    this.dmgNumPool.active = []; this.dmgNumPool.pool = [];

    // FX state sıfırla
    this.spawnWarnings   = [];
    this.hitStopFrames   = 0;
    this._bgAtmoTimer    = 0;
    this._lowHealthPhase = 0;

    this.level           = 1;
    this.currentXP       = 0;
    this.maxXP           = 50;
    this.pendingLevelUps = 0;
    this.resetUpgrades();

    this.player.reset(this.width / 2, this.height / 2);
    this.enemies    = [];
    this.soundWaves = [];
    this.crystals   = [];
    this.ammoPickups = [];
    this.ammoRefillTimer = 25.0;
    this.lastShotAt = -Infinity;

    // Fixed timestep sıfırla
    this.accumulator = 0;
    this.lastTime    = performance.now();

    this.showWaveBanner(T(T('DALGA ')) + '01', T('ANOMALİ İSTİLASI BAŞLIYOR'));
    this.sound.playWaveAlert();
    for (var i = 0; i < 2; i++) this.spawnEnemy();
    this.updateHUD();
  }

  pauseGame() {
    if (this.state !== 'PLAYING') return;
    this.state = 'PAUSED';
    this.dom.pauseScreen.classList.remove('hidden');
  }

  resumeGame() {
    if (this.state !== 'PAUSED') return;
    this.state = 'PLAYING';
    this.dom.pauseScreen.classList.add('hidden');
    // Duraklatma sonrası delta sıçramasını önle
    this.lastTime    = performance.now();
    this.accumulator = 0;
  }

  goToMenu() {
    this.state = 'MENU';
    if (this.waveBannerTimeout) clearTimeout(this.waveBannerTimeout);
    if (this.dom.bossHud)    this.dom.bossHud.classList.add('hidden');
    if (this.dom.waveBanner) { this.dom.waveBanner.classList.add('hidden'); this.dom.waveBanner.classList.remove('wave-pulse-active'); }
    if (this.dom.settingsModal) this.dom.settingsModal.classList.add('hidden');
    this.dom.hud.classList.add('hidden');
    this.dom.pauseScreen.classList.add('hidden');
    this.dom.gameOverScreen.classList.add('hidden');
    this.dom.levelupScreen.classList.add('hidden');
    this.dom.howToModal.classList.add('hidden');
    this.updateStatsDisplay();
    this.dom.mainMenu.classList.remove('hidden');
  }

  triggerGameOver() {
    this.state = 'GAMEOVER';
    if (this.waveBannerTimeout) clearTimeout(this.waveBannerTimeout);
    if (this.dom.bossHud)    this.dom.bossHud.classList.add('hidden');
    if (this.dom.waveBanner) { this.dom.waveBanner.classList.add('hidden'); this.dom.waveBanner.classList.remove('wave-pulse-active'); }
    this.sound.playGameOver();
    this.shake(0.6, 18);
    var rec = this.recordGameEnd();
    if (this.dom.finalTime)    this.dom.finalTime.innerText    = this.formatTime(this.survivalTime);
    if (this.dom.finalScore)   this.dom.finalScore.innerText   = this.score;
    if (this.dom.finalKills)   this.dom.finalKills.innerText   = this.enemiesKilled;
    if (this.dom.finalWave)    this.dom.finalWave.innerText    = T('DALGA ') + this.currentWave;
    if (this.dom.finalLevel)   this.dom.finalLevel.innerText   = 'LVL ' + this.level;
    if (this.dom.finalBestScore) this.dom.finalBestScore.innerText = this.stats.highScore;
    if (this.dom.newRecordBanner) {
      if (rec && (rec.isNewHighScore || rec.isNewBestTime)) this.dom.newRecordBanner.classList.remove('hidden');
      else this.dom.newRecordBanner.classList.add('hidden');
    }
    this.dom.hud.classList.add('hidden');
    this.dom.gameOverScreen.classList.remove('hidden');
  }

  // --------------------------------------------------------------------------
  // XP & SEVİYE ATLAMA
  // --------------------------------------------------------------------------
  addXP(amount) {
    this.currentXP += amount;
    var leveled = false;
    while (this.currentXP >= this.maxXP) {
      this.currentXP -= this.maxXP;
      this.level++;
      // Seviye başına yalnızca +5 kapasite; toplam kapasite 150'yi aşamaz.
      this.player.ammoMax = Math.min(CONFIG.PLAYER_AMMO_MAX_CAP,
        this.player.ammoMax + CONFIG.PLAYER_AMMO_LEVEL_BONUS);
      this.player.ammo = Math.min(this.player.ammo, this.player.ammoMax);
      this.maxXP = Math.floor(50 * Math.pow(1.35, this.level - 1));
      this.pendingLevelUps++;
      leveled = true;
    }
    this.updateHUD();
    if (leveled && this.state === 'PLAYING') this.showLevelUpModal();
  }

  showLevelUpModal() {
    this.state = 'LEVELUP';
    this.sound.playLevelUp();
    var available = Object.keys(this.upgrades)
      .map(function(k) { return this.upgrades[k]; }.bind(this))
      .filter(function(u) { return u.level < u.maxLevel && (u.id !== 'phaseCapacitor' || this.level >= 15); }.bind(this));

    if (available.length === 0) {
      this.player.heal(50); this.score += 500; this.pendingLevelUps--;
      if (this.pendingLevelUps > 0) { this.showLevelUpModal(); }
      else { this.dom.levelupScreen.classList.add('hidden'); this.state = 'PLAYING'; this.lastTime = performance.now(); this.accumulator = 0; }
      return;
    }

    var shuffled = available.slice().sort(function() { return Math.random() - 0.5; });
    var selected = shuffled.slice(0, 3);
    this.currentLevelUpOptions = selected;

    this.dom.upgradeCardsContainer.innerHTML = '';
    var self = this;
    selected.forEach(function(up, index) {
      var card = document.createElement('div');
      card.className = 'upgrade-card';
      card.tabIndex  = 0;
      card.setAttribute('role', 'button');
      card.setAttribute('aria-label', (index + 1) + ': ' + T(up.title) + ' - ' + T(up.desc));
      var isNew        = up.level === 0;
      var levelTagText = isNew ? T('YENİ PROTOKOL') : ('LVL ' + up.level + ' ➔ ' + (up.level + 1));
      var levelTagClass = isNew ? 'tag-new' : 'tag-upgrade';
      card.innerHTML = '<div>' +
        '<div class="upgrade-top-row">' +
          '<div class="upgrade-icon-box">' + up.icon + '</div>' +
          '<div class="upgrade-level-tag ' + levelTagClass + '">' + levelTagText + '</div>' +
        '</div>' +
        '<div class="upgrade-card-name">' + T(up.title) + '</div>' +
        '<div class="upgrade-card-desc">' + T(up.desc) + '</div>' +
        '</div><div>' +
        '<div class="upgrade-stat-badge">' + up.statDesc(up.level) + '</div>' +
        '<div class="upgrade-action-hint"><span style="color:#00f3ff;font-weight:700;">[' + (index + 1) + T(']</span> SEÇMEK İÇİN TIKLA</div>') +
        '</div>';
      card.addEventListener('click', function() { self.selectUpgrade(up.id); });
      card.addEventListener('keydown', function(ev) {
        if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); self.selectUpgrade(up.id); }
      });
      self.dom.upgradeCardsContainer.appendChild(card);
    });

    this.dom.levelupScreen.classList.remove('hidden');
    var firstCard = this.dom.upgradeCardsContainer.querySelector('.upgrade-card');
    if (firstCard) firstCard.focus();
  }

  selectUpgradeByIndex(idx) {
    if (this.currentLevelUpOptions && this.currentLevelUpOptions[idx]) {
      this.selectUpgrade(this.currentLevelUpOptions[idx].id);
    }
  }

  selectUpgrade(upgradeId) {
    var up = this.upgrades[upgradeId];
    if (up && up.level < up.maxLevel) { up.apply(this.player); up.level++; this.sound.playUpgradeSelect(); }
    this.pendingLevelUps--;
    if (this.pendingLevelUps > 0) {
      this.showLevelUpModal();
    } else {
      this.dom.levelupScreen.classList.add('hidden');
      this.state = 'PLAYING';
      this.lastTime    = performance.now();
      this.accumulator = 0;
      this.updateHUD();
    }
  }

  // --------------------------------------------------------------------------
  // YETENEK TETİKLEYİCİLER
  // --------------------------------------------------------------------------
  triggerEchoWave() {
    if (this.player.echoTimer > 0) return;
    this.player.echoTimer = this.player.echoCooldown;
    var maxR  = CONFIG.ECHO_RADIUS * this.player.echoRadiusMultiplier;
    var speed = CONFIG.ECHO_GROWTH_SPEED * this.player.echoRadiusMultiplier;
    this.soundWaves.push(new SoundWave(this.player.x, this.player.y,
      maxR, speed, this.player.echoDamage, this.player.echoStunDuration));
    this.sound.playEchoWave();
    this.shake(0.2, 5);
    this._spawnParticles(this.player.x, this.player.y, '#00f3ff', 240, 0.45, 18);
  }

  triggerShiftDash() {
    var moveX = 0, moveY = 0;
    if (this.input.keys['KeyW'] || this.input.keys['ArrowUp'])    moveY -= 1;
    if (this.input.keys['KeyS'] || this.input.keys['ArrowDown'])  moveY += 1;
    if (this.input.keys['KeyA'] || this.input.keys['ArrowLeft'])  moveX -= 1;
    if (this.input.keys['KeyD'] || this.input.keys['ArrowRight']) moveX += 1;
    var ok = this.player.triggerDash(moveX, moveY);
    if (ok) {
      this.sound.playDash(); this.shake(0.15, 6);
      this._spawnParticles(this.player.x, this.player.y, '#a82eff', 160, 0.35, 12);
    }
  }

  fireProjectile() {
    var now = performance.now();
    if (now - this.lastShotAt < (1000 / 12)) return;
    if (!this.player || this.player.ammo <= 0) return;
    this.lastShotAt = now;
    this.player.ammo = Math.max(0, this.player.ammo - 1);
    var angle  = this.player.facingAngle;
    var startD = this.player.radius + 6;
    var sx = this.player.x + Math.cos(angle) * startD;
    var sy = this.player.y + Math.sin(angle) * startD;
    var proj = this.projPool.acquire();
    if (proj) {
      proj.init(sx, sy, angle, this.player.projectileSpeed, this.player.projectileDamage);
      this.sound.playShoot();
      this.updateHUD();
    } else { this.player.ammo = Math.min(this.player.ammoMax, this.player.ammo + 1); }
  }

  // --------------------------------------------------------------------------
  // YARDIMCI: Parçacık üretici (havuz üzerinden)
  // --------------------------------------------------------------------------
  _spawnParticles(x, y, color, speed, life, count) {
    var cap = CONFIG.PARTICLE_SCREEN_MAX - this.particlePool.active.length;
    var n   = Math.min(count, cap);
    for (var i = 0; i < n; i++) {
      var p = this.particlePool.acquire();
      if (p) p.init(x, y, color, speed, life);
    }
  }

  // --------------------------------------------------------------------------
  // DALGA SİSTEMİ
  // --------------------------------------------------------------------------
  showWaveBanner(title, subtitle, duration) {
    duration = duration || 2800;
    if (!this.dom.waveBanner) return;
    if (this.waveBannerTimeout) clearTimeout(this.waveBannerTimeout);
    this.dom.waveBannerTitle.innerText = title;
    this.dom.waveBannerSub.innerText   = subtitle;
    this.dom.waveBanner.classList.remove('hidden');
    this.dom.waveBanner.classList.remove('wave-pulse-active');
    void this.dom.waveBanner.offsetWidth;
    this.dom.waveBanner.classList.add('wave-pulse-active');
    var self = this;
    this.waveBannerTimeout = setTimeout(function() {
      if (self.dom.waveBanner) {
        self.dom.waveBanner.classList.add('hidden');
        self.dom.waveBanner.classList.remove('wave-pulse-active');
      }
    }, duration);
  }

  spawnEnemy(forcedType) {
    var padding = 40, side = Math.floor(Math.random() * 4), x, y;
    if (side === 0)      { x = Math.random() * this.width;  y = -padding; }
    else if (side === 1) { x = this.width + padding;         y = Math.random() * this.height; }
    else if (side === 2) { x = Math.random() * this.width;  y = this.height + padding; }
    else                 { x = -padding;                     y = Math.random() * this.height; }

    var type = forcedType;
    if (!type) {
      var roll = Math.random();
      if (this.currentWave >= 7 && this.dimension === 'station') type = roll < .34 ? 'watcher' : roll < .62 ? 'bulwark' : roll < .82 ? 'jumper' : 'poisoner';
      else if (this.currentWave >= 7 && this.dimension === 'frozen') type = roll < .38 ? 'jumper' : roll < .66 ? 'poisoner' : roll < .86 ? 'watcher' : 'bulwark';
      if (!type) {
      if (this.currentWave === 1) {
        type = roll < 0.8 ? 'hunter' : 'jumper';
      } else if (this.currentWave === 2) {
        if      (roll < 0.5) type = 'hunter';
        else if (roll < 0.8) type = 'jumper';
        else if (roll < 0.93) type = 'watcher';
        else type = 'poisoner';
      } else if (this.currentWave === 3) {
        if      (roll < 0.4) type = 'hunter';
        else if (roll < 0.7) type = 'jumper';
        else if (roll < 0.82) type = 'watcher';
        else if (roll < 0.92) type = 'poisoner';
        else type = 'bulwark';
      } else {
        if      (roll < 0.28) type = 'hunter';
        else if (roll < 0.53) type = 'jumper';
        else if (roll < 0.73) type = 'watcher';
        else if (roll < 0.88) type = 'poisoner';
        else                  type = 'bulwark';
      }
      }
    }

    this.waveEnemiesSpawned++;

    // Ekran dışındaysa uyarı göstermeden doğrudan üret;
    // ekran içindeyse spawn uyarısı göster
    var onScreen = (x >= 0 && x <= this.width && y >= 0 && y <= this.height);
    if (onScreen && CONFIG.FX_INTENSITY > 0) {
      var self    = this;
      var wave    = this.currentWave;
      var warning = new SpawnWarning();
      warning.init(x, y, type, function(wx, wy, wtype) {
        self._actuallySpawnEnemy(wx, wy, wtype, wave);
      });
      this.spawnWarnings.push(warning);
    } else {
      this._actuallySpawnEnemy(x, y, type, this.currentWave);
    }
  }

  /** Düşmanı gerçekten sahaya çıkar (SpawnWarning callback veya doğrudan) */
  _actuallySpawnEnemy(x, y, type, wave) {
    var speedMult = 1.0 + Math.min(0.6, (wave - 1) * 0.1);
    var enemy = new Enemy(x, y, type, speedMult);
    var waveScale = 1 + Math.max(0, wave - 1) * 0.12;
    enemy.maxHealth = Math.round(enemy.maxHealth * waveScale);
    enemy.health = enemy.maxHealth;
    enemy.contactDamage = Math.round(enemy.contactDamage * (1 + Math.max(0, wave - 1) * 0.08));
    enemy.damageMultiplier = 1 + Math.max(0, wave - 1) * 0.08;
    this.enemies.push(enemy);
  }

  updateWave(dt) {
    if (this.waveState === 'ACTIVE') {
      var remaining = this.waveEnemiesTotal - this.waveEnemiesSpawned;
      var active    = this.enemies.length;
      if (remaining <= 0 && active === 0) {
        if (this.currentWave % 3 === 0) this.spawnBoss();
        else                            this.startWaveIntermission();
        return;
      }
      this.spawnTimer += dt;
      var interval = Math.max(CONFIG.SPAWN_INTERVAL_MIN, CONFIG.SPAWN_INTERVAL_BASE - this.currentWave * CONFIG.SPAWN_INTERVAL_DEC);
      if (this.spawnTimer >= interval) {
        this.spawnTimer = 0;
        if (remaining > 0 && active < this.waveMaxSimultaneous) this.spawnEnemy();
      }
    } else if (this.waveState === 'INTERMISSION') {
      this.intermissionTimer -= dt;
      if (this.intermissionTimer <= 0) this.startNextWave();
    }
  }

  startWaveIntermission() {
    this.waveState         = 'INTERMISSION';
    this.intermissionTimer = CONFIG.INTERMISSION_TIME;
    var wStr = this.currentWave < 10 ? '0' + this.currentWave : '' + this.currentWave;
    this.showWaveBanner(T('DALGA ') + wStr + T(' TEMİZLENDİ'), T('YENİ FREKANS YÜKLENİYOR...'), 3200);
    this.sound.playWaveAlert();
  }

  startNextWave() {
    if (this.currentWave >= 6) return;
    this.currentWave++;
    this.waveState          = 'ACTIVE';
    this.waveEnemiesSpawned = 0;
    this.boss = null;
    if (this.dom.bossHud) this.dom.bossHud.classList.add('hidden');

    var subtitle = T('ANOMALİ İSTİLASI DEVAM EDİYOR');
    if (this.currentWave === 1) {
      this.waveEnemiesTotal = CONFIG.WAVE1_ENEMIES;
      this.waveMaxSimultaneous = CONFIG.WAVE1_SIMULTANEOUS;
      subtitle = T('ANOMALİ İSTİLASI BAŞLIYOR');
    } else if (this.currentWave === 2) {
      this.waveEnemiesTotal    = CONFIG.WAVE2_ENEMIES;
      this.waveMaxSimultaneous = CONFIG.WAVE2_SIMULTANEOUS;
      subtitle = T('GÖZCÜLER VE ÇEVİK TEHDİTLER');
    } else if (this.currentWave % 3 === 0) {
      var tier = Math.floor(this.currentWave / 3);
      this.waveEnemiesTotal    = 16 + tier * 5;
      this.waveMaxSimultaneous = 10 + Math.min(6, tier * 2);
      subtitle = T('YOĞUN FREKANS FIRTINASI // KADEME ') + tier;
    } else {
      this.waveEnemiesTotal    = 16 + (this.currentWave - 1) * 3;
      this.waveMaxSimultaneous = Math.min(16, 8 + Math.floor(this.currentWave * 0.8));
      subtitle = T('SONSUZ FREKANS DÖNGÜSÜ');
    }
    var wStr = this.currentWave < 10 ? '0' + this.currentWave : '' + this.currentWave;
    this.showWaveBanner(T('DALGA ') + wStr, subtitle, 3000);
    this.sound.playWaveAlert();
    for (var i = 0; i < 2 && this.waveEnemiesSpawned < this.waveEnemiesTotal; i++) this.spawnEnemy();
  }

  spawnBoss() {
    this.waveState = 'BOSS';
    var bossLevel  = Math.max(1, Math.floor(this.currentWave / 3));
    var empowered = this.currentWave >= 6;
    this.boss = new BossEnemy(this.width / 2, 70, bossLevel, empowered);
    this.boss.dimension = this.dimension;
    var themeBossName = this.dimension === 'ocean' ? T('THALASSA // OKYANUS KORUYUCUSU') : this.dimension === 'virus' ? T('VİRÜS KOLONİSİ') : this.dimension === 'time' ? T('CHRONOS // ZAMAN BOZUCUSU') : this.dimension === 'ash' ? T('VORATH // KÜL DEVİ') : 'NEON SENTINEL';
    if (this.dom.bossHud) {
      if (this.dom.bossName) this.dom.bossName.innerText = empowered ? themeBossName : T('NEXUS REZONANS ÇEKİRDEĞİ // SEVİYE ') + bossLevel;
      this.dom.bossHud.classList.remove('hidden');
      if (this.dom.bossHealthVal)  this.dom.bossHealthVal.innerText  = this.boss.health;
      if (this.dom.bossHealthMax)  this.dom.bossHealthMax.innerText  = this.boss.maxHealth;
      if (this.dom.bossHealthFill) this.dom.bossHealthFill.style.width = '100%';
    }
    this.showWaveBanner(empowered ? themeBossName : T('BÖLGE TEHDİDİ BELİRDİ!'), empowered ? T('BOSS // ') + themeBossName : T('NEXUS REZONANS ÇEKİRDEĞİ (SEVİYE ') + bossLevel + ')', 3800);
    this.sound.playBossAlarm(); this.shake(0.45, 14);
  }

  onBossKilled() {
    // takeDamage() boss'u bu fonksiyon çağrılmadan önce pasifleştirir.
    // Bu nedenle active=false olması yenilgi akışını engellememeli.
    if (!this.boss || this.boss.killHandled) return;
    this.boss.killHandled = true;
    this.boss.active = false;
    var bossLevel = this.boss.level || Math.max(1, Math.floor(this.currentWave / 3));
    this.score += 1500 * bossLevel;
    if (this.dom.bossHud) this.dom.bossHud.classList.add('hidden');
    this._spawnParticles(this.boss.x, this.boss.y, '#ff0077', 240, 0.7, 45);
    this._spawnParticles(this.boss.x, this.boss.y, '#00f3ff', 200, 0.6, 45);
    this._spawnParticles(this.boss.x, this.boss.y, '#a82eff', 160, 0.5, 45);
    var cnt = 10 + bossLevel * 2;
    for (var i = 0; i < cnt; i++) {
      var a = (i * Math.PI * 2) / cnt, d = 30 + Math.random() * 25;
      var crystal = new EnergyCrystal(this.boss.x + Math.cos(a) * d, this.boss.y + Math.sin(a) * d);
      crystal.value = CONFIG.BOSS_CRYSTAL_BASE + bossLevel * CONFIG.BOSS_CRYSTAL_PER_LVL;
      this.crystals.push(crystal);
    }
    this.shake(0.65, 20);
    if (this.currentWave >= 6) {
      if (this.visitedDimensions.length >= 4) {
        this.state = 'VICTORY';
        if (this.dom.victoryScreen) this.dom.victoryScreen.classList.remove('hidden');
      } else {
        this.state = 'DIMENSION_SELECT'; this.waveState = 'INTERMISSION';
        this.renderDimensionChoices();
        if (this.dom.dimensionScreen) this.dom.dimensionScreen.classList.remove('hidden');
      }
    } else {
      this.showWaveBanner(T('TEHDİT ETKİSİZ HALE GETİRİLDİ!'), T('REZONANS ÇEKİRDEĞİ ÇÖKTÜ'), 4000);
      this.waveState = 'INTERMISSION'; this.intermissionTimer = CONFIG.BOSS_INTERMISSION_TIME;
    }
  }

  getDimensionCatalog() {
    return [
      { id:'ocean', name:T('THALASSA // OKYANUS KORUYUCUSU'), desc:T('Derin deniz mabedi · Gelgit halkaları ve biyolüminesan sütunlar'), color:'#21dcff', boss:'THALASSA' },
      { id:'virus', name:T('VİRÜS KOLONİSİ'), desc:T('Enfekte laboratuvar · Spor kümeleri ve zehirli neon damarlar'), color:'#85ff54', boss:T('VİRÜS KOLONİSİ') },
      { id:'time', name:T('ZAMAN BOZUCUSU'), desc:T('Kırık saat mabedi · Dönen rünler ve parçalanmış zaman halkaları'), color:'#ff49c8', boss:'CHRONOS' },
      { id:'ash', name:T('KÜL DEVİ // VORATH'), desc:T('Kor çoraklığı · Lav çatlakları ve bazalt kalıntıları'), color:'#ff762e', boss:'VORATH' }
    ];
  }

  renderDimensionChoices() {
    var grid = document.getElementById('dimension-grid'); if (!grid) return;
    var self = this;
    var available = this.getDimensionCatalog().filter(function(d) { return self.visitedDimensions.indexOf(d.id) < 0; });
    for (var i=available.length-1; i>0; i--) { var j=Math.floor(Math.random()*(i+1)), temp=available[i]; available[i]=available[j]; available[j]=temp; }
    this._dimensionChoiceOrder = available.map(function(d) { return d.id; });
    var title=document.getElementById('dimension-title'), sub=document.getElementById('dimension-subtitle');
    if (title) title.innerText=T('YENİ BOYUT SEÇ');
    if (sub) sub.innerText=T('Keşif ')+this.visitedDimensions.length+T(' / 4 · Her boyut yalnızca bir kez ziyaret edilebilir');
    grid.innerHTML=available.map(function(d,i) {
      return '<button class="dimension-choice" style="--dimension-accent:'+d.color+'" onclick="game.chooseDimensionByIndex('+i+')">' +
        '<span class="dimension-card-image"><span class="dimension-art" aria-hidden="true"></span><i>0'+(i+1)+'</i><em>'+d.boss+'</em><span class="dimension-image-shine"></span></span>' +
        '<span class="dimension-card-copy"><strong>'+d.name+'</strong><small>'+d.desc+T('</small><b>BOYUTA GİR <span>↗</span></b></span></button>');
    }).join('');
  }

  chooseDimensionByIndex(index) {
    if (this.state !== 'DIMENSION_SELECT') return;
    var id=this._dimensionChoiceOrder[index]; if (id) this.chooseDimension(id);
  }

  chooseDimension(id) {
    if (this.state !== 'DIMENSION_SELECT' || this.visitedDimensions.indexOf(id) >= 0) return;
    var choice=this.getDimensionCatalog().find(function(d) { return d.id === id; }); if (!choice) return;
    this.visitedDimensions.push(id); this.dimension=id; document.body.dataset.dimension=id;
    if (this.dom.dimensionScreen) this.dom.dimensionScreen.classList.add('hidden');
    this.state='PLAYING'; this.intermissionTimer=0; this.lastTime=performance.now(); this.accumulator=0;
    this.currentWave=0; this.waveState='INTERMISSION'; this.waveEnemiesSpawned=0;
    this.waveEnemiesTotal=CONFIG.WAVE1_ENEMIES; this.waveMaxSimultaneous=CONFIG.WAVE1_SIMULTANEOUS;
    this.enemies=[]; this.spawnWarnings=[]; this.boss=null;
    if (this._retroResize) this._retroResize();
    this.showWaveBanner(choice.name, choice.desc);
    this.startNextWave();
  }

  onEnemyKilled(enemy) {
    this.enemiesKilled++;
    if (Math.random() < CONFIG.AMMO_PICKUP_CHANCE) this.ammoPickups.push({ x: enemy.x, y: enemy.y, amount: CONFIG.AMMO_PICKUP_AMOUNT, life: 18, phase: Math.random() * Math.PI * 2, active: true });
    this.score += 25;
    var drops = Math.random() < 0.4 ? 2 : 1;
    for (var i = 0; i < drops; i++) {
      var ox = (Math.random() - 0.5) * 20, oy = (Math.random() - 0.5) * 20;
      this.crystals.push(new EnergyCrystal(enemy.x + ox, enemy.y + oy));
    }
    this._spawnParticles(enemy.x, enemy.y, '#ff0077', 190, 0.6, 20);
    this._spawnParticles(enemy.x, enemy.y, '#a82eff', 140, 0.5, 20);
    // Shake: düşman ölümü
    this.shake(CONFIG.FX_SHAKE_KILL, CONFIG.FX_SHAKE_KILL_I);
  }

  shake(duration, intensity) {
    if (!CONFIG.FX_SHAKE_ON) return;
    var scaled = intensity * CONFIG.FX_INTENSITY;
    // Sadece daha güçlü sarsıntıyı uygula (zayıfı çakıştırma)
    if (scaled * duration >= this.screenShakeIntensity * this.screenShakeTime) {
      this.screenShakeTime      = duration;
      this.screenShakeIntensity = scaled;
    }
  }

  /** Hit-stop: n kare fizik dondurulsun */
  hitStop(frames) {
    var f = Math.round(frames * CONFIG.FX_INTENSITY);
    if (f > this.hitStopFrames) this.hitStopFrames = f;
  }

  /** Hasar sayısı üret */
  _spawnDmgNum(x, y, value, color, isCrit) {
    if (CONFIG.FX_INTENSITY <= 0) return;
    var d = this.dmgNumPool.acquire();
    if (d) d.init(x, y, value, color, isCrit);
  }

  formatTime(seconds) {
    var m = Math.floor(seconds / 60), s = Math.floor(seconds % 60);
    return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
  }

  // --------------------------------------------------------------------------
  // HUD GÜNCELLEME
  // --------------------------------------------------------------------------
  updateHUD() {
    var hpPct = Math.max(0, (this.player.health / this.player.maxHealth) * 100);
    this.dom.healthBar.style.width    = hpPct + '%';
    this.dom.healthValue.innerText    = Math.ceil(this.player.health);
    if (this.dom.maxHealthValue) this.dom.maxHealthValue.innerText = Math.ceil(this.player.maxHealth);

    if (this.dom.levelValue) this.dom.levelValue.innerText = this.level;
    if (this.dom.xpValue)    this.dom.xpValue.innerText    = Math.floor(this.currentXP);
    if (this.dom.xpMaxValue) this.dom.xpMaxValue.innerText = this.maxXP;
    if (this.dom.xpBar) {
      var xpPct = Math.min(100, Math.max(0, (this.currentXP / this.maxXP) * 100));
      this.dom.xpBar.style.width = xpPct + '%';
    }

    if (this.dom.waveValue) {
      if      (this.waveState === 'BOSS')         this.dom.waveValue.innerText = T('BOSS // SEVİYE ') + (this.boss ? this.boss.level : 1);
      else if (this.waveState === 'INTERMISSION') this.dom.waveValue.innerText = T('DALGA ') + this.currentWave + T(' ➔ GEÇİŞ');
      else                                        this.dom.waveValue.innerText = T('DALGA ') + this.currentWave;
    }
    if (this.dom.waveEnemiesLeft) {
      if (this.waveState === 'BOSS') {
        this.dom.waveEnemiesLeft.innerText = (this.boss && this.boss.active) ? '1 (BOSS)' : '0';
      } else {
        var rem = (this.waveEnemiesTotal - this.waveEnemiesSpawned) + this.enemies.length;
        this.dom.waveEnemiesLeft.innerText = Math.max(0, rem);
      }
    }

    if (this.dom.bossHud) {
      if (this.boss && this.boss.active && this.waveState === 'BOSS') {
        this.dom.bossHud.classList.remove('hidden');
        var bHpPct = Math.max(0, (this.boss.health / this.boss.maxHealth) * 100);
        if (this.dom.bossHealthFill) this.dom.bossHealthFill.style.width = bHpPct + '%';
        if (this.dom.bossHealthVal)  this.dom.bossHealthVal.innerText    = Math.max(0, Math.ceil(this.boss.health));
        if (this.dom.bossHealthMax)  this.dom.bossHealthMax.innerText    = this.boss.maxHealth;
      } else {
        this.dom.bossHud.classList.add('hidden');
      }
    }

    this.dom.timerValue.innerText = this.formatTime(this.survivalTime);
    this.dom.scoreValue.innerText = this.score;
    if (this.dom.ammoValue) this.dom.ammoValue.innerText = Math.floor(this.player.ammo);
    if (this.dom.ammoMaxValue) this.dom.ammoMaxValue.innerText = Math.floor(this.player.ammoMax);
    if (this.dom.ammoBar) this.dom.ammoBar.style.width = (this.player.ammoMax > 0 ? (this.player.ammo / this.player.ammoMax) * 100 : 0) + '%';
    if (this.dom.ammoRefill) this.dom.ammoRefill.innerText = this.ammoRefillTimer.toFixed(1) + 's';

    var echoRatio = Math.max(0, 1 - (this.player.echoTimer / this.player.echoCooldown));
    this.dom.echoBar.style.width = (echoRatio * 100) + '%';
    if (this.player.echoTimer <= 0) {
      this.dom.echoStatus.innerText = T('HAZIR'); this.dom.echoStatus.className = 'status-ready';
    } else {
      this.dom.echoStatus.innerText = this.player.echoTimer.toFixed(1) + 's'; this.dom.echoStatus.className = 'status-cooldown';
    }

    var shiftRatio = Math.max(0, 1 - (this.player.shiftTimer / this.player.shiftCooldown));
    this.dom.shiftBar.style.width = (shiftRatio * 100) + '%';
    if (this.player.shiftTimer <= 0) {
      this.dom.shiftStatus.innerText = T('HAZIR'); this.dom.shiftStatus.className = 'status-ready';
    } else {
      this.dom.shiftStatus.innerText = this.player.shiftTimer.toFixed(1) + 's'; this.dom.shiftStatus.className = 'status-cooldown';
    }
  }

  // ==========================================================================
  // OYUN DÖNGÜSÜ — SABİT ZAMAN ADIMI (Fixed Timestep)
  // ==========================================================================
  update(dt) {
    // MENU: sadece arka plan partikülleri
    if (this.state === 'MENU') {
      if (Math.random() < 0.1) {
        var p = this.particlePool.acquire();
        if (p) p.init(Math.random() * this.width, Math.random() * this.height, '#00f3ff', 25, 2.0);
      }
      this.particlePool.active.forEach(function(p) { p.update(dt); });
      this.particlePool.recycle();
      return;
    }
    if (this.state !== 'PLAYING') return;

    this.survivalTime += dt;
    if (this.debugPowerMode) { this.player.health = this.player.maxHealth; this.player.ammo = this.player.ammoMax; this.player.echoTimer = 0; this.player.shiftTimer = 0; this.player.invulnerableTimer = 1; }
    this.ammoRefillTimer -= dt;
    if (this.ammoRefillTimer <= 0) {
      // Her 25 saniyede 15 mermi ekle; tam şarjör dolumu yapma.
      this.player.ammo = Math.min(this.player.ammoMax,
        this.player.ammo + CONFIG.AMMO_REFILL_AMOUNT);
      this.ammoRefillTimer = CONFIG.AMMO_REFILL_INTERVAL;
    }
    if (this.player.poisonTimer > 0) {
      this.player.poisonTimer = Math.max(0, this.player.poisonTimer - dt);
      this.player.poisonTickTimer -= dt;
      if (this.player.poisonTickTimer <= 0 && this.player.poisonTimer >= 0) {
        this.player.health = Math.max(0, this.player.health - CONFIG.POISON_DAMAGE_PER_SEC);
        this.player.poisonTickTimer += 1.0;
        this.sound.playPlayerDamage(); this.shake(0.22, 9);
        this._spawnParticles(this.player.x, this.player.y, '#78ff4f', 90, 0.35, 7);
        if (this.player.health <= 0) this.triggerGameOver();
      }
    }
    this.updateWave(dt);
    if (this.screenShakeTime > 0) this.screenShakeTime -= dt;

    // 1. Oyuncu
    this.player.update(dt, this.input, this.width, this.height);

    // 2. Ses Dalgaları (ECHO)
    var self = this;
    this.soundWaves.forEach(function(wave) {
      wave.update(dt);
      self.enemies.forEach(function(enemy) {
        if (!wave.affectedEnemies.has(enemy)) {
          var d = Math.hypot(enemy.x - wave.x, enemy.y - wave.y);
          if (d <= wave.radius + enemy.radius) {
            wave.affectedEnemies.add(enemy);
            enemy.reveal(5.5);
            enemy.stun(wave.stunDuration);
            enemy.takeDamage(wave.damage);
            self._spawnParticles(enemy.x, enemy.y, '#00f3ff', 110, 0.4, 8);
            if (!enemy.active) self.onEnemyKilled(enemy);
          }
        }
      });
      if (self.boss && self.boss.active && !wave.affectedEnemies.has(self.boss)) {
        var db = Math.hypot(self.boss.x - wave.x, self.boss.y - wave.y);
        if (db <= wave.radius + self.boss.radius) {
          wave.affectedEnemies.add(self.boss);
          self.boss.stun(wave.stunDuration);
          self.boss.takeDamage(wave.damage);
          self._spawnParticles(self.boss.x, self.boss.y, '#00f3ff', 140, 0.4, 10);
          if (!self.boss.active) self.onBossKilled();
        }
      }
    });
    this.soundWaves = this.soundWaves.filter(function(w) { return w.active; });

    // 3. Oyuncu Mermileri (havuz)
    var activeProjs = this.projPool.active;
    for (var pi = 0; pi < activeProjs.length; pi++) {
      var proj = activeProjs[pi];
      if (!proj.active) continue;
      proj.update(dt, this.width, this.height);
      if (!proj.active) continue;

      // Izgara sorgusunu kullan
      var nearEnemies = this.grid.query(proj.x, proj.y, proj.radius + 20);
      for (var ni = 0; ni < nearEnemies.length; ni++) {
        var enemy = nearEnemies[ni];
        if (!proj.active || !enemy.active) continue;
        var d2 = Math.hypot(enemy.x - proj.x, enemy.y - proj.y);
        if (d2 <= enemy.radius + proj.radius) {
          proj.active = false;
          enemy.takeDamage(proj.damage);
          this.sound.playHit();
          this._spawnParticles(proj.x, proj.y, '#00f3ff', 120, 0.3, 6);
          if (!enemy.active) this.onEnemyKilled(enemy);
        }
      }
      // Boss
      if (proj.active && this.boss && this.boss.active) {
        var db2 = Math.hypot(this.boss.x - proj.x, this.boss.y - proj.y);
        if (db2 <= this.boss.radius + proj.radius) {
          proj.active = false;
          this.boss.takeDamage(proj.damage);
          this.sound.playHit();
          this._spawnParticles(proj.x, proj.y, '#00f3ff', 130, 0.3, 8);
          if (!this.boss.active) this.onBossKilled();
        }
      }
    }
    this.projPool.recycle();

    // 4. Düşmanlar — Izgara yenile, sonra güncelle
    this.grid.clear();
    for (var ei = 0; ei < this.enemies.length; ei++) {
      this.grid.insert(this.enemies[ei]);
    }

    for (var ei2 = 0; ei2 < this.enemies.length; ei2++) {
      var en = this.enemies[ei2];
      en.update(dt, this.player.x, this.player.y, this.eprojPool);

      // Oyuncu-düşman çarpışması
      var distP = Math.hypot(en.x - this.player.x, en.y - this.player.y);
      if (distP <= en.radius + this.player.radius) {
        if (this.player.isDashing) {
          en.takeDamage(CONFIG.DASH_ENEMY_DAMAGE);
          this.sound.playHit(); this.shake(0.18, 9);
          this._spawnParticles(en.x, en.y, '#ff0077', 180, 0.5, 14);
          if (!en.active) this.onEnemyKilled(en);
        } else {
          var took = this.player.takeDamage(en.contactDamage || CONFIG.HUNTER_CONTACT_DAMAGE);
          if (took) {
            this.sound.playPlayerDamage(); this.shake(0.35, 14);
            this._spawnParticles(this.player.x, this.player.y, '#ff2252', 150, 0.4, 12);
            if (this.player.health <= 0) this.triggerGameOver();
          }
        }
      }
    }

    // Düşman-düşman separation (ızgara ile optimize)
    for (var si = 0; si < this.enemies.length; si++) {
      var e1 = this.enemies[si];
      var near = this.grid.query(e1.x, e1.y, e1.radius * 2 + 2);
      for (var sj = 0; sj < near.length; sj++) {
        var e2 = near[sj];
        if (e2 === e1) continue;
        var sdx = e2.x - e1.x, sdy = e2.y - e1.y;
        var sd  = Math.hypot(sdx, sdy);
        var minD = e1.radius + e2.radius;
        if (sd < minD && sd > 0.001) {
          var overlap = (minD - sd) * 0.5;
          var px = (sdx / sd) * overlap, py = (sdy / sd) * overlap;
          e1.x -= px; e1.y -= py;
          e2.x += px; e2.y += py;
        }
      }
    }
    this.enemies = this.enemies.filter(function(e) { return e.active; });

    // 4.1 Düşman Mermileri
    var activeEProjs = this.eprojPool.active;
    for (var epi = 0; epi < activeEProjs.length; epi++) {
      var ep = activeEProjs[epi];
      if (!ep.active) continue;
      ep.update(dt, this.width, this.height);
      if (!ep.active) continue;
      var dpE = Math.hypot(ep.x - this.player.x, ep.y - this.player.y);
      if (dpE <= ep.radius + this.player.radius) {
        ep.active = false;
        if (this.player.isDashing) {
          this._spawnParticles(ep.x, ep.y, '#00f3ff', 120, 0.3, 6);
        } else {
          var took2 = this.player.takeDamage(ep.damage);
          if (took2) {
            if (ep.isPoison) { this.player.poisonTimer = CONFIG.POISON_DURATION; this.player.poisonTickTimer = 1.0; }
            this.sound.playPlayerDamage(); this.shake(0.25, 10);
            this._spawnParticles(this.player.x, this.player.y, '#ff2252', 130, 0.35, 8);
            if (this.player.health <= 0) this.triggerGameOver();
          }
        }
      }
    }
    this.eprojPool.recycle();

    // 4.2 Boss
    if (this.boss && this.boss.active) {
      this.boss.update(dt, this.player.x, this.player.y, this.eprojPool, this);
      var dbP = Math.hypot(this.boss.x - this.player.x, this.boss.y - this.player.y);
      if (dbP <= this.boss.radius + this.player.radius) {
        if (this.player.isDashing) {
          this.boss.takeDamage(CONFIG.DASH_BOSS_DAMAGE);
          this.sound.playHit(); this.shake(0.25, 12);
          this._spawnParticles(this.boss.x, this.boss.y, '#ff0077', 200, 0.5, 16);
          if (!this.boss.active) this.onBossKilled();
        } else {
          var took3 = this.player.takeDamage(this.boss.contactDamage);
          if (took3) {
            this.sound.playPlayerDamage(); this.shake(0.35, 16);
            this._spawnParticles(this.player.x, this.player.y, '#ff2252', 160, 0.45, 14);
            if (this.player.health <= 0) this.triggerGameOver();
          }
        }
      }
    }

    // 5. Kristaller
    for (var ci = 0; ci < this.crystals.length; ci++) {
      var crystal = this.crystals[ci];
      crystal.update(dt, this.player.x, this.player.y);
      if (!crystal.active) continue;
      var dc = Math.hypot(crystal.x - this.player.x, crystal.y - this.player.y);
      if (dc <= crystal.radius + this.player.radius) {
        crystal.active = false;
        this.score    += crystal.value;
        this.player.heal(CONFIG.CRYSTAL_HEAL_ON_PICKUP);
        this.sound.playCrystalPickup();
        this.addXP(crystal.value);
        this._spawnParticles(crystal.x, crystal.y, '#00f3ff', 90, 0.3, 8);
      }
    }
    this.crystals = this.crystals.filter(function(c) { return c.active; });

    // Mühimmat paketleri: düşmanlardan %20 olasılıkla düşer, oyuncu dokununca 10 mermi verir.
    for (var ai = 0; ai < this.ammoPickups.length; ai++) {
      var ap = this.ammoPickups[ai]; if (!ap.active) continue;
      ap.life -= dt; ap.phase += dt * 4;
      if (ap.life <= 0) { ap.active = false; continue; }
      if (Math.hypot(ap.x - this.player.x, ap.y - this.player.y) < this.player.radius + 13) {
        this.player.ammo = Math.min(this.player.ammoMax, this.player.ammo + ap.amount);
        ap.active = false; this.sound.playCrystalPickup();
        this._spawnParticles(ap.x, ap.y, '#ffd84a', 80, 0.35, 10);
      }
    }
    this.ammoPickups = this.ammoPickups.filter(function(ap) { return ap.active; });

    // 6. Partiküller (havuz)
    this.particlePool.active.forEach(function(p) { p.update(dt); });
    this.particlePool.recycle();

    // HUD
    this.updateHUD();
  }

  // ==========================================================================
  // ÇİZİM
  // ==========================================================================
  draw() {
    this.ctx.clearRect(0, 0, this.width, this.height);
    this.ctx.save();

    // Ekran Sallantısı
    if (this.screenShakeTime > 0) {
      var intensity = this.screenShakeIntensity * (this.screenShakeTime / 0.5);
      this.ctx.translate(
        (Math.random() - 0.5) * intensity * 2,
        (Math.random() - 0.5) * intensity * 2
      );
    }

    this.drawBackgroundGrid();

    // Kristaller
    this.crystals.forEach(function(c) { c.draw(this.ctx); }.bind(this));
    this.ammoPickups.forEach(function(ap) {
      this.ctx.save(); this.ctx.translate(ap.x, ap.y + Math.sin(ap.phase) * 3);
      this.ctx.shadowBlur = 14; this.ctx.shadowColor = '#ffd84a'; this.ctx.fillStyle = '#ffd84a';
      this.ctx.fillRect(-9, -9, 18, 18); this.ctx.fillStyle = '#1a1230'; this.ctx.fillRect(-5, -5, 10, 10);
      this.ctx.fillStyle = '#fff4b0'; this.ctx.fillRect(-2, -6, 4, 12); this.ctx.fillRect(-6, -2, 12, 4);
      this.ctx.restore();
    }.bind(this));

    // Düşmanlar
    this.enemies.forEach(function(e) { e.draw(this.ctx); }.bind(this));

    // Boss
    if (this.boss && this.boss.active) this.boss.draw(this.ctx);

    // Düşman mermileri
    this.eprojPool.active.forEach(function(ep) { if (ep.active) ep.draw(this.ctx); }.bind(this));

    // Oyuncu mermileri
    this.projPool.active.forEach(function(p) { if (p.active) p.draw(this.ctx); }.bind(this));

    // Ses dalgaları
    this.soundWaves.forEach(function(w) { w.draw(this.ctx); }.bind(this));

    // Oyuncu
    if (this.state === 'PLAYING' || this.state === 'PAUSED') this.player.draw(this.ctx);

    // Partiküller
    this.particlePool.active.forEach(function(p) { if (p.active) p.draw(this.ctx); }.bind(this));

    this.drawArenaBorders();
    this.ctx.restore();
  }

  drawBackgroundGrid() {
    var gs = 60;
    this.ctx.strokeStyle = 'rgba(0, 243, 255, 0.035)';
    this.ctx.lineWidth   = 1;
    this.ctx.beginPath();
    for (var x = 0; x < this.width;  x += gs) { this.ctx.moveTo(x, 0); this.ctx.lineTo(x, this.height); }
    for (var y = 0; y < this.height; y += gs)  { this.ctx.moveTo(0, y); this.ctx.lineTo(this.width, y); }
    this.ctx.stroke();

    var grad = this.ctx.createRadialGradient(
      this.width / 2, this.height / 2, 80,
      this.width / 2, this.height / 2, Math.max(this.width, this.height) * 0.7
    );
    grad.addColorStop(0, 'rgba(168, 46, 255, 0.04)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    this.ctx.fillStyle = grad;
    this.ctx.fillRect(0, 0, this.width, this.height);
  }

  drawArenaBorders() {
    this.ctx.save();
    this.ctx.strokeStyle = 'rgba(0, 243, 255, 0.22)';
    this.ctx.lineWidth   = 3; this.ctx.shadowBlur = 10; this.ctx.shadowColor = '#00f3ff';
    this.ctx.strokeRect(6, 6, this.width - 12, this.height - 12);
    var cs = 24;
    this.ctx.strokeStyle = '#00f3ff'; this.ctx.lineWidth = 3;
    // Sol Üst
    this.ctx.beginPath(); this.ctx.moveTo(6, 6 + cs); this.ctx.lineTo(6, 6); this.ctx.lineTo(6 + cs, 6); this.ctx.stroke();
    // Sağ Üst
    this.ctx.beginPath(); this.ctx.moveTo(this.width - 6 - cs, 6); this.ctx.lineTo(this.width - 6, 6); this.ctx.lineTo(this.width - 6, 6 + cs); this.ctx.stroke();
    // Sağ Alt
    this.ctx.beginPath(); this.ctx.moveTo(this.width - 6, this.height - 6 - cs); this.ctx.lineTo(this.width - 6, this.height - 6); this.ctx.lineTo(this.width - 6 - cs, this.height - 6); this.ctx.stroke();
    // Sol Alt
    this.ctx.beginPath(); this.ctx.moveTo(6 + cs, this.height - 6); this.ctx.lineTo(6, this.height - 6); this.ctx.lineTo(6, this.height - 6 - cs); this.ctx.stroke();
    this.ctx.restore();
  }

  // ==========================================================================
  // ANA ANİMASYON DÖNGÜSÜ — SABİT ZAMAN ADIMI
  // ==========================================================================
  loop(currentTime) {
    // FPS Hesaplama
    var fpsDt = (currentTime - this._fpsLastTime) / 1000;
    this._fpsLastTime = currentTime;
    this._fpsSamples.push(fpsDt);
    if (this._fpsSamples.length > 60) this._fpsSamples.shift();
    var avgDt = 0;
    for (var fi = 0; fi < this._fpsSamples.length; fi++) avgDt += this._fpsSamples[fi];
    avgDt /= this._fpsSamples.length;
    this.currentFPS = avgDt > 0 ? 1 / avgDt : 60;

    // Duraklatma / Menü / LevelUp → sadece çiz, fizik yok
    if (this.state === 'PAUSED' || this.state === 'GAMEOVER' || this.state === 'LEVELUP' || this.state === 'DIMENSION_SELECT' || this.state === 'VICTORY') {
      this.lastTime    = currentTime;
      this.accumulator = 0;
      this.draw();
      this._updateDebugPanel();
      requestAnimationFrame(this.loop);
      return;
    }

    // --- Fixed Timestep Logic ---
    var frameTime = (currentTime - this.lastTime) / 1000;
    this.lastTime = currentTime;

    // Sekme dönüşünde veya uzun duraklamada zıplama önleme
    if (frameTime > 0.25) frameTime = 0.25;

    this.accumulator += frameTime;

    var steps = 0;
    while (this.accumulator >= CONFIG.FIXED_DT && steps < CONFIG.MAX_STEPS_PER_FRAME) {
      this.update(CONFIG.FIXED_DT);
      this.accumulator -= CONFIG.FIXED_DT;
      steps++;
    }

    this.draw();
    this._updateDebugPanel();
    requestAnimationFrame(this.loop);
  }
}

// Oyun Başlatıcı
window.addEventListener('DOMContentLoaded', function() {
  window.game = new GameEngine();
  var langBtn = document.getElementById('btn-lang');
  if (langBtn) langBtn.addEventListener('click', function() { window.game.sound.playUiClick(); I18N.toggle(); });
  I18N.apply(document.body);
});
