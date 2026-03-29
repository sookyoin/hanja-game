/**
 * AssetGenerator - Runtime Canvas texture generator for the Hanja learning game.
 * Generates all game visuals programmatically using Phaser 3 Graphics.
 * No external image assets required.
 */
class AssetGenerator {

  /**
   * Generate all game textures and register them with the Phaser texture manager.
   * Call this once during a scene's create() phase.
   * @param {Phaser.Scene} scene
   */
  static THIEF_COUNT = 5;

  static generateAll(scene) {
    this._generatePoliceCar(scene);
    this._generateThiefVariants(scene);
    this._generateBomb(scene);
    this._generateClouds(scene);
    this._generateExplosionParticle(scene);
    this._generateStar(scene);
    this._generateButtonBg(scene, 'btn-bg', 0x4488dd, 0x3366aa);
    this._generateButtonBg(scene, 'btn-bg-correct', 0x44bb44, 0x228822);
    this._generateButtonBg(scene, 'btn-bg-wrong', 0xdd4444, 0xaa2222);
    this._generateAmbulance(scene);
  }

  // ---------------------------------------------------------------
  // AMBULANCE (120 x 60)
  // ---------------------------------------------------------------
  static _generateAmbulance(scene) {
    const w = 120, h = 60;
    const g = scene.make.graphics({ x: 0, y: 0, add: false });

    // Main body (white box)
    g.fillStyle(0xffffff, 1);
    g.fillRoundedRect(10, 10, 90, 35, 6);
    g.lineStyle(2, 0xcccccc, 1);
    g.strokeRoundedRect(10, 10, 90, 35, 6);

    // Red cross
    g.fillStyle(0xff2222, 1);
    g.fillRect(45, 16, 18, 6);
    g.fillRect(51, 10, 6, 18);

    // Red stripe along bottom
    g.fillStyle(0xff3333, 1);
    g.fillRect(10, 35, 90, 6);

    // Cab/front section
    g.fillStyle(0xeeeeee, 1);
    g.fillRoundedRect(90, 15, 25, 30, { tl: 0, tr: 8, bl: 0, br: 8 });
    g.lineStyle(2, 0xcccccc, 1);
    g.strokeRoundedRect(90, 15, 25, 30, { tl: 0, tr: 8, bl: 0, br: 8 });

    // Windshield
    g.fillStyle(0x88ccff, 0.85);
    g.fillRoundedRect(95, 17, 17, 14, { tl: 0, tr: 6, bl: 0, br: 0 });

    // Siren light on top
    g.fillStyle(0xff0000, 1);
    g.fillRoundedRect(40, 4, 16, 8, 3);
    g.fillStyle(0xff6666, 0.5);
    g.fillCircle(48, 8, 8);

    // Blue siren
    g.fillStyle(0x0044ff, 1);
    g.fillRoundedRect(58, 4, 16, 8, 3);
    g.fillStyle(0x6688ff, 0.5);
    g.fillCircle(66, 8, 8);

    // Wheels
    g.fillStyle(0x333333, 1);
    g.fillCircle(30, 48, 8);
    g.fillCircle(90, 48, 8);
    g.fillStyle(0x666666, 1);
    g.fillCircle(30, 48, 4);
    g.fillCircle(90, 48, 4);

    // Headlight
    g.fillStyle(0xffee55, 1);
    g.fillCircle(115, 35, 3);

    g.generateTexture('ambulance', w, h);
    g.destroy();
  }

  // ---------------------------------------------------------------
  // POLICE CAR (160 x 90)
  // ---------------------------------------------------------------
  static _generatePoliceCar(scene) {
    const w = 160, h = 90;
    const g = scene.make.graphics({ x: 0, y: 0, add: false });

    // --- Jet exhaust flame at the back ---
    g.fillStyle(0xff6600, 0.9);
    g.fillTriangle(0, 48, 18, 38, 18, 58);
    g.fillStyle(0xffcc00, 0.85);
    g.fillTriangle(4, 48, 16, 41, 16, 55);
    g.fillStyle(0xffffff, 0.7);
    g.fillTriangle(8, 48, 14, 44, 14, 52);

    // --- Wings (behind car body) ---
    // Left wing (top)
    g.fillStyle(0x6699cc, 1);
    g.beginPath();
    g.moveTo(50, 32);
    g.lineTo(30, 10);
    g.lineTo(55, 14);
    g.lineTo(70, 30);
    g.closePath();
    g.fillPath();
    g.lineStyle(2, 0x334466, 1);
    g.strokePath();

    // Right wing (bottom)
    g.fillStyle(0x6699cc, 1);
    g.beginPath();
    g.moveTo(50, 62);
    g.lineTo(30, 84);
    g.lineTo(55, 80);
    g.lineTo(70, 64);
    g.closePath();
    g.fillPath();
    g.lineStyle(2, 0x334466, 1);
    g.strokePath();

    // --- Main car body (sleek sports car shape) ---
    // Lower body - white
    g.fillStyle(0xffffff, 1);
    g.fillRoundedRect(20, 36, 120, 26, 12);

    // Upper body - blue
    g.fillStyle(0x2266cc, 1);
    g.fillRoundedRect(25, 28, 110, 22, 10);

    // Bold outline for body
    g.lineStyle(3, 0x1a1a2e, 1);
    g.strokeRoundedRect(20, 28, 122, 36, 12);

    // Blue stripe on lower body
    g.fillStyle(0x2266cc, 1);
    g.fillRoundedRect(22, 44, 116, 8, 4);

    // --- Windshield ---
    g.fillStyle(0x88ccff, 0.85);
    g.beginPath();
    g.moveTo(110, 30);
    g.lineTo(140, 34);
    g.lineTo(140, 56);
    g.lineTo(110, 60);
    g.closePath();
    g.fillPath();
    g.lineStyle(2, 0x1a1a2e, 1);
    g.strokePath();

    // Windshield glare
    g.fillStyle(0xffffff, 0.35);
    g.beginPath();
    g.moveTo(115, 33);
    g.lineTo(132, 36);
    g.lineTo(130, 44);
    g.lineTo(114, 42);
    g.closePath();
    g.fillPath();

    // --- Front bumper / nose ---
    g.fillStyle(0xdddddd, 1);
    g.fillRoundedRect(138, 38, 16, 18, 6);
    g.lineStyle(2, 0x1a1a2e, 1);
    g.strokeRoundedRect(138, 38, 16, 18, 6);

    // Headlight
    g.fillStyle(0xffee55, 1);
    g.fillCircle(150, 44, 4);
    g.fillCircle(150, 50, 4);

    // --- KNIFE mounted on front ---
    // Blade (silver, sleek triangle)
    g.fillStyle(0xddeeff, 1);
    g.beginPath();
    g.moveTo(154, 42);
    g.lineTo(192, 47);
    g.lineTo(154, 52);
    g.closePath();
    g.fillPath();
    // Blade edge highlight
    g.fillStyle(0xffffff, 0.6);
    g.beginPath();
    g.moveTo(156, 43);
    g.lineTo(188, 47);
    g.lineTo(156, 47);
    g.closePath();
    g.fillPath();
    // Blade outline
    g.lineStyle(1.5, 0x8899aa, 1);
    g.beginPath();
    g.moveTo(154, 42);
    g.lineTo(192, 47);
    g.lineTo(154, 52);
    g.closePath();
    g.strokePath();
    // Guard (gold crosspiece)
    g.fillStyle(0xddaa22, 1);
    g.fillRect(151, 40, 5, 14);
    g.lineStyle(1, 0xaa7711, 1);
    g.strokeRect(151, 40, 5, 14);
    // Handle (dark grip)
    g.fillStyle(0x553311, 1);
    g.fillRoundedRect(143, 42, 10, 10, 2);
    g.lineStyle(1, 0x331100, 1);
    g.strokeRoundedRect(143, 42, 10, 10, 2);
    // Handle grip lines
    g.lineStyle(1, 0x774422, 0.7);
    g.beginPath();
    g.moveTo(145, 44); g.lineTo(151, 44);
    g.moveTo(145, 46); g.lineTo(151, 46);
    g.moveTo(145, 48); g.lineTo(151, 48);
    g.moveTo(145, 50); g.lineTo(151, 50);
    g.strokePath();

    // --- Police lights on top ---
    // Light bar base
    g.fillStyle(0x333333, 1);
    g.fillRoundedRect(60, 22, 40, 8, 3);

    // Red light
    g.fillStyle(0xff2222, 1);
    g.fillCircle(70, 24, 6);
    g.fillStyle(0xff8888, 0.5);
    g.fillCircle(70, 24, 9);

    // Blue light
    g.fillStyle(0x2255ff, 1);
    g.fillCircle(90, 24, 6);
    g.fillStyle(0x88aaff, 0.5);
    g.fillCircle(90, 24, 9);

    // --- Rear tail light ---
    g.fillStyle(0xff3333, 1);
    g.fillCircle(24, 42, 3);
    g.fillCircle(24, 52, 3);

    // --- Small wheel bumps (decorative, since it flies) ---
    g.fillStyle(0x333333, 1);
    g.fillEllipse(55, 64, 16, 8);
    g.fillEllipse(115, 64, 16, 8);
    g.fillStyle(0x666666, 1);
    g.fillEllipse(55, 64, 10, 5);
    g.fillEllipse(115, 64, 10, 5);

    g.generateTexture('police-car', 200, h);
    g.destroy();
  }

  // ---------------------------------------------------------------
  // THIEF VARIANTS (5 different designs)
  // ---------------------------------------------------------------
  static _generateThiefVariants(scene) {
    const variants = [
      { key: 'thief-1', body: 0x2a2a2a, stripe: 0x555555, cape: 0x8833aa, hat: 0x222222, skin: 0xffcc99, acc: 'moneybag' },
      { key: 'thief-2', body: 0x1a3a1a, stripe: 0x2d5a2d, cape: 0xcc3333, hat: 0x333333, skin: 0xeebb88, acc: 'crowbar' },
      { key: 'thief-3', body: 0x2a2a4a, stripe: 0x4444aa, cape: 0xdd8800, hat: 0x111144, skin: 0xffddaa, acc: 'flashlight' },
      { key: 'thief-4', body: 0x3a1a1a, stripe: 0x883333, cape: 0x33aa33, hat: 0x441111, skin: 0xddaa77, acc: 'key' },
      { key: 'thief-5', body: 0x333333, stripe: 0x666666, cape: 0x4488dd, hat: 0x222244, skin: 0xffcc99, acc: 'bomb' },
    ];

    for (const v of variants) {
      this._generateOneThief(scene, v);
    }
  }

  static _generateOneThief(scene, v) {
    const w = 100, h = 130;
    const g = scene.make.graphics({ x: 0, y: 0, add: false });

    // --- Cape ---
    g.fillStyle(v.cape, 0.7);
    g.beginPath();
    g.moveTo(30, 50); g.lineTo(5, 90); g.lineTo(10, 120); g.lineTo(35, 100); g.lineTo(50, 55);
    g.closePath();
    g.fillPath();

    // --- Body ---
    g.fillStyle(v.body, 1);
    g.fillRoundedRect(25, 45, 50, 55, 8);
    g.lineStyle(2, 0x111111, 1);
    g.strokeRoundedRect(25, 45, 50, 55, 8);
    // Stripes
    g.lineStyle(3, v.stripe, 1);
    for (let y = 55; y < 95; y += 10) {
      g.beginPath(); g.moveTo(27, y); g.lineTo(73, y); g.strokePath();
    }

    // --- Arms ---
    g.fillStyle(v.body, 1);
    g.fillRoundedRect(10, 52, 18, 10, 5);
    g.fillRoundedRect(72, 52, 18, 10, 5);
    // Hands
    g.fillStyle(v.skin, 1);
    g.fillCircle(12, 57, 6); g.fillCircle(88, 57, 6);
    g.lineStyle(1.5, 0xcc9966, 1);
    g.strokeCircle(12, 57, 6); g.strokeCircle(88, 57, 6);

    // --- Legs ---
    g.fillStyle(0x333344, 1);
    g.fillRoundedRect(30, 96, 16, 28, 5);
    g.fillRoundedRect(54, 96, 16, 28, 5);
    // Shoes
    g.fillStyle(0x222222, 1);
    g.fillRoundedRect(28, 118, 20, 10, 4);
    g.fillRoundedRect(52, 118, 20, 10, 4);

    // --- Head ---
    g.fillStyle(v.skin, 1);
    g.fillCircle(50, 26, 22);
    g.lineStyle(2, 0xcc9966, 1);
    g.strokeCircle(50, 26, 22);

    // --- Hat ---
    g.fillStyle(v.hat, 1);
    g.beginPath(); g.arc(50, 20, 22, Math.PI, 0, false); g.closePath(); g.fillPath();
    g.fillRoundedRect(26, 16, 48, 8, 3);

    // --- Eye mask ---
    g.fillStyle(0x111111, 1);
    g.fillRoundedRect(30, 20, 40, 12, 6);
    // Eyes
    g.fillStyle(0xffffff, 1);
    g.fillCircle(40, 26, 5); g.fillCircle(60, 26, 5);
    // Pupils (different expressions per variant)
    g.fillStyle(0x111111, 1);
    if (v.acc === 'crowbar') {
      // Angry eyes - pupils up
      g.fillCircle(42, 24, 2.5); g.fillCircle(62, 24, 2.5);
    } else if (v.acc === 'flashlight') {
      // Sneaky eyes - pupils to the side
      g.fillCircle(43, 26, 2.5); g.fillCircle(63, 26, 2.5);
    } else if (v.acc === 'bomb') {
      // Wide eyes
      g.fillCircle(40, 26, 3); g.fillCircle(60, 26, 3);
    } else {
      g.fillCircle(41, 26, 2.5); g.fillCircle(61, 26, 2.5);
    }

    // --- Mouth (different expressions) ---
    g.lineStyle(2, 0x993333, 1);
    if (v.acc === 'crowbar') {
      // Frowning
      g.beginPath(); g.arc(50, 42, 6, Math.PI + 0.3, -0.3, false); g.strokePath();
    } else if (v.acc === 'key') {
      // "O" mouth surprised
      g.fillStyle(0x993333, 1); g.fillCircle(50, 37, 4);
    } else {
      // Grin
      g.beginPath(); g.arc(50, 36, 8, 0.2, Math.PI - 0.2, false); g.strokePath();
    }

    // --- Accessory in hand ---
    if (v.acc === 'moneybag') {
      g.fillStyle(0xccaa44, 1); g.fillCircle(88, 50, 9);
      g.lineStyle(1.5, 0x886622, 1); g.strokeCircle(88, 50, 9);
      g.fillStyle(0x886622, 1);
      g.fillRect(86, 46, 4, 9); g.fillRect(84, 48, 8, 2); g.fillRect(84, 52, 8, 2);
    } else if (v.acc === 'crowbar') {
      // Red crowbar
      g.lineStyle(4, 0x888888, 1);
      g.beginPath(); g.moveTo(88, 48); g.lineTo(88, 70); g.strokePath();
      g.beginPath(); g.arc(92, 48, 4, Math.PI, 0, true); g.strokePath();
    } else if (v.acc === 'flashlight') {
      // Yellow flashlight
      g.fillStyle(0x444444, 1); g.fillRoundedRect(82, 48, 12, 18, 3);
      g.fillStyle(0xffee44, 1); g.fillCircle(88, 48, 5);
      g.fillStyle(0xffff88, 0.4); g.fillCircle(88, 48, 8);
    } else if (v.acc === 'key') {
      // Skeleton key
      g.fillStyle(0xccaa22, 1); g.fillCircle(88, 50, 6);
      g.fillStyle(v.body, 1); g.fillCircle(88, 50, 3);
      g.fillStyle(0xccaa22, 1); g.fillRect(86, 56, 4, 12);
      g.fillRect(84, 62, 4, 3); g.fillRect(84, 66, 6, 3);
    } else if (v.acc === 'bomb') {
      // Mini bomb
      g.fillStyle(0x222222, 1); g.fillCircle(88, 54, 7);
      g.lineStyle(2, 0x665544, 1);
      g.beginPath(); g.moveTo(88, 47); g.lineTo(90, 42); g.strokePath();
      g.fillStyle(0xffaa00, 0.9); g.fillCircle(90, 41, 3);
    }

    g.generateTexture(v.key, w, h);
    g.destroy();
  }

  // ---------------------------------------------------------------
  // BOMB (30 x 40)
  // ---------------------------------------------------------------
  static _generateBomb(scene) {
    const w = 30, h = 40;
    const g = scene.make.graphics({ x: 0, y: 0, add: false });

    // Fuse string
    g.lineStyle(2, 0x665544, 1);
    g.beginPath();
    g.moveTo(15, 14);
    g.lineTo(17, 8);
    g.lineTo(14, 4);
    g.strokePath();

    // Spark / flame at fuse tip
    g.fillStyle(0xffaa00, 0.9);
    g.fillCircle(14, 3, 4);
    g.fillStyle(0xffee44, 0.95);
    g.fillCircle(14, 3, 2.5);
    g.fillStyle(0xffffff, 0.8);
    g.fillCircle(14, 2, 1.2);

    // Bomb body (round black ball)
    g.fillStyle(0x222222, 1);
    g.fillCircle(15, 25, 13);
    g.lineStyle(2, 0x111111, 1);
    g.strokeCircle(15, 25, 13);

    // Highlight / sheen
    g.fillStyle(0x555555, 0.6);
    g.fillCircle(10, 21, 4);
    g.fillStyle(0x888888, 0.4);
    g.fillCircle(9, 20, 2);

    // Fuse base cap
    g.fillStyle(0x666666, 1);
    g.fillRect(11, 12, 8, 4);
    g.lineStyle(1, 0x444444, 1);
    g.strokeRect(11, 12, 8, 4);

    g.generateTexture('bomb', w, h);
    g.destroy();
  }

  // ---------------------------------------------------------------
  // CLOUDS (3 variants)
  // ---------------------------------------------------------------
  static _generateClouds(scene) {
    this._generateCloud(scene, 'cloud-1', 140, 60, [
      { x: 40, y: 35, rx: 35, ry: 22 },
      { x: 70, y: 25, rx: 40, ry: 25 },
      { x: 100, y: 32, rx: 32, ry: 20 },
      { x: 65, y: 38, rx: 38, ry: 18 },
    ]);

    this._generateCloud(scene, 'cloud-2', 110, 50, [
      { x: 30, y: 28, rx: 28, ry: 18 },
      { x: 55, y: 22, rx: 32, ry: 22 },
      { x: 80, y: 28, rx: 26, ry: 17 },
    ]);

    this._generateCloud(scene, 'cloud-3', 170, 70, [
      { x: 45, y: 40, rx: 38, ry: 24 },
      { x: 85, y: 28, rx: 45, ry: 28 },
      { x: 125, y: 38, rx: 36, ry: 22 },
      { x: 70, y: 44, rx: 40, ry: 20 },
      { x: 110, y: 44, rx: 34, ry: 18 },
    ]);
  }

  static _generateCloud(scene, key, w, h, blobs) {
    const g = scene.make.graphics({ x: 0, y: 0, add: false });

    // Outer soft glow layer
    g.fillStyle(0xffffff, 0.25);
    for (const b of blobs) {
      g.fillEllipse(b.x, b.y, (b.rx + 6) * 2, (b.ry + 4) * 2);
    }

    // Main cloud body
    g.fillStyle(0xffffff, 0.75);
    for (const b of blobs) {
      g.fillEllipse(b.x, b.y, b.rx * 2, b.ry * 2);
    }

    // Bright highlights
    g.fillStyle(0xffffff, 0.9);
    for (const b of blobs) {
      g.fillEllipse(b.x, b.y - 4, b.rx * 1.4, b.ry * 1.1);
    }

    g.generateTexture(key, w, h);
    g.destroy();
  }

  // ---------------------------------------------------------------
  // EXPLOSION PARTICLE (12 x 12)
  // ---------------------------------------------------------------
  static _generateExplosionParticle(scene) {
    const w = 12, h = 12;
    const g = scene.make.graphics({ x: 0, y: 0, add: false });

    // Outer glow
    g.fillStyle(0xff6600, 0.3);
    g.fillCircle(6, 6, 6);

    // Mid layer
    g.fillStyle(0xff8800, 0.6);
    g.fillCircle(6, 6, 4.5);

    // Core
    g.fillStyle(0xffdd44, 0.9);
    g.fillCircle(6, 6, 3);

    // Hot center
    g.fillStyle(0xffffaa, 1);
    g.fillCircle(6, 6, 1.5);

    g.generateTexture('explosion-particle', w, h);
    g.destroy();
  }

  // ---------------------------------------------------------------
  // STAR (20 x 20)
  // ---------------------------------------------------------------
  static _generateStar(scene) {
    const w = 20, h = 20;
    const g = scene.make.graphics({ x: 0, y: 0, add: false });
    const cx = 10, cy = 10;
    const outerR = 9, innerR = 4;
    const points = 5;

    // Build star path
    const verts = [];
    for (let i = 0; i < points * 2; i++) {
      const angle = (Math.PI / 2 * -1) + (Math.PI / points) * i;
      const r = i % 2 === 0 ? outerR : innerR;
      verts.push({
        x: cx + Math.cos(angle) * r,
        y: cy + Math.sin(angle) * r,
      });
    }

    // Gold fill
    g.fillStyle(0xffcc00, 1);
    g.beginPath();
    g.moveTo(verts[0].x, verts[0].y);
    for (let i = 1; i < verts.length; i++) {
      g.lineTo(verts[i].x, verts[i].y);
    }
    g.closePath();
    g.fillPath();

    // Darker outline
    g.lineStyle(1.5, 0xcc9900, 1);
    g.beginPath();
    g.moveTo(verts[0].x, verts[0].y);
    for (let i = 1; i < verts.length; i++) {
      g.lineTo(verts[i].x, verts[i].y);
    }
    g.closePath();
    g.strokePath();

    // Small bright highlight near center
    g.fillStyle(0xffee88, 0.7);
    g.fillCircle(cx - 1, cy - 1, 2.5);

    g.generateTexture('star', w, h);
    g.destroy();
  }

  // ---------------------------------------------------------------
  // BUTTON BACKGROUNDS (280 x 65)
  // ---------------------------------------------------------------
  static _generateButtonBg(scene, key, color, borderColor) {
    const w = 280, h = 65;
    const g = scene.make.graphics({ x: 0, y: 0, add: false });
    const radius = 16;

    // Shadow
    g.fillStyle(0x000000, 0.18);
    g.fillRoundedRect(4, 5, w - 6, h - 6, radius);

    // Main body
    g.fillStyle(borderColor, 1);
    g.fillRoundedRect(0, 0, w - 4, h - 4, radius);

    // Inner lighter fill (simulated gradient)
    g.fillStyle(color, 1);
    g.fillRoundedRect(2, 2, w - 8, h - 10, radius - 2);

    // Top highlight strip for depth
    g.fillStyle(0xffffff, 0.2);
    g.fillRoundedRect(6, 4, w - 16, (h - 10) * 0.4, { tl: radius - 4, tr: radius - 4, bl: 0, br: 0 });

    // Border outline
    g.lineStyle(2.5, borderColor, 1);
    g.strokeRoundedRect(1, 1, w - 6, h - 6, radius);

    g.generateTexture(key, w, h);
    g.destroy();
  }
}
