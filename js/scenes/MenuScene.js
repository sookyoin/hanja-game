class MenuScene extends Phaser.Scene {
  constructor() {
    super('MenuScene');
  }

  create() {
    const { width, height } = this.cameras.main;

    // Sky gradient background
    const bg = this.add.graphics();
    bg.fillGradientStyle(0x1a1a4e, 0x1a1a4e, 0x2255aa, 0x2255aa, 1);
    bg.fillRect(0, 0, width, height);

    // Animated clouds
    this.clouds = [];
    for (let i = 0; i < 5; i++) {
      const cloudKey = 'cloud-' + (1 + (i % 3));
      const cloud = this.add.image(
        Phaser.Math.Between(0, width),
        Phaser.Math.Between(50, height - 200),
        cloudKey
      ).setAlpha(0.3).setScale(Phaser.Math.FloatBetween(0.5, 1.2));
      this.clouds.push(cloud);
    }

    // Title
    this.add.text(width / 2, 80, '한자 경찰 출동!', {
      fontSize: '48px',
      fontFamily: '"Noto Sans KR", sans-serif',
      fontStyle: 'bold',
      color: '#FFD700',
      stroke: '#000000',
      strokeThickness: 6
    }).setOrigin(0.5);

    // Subtitle
    this.add.text(width / 2, 135, '천자문으로 배우는 한자능력검정시험', {
      fontSize: '18px',
      fontFamily: '"Noto Sans KR", sans-serif',
      color: '#aaccff',
      stroke: '#000000',
      strokeThickness: 3
    }).setOrigin(0.5);

    // Police car decoration
    const car = this.add.image(width / 2, 195, 'police-car').setScale(1.3);
    this.tweens.add({
      targets: car,
      y: car.y - 10,
      duration: 1200,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

    // Level buttons with grade labels
    const progress = QuizManager.loadProgress();
    const unlockedLevel = progress.unlockedLevel || 1;

    const startY = 270;
    const cols = 5;
    const btnW = 120;
    const btnH = 60;
    const gapX = 15;
    const gapY = 15;
    const totalW = cols * btnW + (cols - 1) * gapX;
    const startX = (width - totalW) / 2;

    for (let i = 0; i < 10; i++) {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const x = startX + col * (btnW + gapX) + btnW / 2;
      const y = startY + row * (btnH + gapY) + btnH / 2;
      const level = i + 1;
      const isUnlocked = level <= unlockedLevel;
      const gradeLabel = QuizManager.getGradeLabel(level);

      this.createLevelButton(x, y, btnW, btnH, level, gradeLabel, isUnlocked, progress);
    }

    // Instructions text
    this.add.text(width / 2, height - 80, '도둑의 옷에 적힌 한자를 맞춰서 잡으세요!', {
      fontSize: '16px',
      fontFamily: '"Noto Sans KR", sans-serif',
      color: '#8899cc',
      stroke: '#000000',
      strokeThickness: 2
    }).setOrigin(0.5);

    // Difficulty hint
    this.add.text(width / 2, height - 55, '8급(쉬움) → 1급(어려움) 순서로 도전하세요', {
      fontSize: '13px',
      fontFamily: '"Noto Sans KR", sans-serif',
      color: '#667799',
      stroke: '#000000',
      strokeThickness: 2
    }).setOrigin(0.5);

    // Reset button
    const resetBtn = this.add.text(width - 20, height - 20, '초기화', {
      fontSize: '12px',
      fontFamily: '"Noto Sans KR", sans-serif',
      color: '#556688'
    }).setOrigin(1, 1).setInteractive({ useHandCursor: true });

    resetBtn.on('pointerup', () => {
      localStorage.removeItem('hanja-game-progress');
      this.scene.restart();
    });
  }

  createLevelButton(x, y, w, h, level, gradeLabel, isUnlocked, progress) {
    const container = this.add.container(x, y);

    // Button background - color by difficulty
    const bg = this.add.graphics();
    const colors = {
      unlocked: [0x2255cc, 0x4488ff],
      locked: [0x333355, 0x445566]
    };
    const [fill, stroke] = isUnlocked ? colors.unlocked : colors.locked;
    bg.fillStyle(fill, 1);
    bg.lineStyle(3, stroke, 1);
    bg.fillRoundedRect(-w / 2, -h / 2, w, h, 12);
    bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 12);
    container.add(bg);

    // Stars for completed levels
    const bestScore = progress.scores && progress.scores[level];
    if (bestScore !== undefined) {
      const stars = bestScore >= 90 ? 3 : bestScore >= 70 ? 2 : 1;
      const starText = '★'.repeat(stars) + '☆'.repeat(3 - stars);
      const starLabel = this.add.text(0, -14, starText, {
        fontSize: '11px',
        color: '#FFD700'
      }).setOrigin(0.5);
      container.add(starLabel);
    }

    if (isUnlocked) {
      // Grade label (e.g., "8급")
      const mainLabel = this.add.text(0, bestScore !== undefined ? 5 : -2, gradeLabel, {
        fontSize: '22px',
        fontFamily: '"Noto Sans KR", sans-serif',
        fontStyle: 'bold',
        color: '#ffffff'
      }).setOrigin(0.5);
      container.add(mainLabel);

      // Character count hint
      const charCount = (typeof HANJA_DATA !== 'undefined' ? HANJA_DATA : [])
        .filter(item => item.level === level).length;
      if (charCount > 0) {
        const countLabel = this.add.text(0, bestScore !== undefined ? 22 : 16, `${charCount}자`, {
          fontSize: '11px',
          fontFamily: '"Noto Sans KR", sans-serif',
          color: '#88aadd'
        }).setOrigin(0.5);
        container.add(countLabel);
      }
    } else {
      // Locked
      const lockLabel = this.add.text(0, -5, '🔒', {
        fontSize: '20px'
      }).setOrigin(0.5);
      container.add(lockLabel);

      const gradeSmall = this.add.text(0, 16, gradeLabel, {
        fontSize: '13px',
        fontFamily: '"Noto Sans KR", sans-serif',
        color: '#556677'
      }).setOrigin(0.5);
      container.add(gradeSmall);
    }

    if (isUnlocked) {
      const hitArea = this.add.rectangle(0, 0, w, h).setInteractive({ useHandCursor: true });
      hitArea.setAlpha(0.001);
      container.add(hitArea);

      hitArea.on('pointerover', () => {
        bg.clear();
        bg.fillStyle(0x3366ee, 1);
        bg.lineStyle(3, 0x66aaff, 1);
        bg.fillRoundedRect(-w / 2, -h / 2, w, h, 12);
        bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 12);
      });

      hitArea.on('pointerout', () => {
        bg.clear();
        bg.fillStyle(0x2255cc, 1);
        bg.lineStyle(3, 0x4488ff, 1);
        bg.fillRoundedRect(-w / 2, -h / 2, w, h, 12);
        bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 12);
      });

      hitArea.on('pointerup', () => {
        SoundFX.buttonClick();
        this.scene.start('GameScene', { level });
      });
    }
  }

  update() {
    for (const cloud of this.clouds) {
      cloud.x -= 0.3;
      if (cloud.x < -100) {
        cloud.x = this.cameras.main.width + 100;
        cloud.y = Phaser.Math.Between(50, this.cameras.main.height - 200);
      }
    }
  }
}
