class ResultScene extends Phaser.Scene {
  constructor() {
    super('ResultScene');
  }

  init(data) {
    this.level = data.level;
    this.score = data.score;
    this.stats = data.stats;
    this.accuracy = data.accuracy;
  }

  create() {
    const { width, height } = this.cameras.main;

    // Background
    const bg = this.add.graphics();
    bg.fillGradientStyle(0x1a1a4e, 0x1a1a4e, 0x223388, 0x223388, 1);
    bg.fillRect(0, 0, width, height);

    // Result title
    const cleared = this.accuracy >= 60;
    const titleText = cleared ? '라운드 클리어!' : '다시 도전하자!';
    const titleColor = cleared ? '#44ff66' : '#ff8844';

    this.add.text(width / 2, 60, titleText, {
      fontSize: '42px',
      fontFamily: '"Noto Sans KR", sans-serif',
      fontStyle: 'bold',
      color: titleColor,
      stroke: '#000000',
      strokeThickness: 6
    }).setOrigin(0.5);

    // Stars
    const stars = this.accuracy >= 90 ? 3 : this.accuracy >= 70 ? 2 : this.accuracy >= 60 ? 1 : 0;
    const starY = 130;
    for (let i = 0; i < 3; i++) {
      const filled = i < stars;
      const star = this.add.text(width / 2 + (i - 1) * 60, starY, filled ? '★' : '☆', {
        fontSize: '50px',
        color: filled ? '#FFD700' : '#555577'
      }).setOrigin(0.5);

      if (filled) {
        star.setAlpha(0).setScale(2);
        this.tweens.add({
          targets: star,
          alpha: 1,
          scaleX: 1,
          scaleY: 1,
          duration: 400,
          delay: i * 200,
          ease: 'Back.easeOut'
        });
      }
    }

    // Score
    this.add.text(width / 2, 200, `점수: ${this.score}`, {
      fontSize: '32px',
      fontFamily: '"Noto Sans KR", sans-serif',
      fontStyle: 'bold',
      color: '#ffffff',
      stroke: '#000000',
      strokeThickness: 4
    }).setOrigin(0.5);

    // Accuracy
    this.add.text(width / 2, 245, `정답률: ${this.accuracy}%`, {
      fontSize: '24px',
      fontFamily: '"Noto Sans KR", sans-serif',
      color: '#aabbdd',
      stroke: '#000000',
      strokeThickness: 3
    }).setOrigin(0.5);

    // Missed characters review
    if (this.stats.missed && this.stats.missed.length > 0) {
      this.add.text(width / 2, 295, '틀린 한자 복습:', {
        fontSize: '20px',
        fontFamily: '"Noto Sans KR", sans-serif',
        color: '#ffaa66',
        stroke: '#000000',
        strokeThickness: 2
      }).setOrigin(0.5);

      const missedList = this.stats.missed.map(m => `${m.char} = ${m.meaning} ${m.reading}`);
      const perRow = 3;
      for (let i = 0; i < missedList.length; i++) {
        const row = Math.floor(i / perRow);
        const col = i % perRow;
        const totalCols = Math.min(perRow, missedList.length - row * perRow);
        const startX = width / 2 - (totalCols - 1) * 120;

        this.add.text(startX + col * 240, 330 + row * 35, missedList[i], {
          fontSize: '22px',
          fontFamily: '"Noto Serif KR", "Noto Sans KR", sans-serif',
          color: '#ffffff',
          stroke: '#000000',
          strokeThickness: 2
        }).setOrigin(0.5);
      }
    }

    // Buttons
    const btnY = height - 120;
    const btnW = 180;
    const btnH = 55;
    const btnGap = 20;

    // Retry button
    this.createButton(width / 2 - btnW - btnGap / 2, btnY, btnW, btnH, '다시 도전', 0xcc6622, () => {
      this.scene.start('GameScene', { level: this.level });
    });

    // Next level / Menu button
    if (cleared && this.level < 10) {
      const nextGrade = QuizManager.getGradeLabel(this.level + 1);
      this.createButton(width / 2 + btnGap / 2, btnY, btnW, btnH, `${nextGrade} →`, 0x2266cc, () => {
        this.scene.start('GameScene', { level: this.level + 1 });
      });
    }

    // Menu button
    this.createButton(width / 2, btnY + 70, btnW, btnH, '메뉴로', 0x444466, () => {
      this.scene.start('MenuScene');
    });

    // Play level complete sound if cleared
    if (cleared) {
      this.time.delayedCall(300, () => SoundFX.levelComplete());
    }
  }

  createButton(x, y, w, h, text, color, callback) {
    const container = this.add.container(x, y);

    const bg = this.add.graphics();
    bg.fillStyle(color, 1);
    bg.lineStyle(3, Phaser.Display.Color.ValueToColor(color).lighten(30).color, 1);
    bg.fillRoundedRect(-w / 2, -h / 2, w, h, 14);
    bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 14);
    container.add(bg);

    const label = this.add.text(0, 0, text, {
      fontSize: '22px',
      fontFamily: '"Noto Sans KR", sans-serif',
      fontStyle: 'bold',
      color: '#ffffff',
      stroke: '#000000',
      strokeThickness: 2
    }).setOrigin(0.5);
    container.add(label);

    const hitArea = this.add.rectangle(0, 0, w, h).setInteractive({ useHandCursor: true });
    hitArea.setAlpha(0.001);
    container.add(hitArea);

    hitArea.on('pointerup', () => {
      SoundFX.buttonClick();
      callback();
    });

    return container;
  }
}
