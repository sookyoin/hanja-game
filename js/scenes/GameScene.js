class GameScene extends Phaser.Scene {
  constructor() {
    super('GameScene');
  }

  init(data) {
    this.level = data.level || 1;
    this.quizManager = new QuizManager(this.level);
    this.score = 0;
    this.isAnimating = false;
    this.currentQuestion = null;
    this.choiceButtons = [];
  }

  create() {
    const { width, height } = this.cameras.main;

    // Road Y position (ground level for ambulance)
    this.groundY = height - 155;

    // === Background ===
    this.createBackground(width, height);

    // === Road at ground level ===
    const road = this.add.graphics();
    road.fillStyle(0x444444, 1);
    road.fillRect(0, this.groundY, width, 30);
    road.fillStyle(0xffcc00, 1);
    // Dashed center line
    for (let x = 0; x < width; x += 40) {
      road.fillRect(x, this.groundY + 13, 20, 4);
    }
    road.setDepth(8);

    // === HUD ===
    this.createHUD(width);

    // === Back button ===
    const backBtn = this.add.text(15, 42, '← 메뉴', {
      fontSize: '16px',
      fontFamily: '"Noto Sans KR", sans-serif',
      color: '#aabbcc',
      stroke: '#000000',
      strokeThickness: 3
    }).setDepth(100).setInteractive({ useHandCursor: true });
    backBtn.on('pointerover', () => backBtn.setColor('#ffffff'));
    backBtn.on('pointerout', () => backBtn.setColor('#aabbcc'));
    backBtn.on('pointerup', () => {
      SoundFX.buttonClick();
      this.scene.start('MenuScene');
    });

    // === Police car ===
    this.policeCar = this.add.image(130, 200, 'police-car').setScale(1.3);
    this.tweens.add({
      targets: this.policeCar,
      y: this.policeCar.y - 12,
      duration: 1500,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });
    this.lightFlash = this.time.addEvent({
      delay: 400,
      callback: () => {
        this.policeCar.setTint(
          this.policeCar.tintTopLeft === 0xffffff ? 0xddddff : 0xffffff
        );
      },
      loop: true
    });
    this.createExhaustEffect();

    // === Thief placeholder ===
    this.thiefContainer = this.add.container(width + 100, 200);
    const thiefKey = 'thief-' + Phaser.Math.Between(1, AssetGenerator.THIEF_COUNT);
    this.thiefSprite = this.add.image(0, 0, thiefKey).setScale(1.2);
    this.thiefContainer.add(this.thiefSprite);

    this.hanjaText = this.add.text(0, 5, '', {
      fontSize: '52px',
      fontFamily: '"Noto Serif KR", "Batang", serif',
      color: '#ffffff',
      stroke: '#000000',
      strokeThickness: 4
    }).setOrigin(0.5);
    this.thiefContainer.add(this.hanjaText);

    // === Choice buttons area ===
    this.choiceContainer = this.add.container(0, 0);

    // === Start first question ===
    this.time.delayedCall(800, () => this.showNextQuestion());
  }

  createBackground(width, height) {
    const bg = this.add.graphics();
    bg.fillGradientStyle(0x87CEEB, 0x87CEEB, 0x4488cc, 0x4488cc, 1);
    bg.fillRect(0, 0, width, height);

    // City silhouette
    const city = this.add.graphics();
    city.fillStyle(0x1a1a3a, 0.6);
    for (let i = 0; i < 20; i++) {
      const bw = Phaser.Math.Between(30, 60);
      const bh = Phaser.Math.Between(40, 120);
      city.fillRect(i * 45, height - 160 - bh, bw, bh + 160);
    }

    // Ground
    const ground = this.add.graphics();
    ground.fillStyle(0x2a4a2a, 1);
    ground.fillRect(0, height - 160, width, 160);
    ground.fillStyle(0x3a5a3a, 1);
    ground.fillRect(0, height - 160, width, 5);

    // Clouds
    this.cloudLayers = [];
    for (let layer = 0; layer < 3; layer++) {
      const clouds = [];
      const speed = 0.3 + layer * 0.3;
      const count = 3 + layer;
      for (let i = 0; i < count; i++) {
        const cloudKey = 'cloud-' + (1 + (i % 3));
        const cloud = this.add.image(
          Phaser.Math.Between(0, width),
          Phaser.Math.Between(30 + layer * 60, 100 + layer * 60),
          cloudKey
        ).setAlpha(0.5 - layer * 0.1)
         .setScale(1.2 - layer * 0.2)
         .setDepth(layer);
        clouds.push({ sprite: cloud, speed });
      }
      this.cloudLayers.push(clouds);
    }
  }

  createHUD(width) {
    // Grade label (e.g., "8급")
    const gradeLabel = QuizManager.getGradeLabel(this.level);
    this.add.text(15, 12, gradeLabel, {
      fontSize: '22px',
      fontFamily: '"Noto Sans KR", sans-serif',
      fontStyle: 'bold',
      color: '#FFD700',
      stroke: '#000000',
      strokeThickness: 4
    }).setDepth(100);

    // Score
    this.scoreText = this.add.text(width - 15, 12, '점수: 0', {
      fontSize: '22px',
      fontFamily: '"Noto Sans KR", sans-serif',
      fontStyle: 'bold',
      color: '#ffffff',
      stroke: '#000000',
      strokeThickness: 4
    }).setOrigin(1, 0).setDepth(100);

    // Progress
    this.progressText = this.add.text(width / 2, 12, '1 / 10', {
      fontSize: '20px',
      fontFamily: '"Noto Sans KR", sans-serif',
      color: '#ddddff',
      stroke: '#000000',
      strokeThickness: 3
    }).setOrigin(0.5, 0).setDepth(100);
  }

  createExhaustEffect() {
    this.exhaustParticles = [];
    this.time.addEvent({
      delay: 80,
      callback: () => {
        if (this.exhaustParticles.length > 15) {
          const old = this.exhaustParticles.shift();
          old.destroy();
        }
        const p = this.add.circle(
          this.policeCar.x - 65,
          this.policeCar.y + Phaser.Math.Between(-5, 5),
          Phaser.Math.Between(3, 8),
          Phaser.Math.Between(0xff4400, 0xffaa00),
          0.7
        ).setDepth(5);
        this.exhaustParticles.push(p);
        this.tweens.add({
          targets: p,
          x: p.x - 40,
          alpha: 0,
          scaleX: 0.3,
          scaleY: 0.3,
          duration: 400,
          onComplete: () => {
            const idx = this.exhaustParticles.indexOf(p);
            if (idx > -1) this.exhaustParticles.splice(idx, 1);
            p.destroy();
          }
        });
      },
      loop: true
    });
  }

  showNextQuestion() {
    if (this.quizManager.isRoundComplete()) {
      this.endRound();
      return;
    }

    this.currentQuestion = this.quizManager.getNextQuestion();
    if (!this.currentQuestion) {
      this.endRound();
      return;
    }

    const { width, height } = this.cameras.main;
    const questionNum = this.quizManager.baseQuestionsAsked + 1;
    const totalQ = this.quizManager.totalQuestions;
    this.progressText.setText(`${questionNum} / ${totalQ}`);

    // Randomize thief appearance
    const newThiefKey = 'thief-' + Phaser.Math.Between(1, AssetGenerator.THIEF_COUNT);
    this.thiefSprite.setTexture(newThiefKey);

    // Update thief's hanja character
    this.hanjaText.setText(this.currentQuestion.correct.char);

    // Animate thief entering from right
    this.thiefContainer.setPosition(width + 100, Phaser.Math.Between(150, 250));
    this.thiefContainer.setAlpha(1);
    this.thiefContainer.setScale(1);
    this.thiefContainer.setAngle(0);

    // Kill any old bobbing tweens on thiefContainer
    this.tweens.killTweensOf(this.thiefContainer);

    this.tweens.add({
      targets: this.thiefContainer,
      x: width - 140,
      duration: 800,
      ease: 'Back.easeOut',
      onComplete: () => {
        this.showChoices();
      }
    });

    // Thief bobbing
    this.tweens.add({
      targets: this.thiefContainer,
      y: this.thiefContainer.y - 10,
      duration: 1200,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });
  }

  showChoices() {
    const { width, height } = this.cameras.main;

    this.choiceContainer.removeAll(true);
    this.choiceButtons = [];

    const choices = this.currentQuestion.choices;
    const btnW = 220;
    const btnH = 55;
    const gap = 12;
    const totalW = choices.length * btnW + (choices.length - 1) * gap;
    const startX = (width - totalW) / 2 + btnW / 2;
    const btnY = height - 60;

    const isNarrow = width < 700;

    choices.forEach((choice, i) => {
      let bx, by;
      if (isNarrow) {
        bx = width / 2;
        by = height - 180 + i * (btnH + gap);
      } else {
        bx = startX + i * (btnW + gap);
        by = btnY;
      }

      const btn = this.createChoiceButton(bx, by, btnW, btnH, choice, i);
      this.choiceContainer.add(btn);
      this.choiceButtons.push(btn);

      btn.setAlpha(0);
      btn.y += 30;
      this.tweens.add({
        targets: btn,
        alpha: 1,
        y: by,
        duration: 300,
        delay: i * 100,
        ease: 'Back.easeOut'
      });
    });

    this.isAnimating = false;
  }

  createChoiceButton(x, y, w, h, choice, index) {
    const container = this.add.container(x, y);
    container.setSize(w, h);
    container.setDepth(50);

    const bg = this.add.graphics();
    bg.fillStyle(0x2244aa, 1);
    bg.lineStyle(3, 0x4466cc, 1);
    bg.fillRoundedRect(-w / 2, -h / 2, w, h, 14);
    bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 14);
    container.add(bg);

    const displayText = `${choice.meaning} ${choice.reading}`;
    const label = this.add.text(0, 0, displayText, {
      fontSize: '24px',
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

    container.setData('choice', choice);
    container.setData('bg', bg);
    container.setData('label', label);
    container.setData('hitArea', hitArea);
    container.setData('disabled', false);
    container.setData('w', w);
    container.setData('h', h);

    hitArea.on('pointerover', () => {
      if (container.getData('disabled')) return;
      bg.clear();
      bg.fillStyle(0x3366dd, 1);
      bg.lineStyle(3, 0x6699ff, 1);
      bg.fillRoundedRect(-w / 2, -h / 2, w, h, 14);
      bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 14);
    });

    hitArea.on('pointerout', () => {
      if (container.getData('disabled')) return;
      bg.clear();
      bg.fillStyle(0x2244aa, 1);
      bg.lineStyle(3, 0x4466cc, 1);
      bg.fillRoundedRect(-w / 2, -h / 2, w, h, 14);
      bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 14);
    });

    hitArea.on('pointerup', () => {
      if (this.isAnimating || container.getData('disabled')) return;
      this.handleChoice(container, choice);
    });

    return container;
  }

  handleChoice(btnContainer, choice) {
    const w = btnContainer.getData('w');
    const h = btnContainer.getData('h');
    const bg = btnContainer.getData('bg');
    const isCorrect = choice.meaning === this.currentQuestion.correct.meaning &&
                       choice.reading === this.currentQuestion.correct.reading;

    this.quizManager.recordAnswer(isCorrect, this.currentQuestion.correct.char);

    // Show hanja character on the pressed button
    this.revealHanjaOnButton(btnContainer, choice);

    if (isCorrect) {
      this.isAnimating = true;
      SoundFX.buttonClick();

      bg.clear();
      bg.fillStyle(0x22aa44, 1);
      bg.lineStyle(3, 0x44dd66, 1);
      bg.fillRoundedRect(-w / 2, -h / 2, w, h, 14);
      bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 14);

      // Show hanja on ALL buttons (so player can learn the others too)
      this.choiceButtons.forEach(btn => {
        btn.setData('disabled', true);
        if (btn !== btnContainer) {
          this.revealHanjaOnButton(btn, btn.getData('choice'));
        }
      });

      this.score += 10;
      this.scoreText.setText(`점수: ${this.score}`);
      this.tweens.add({
        targets: this.scoreText,
        scaleX: 1.3,
        scaleY: 1.3,
        duration: 150,
        yoyo: true
      });

      this.launchBomb();
    } else {
      SoundFX.wrong();

      bg.clear();
      bg.fillStyle(0xaa2222, 1);
      bg.lineStyle(3, 0xdd4444, 1);
      bg.fillRoundedRect(-w / 2, -h / 2, w, h, 14);
      bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 14);

      const origX = btnContainer.x;
      this.tweens.add({
        targets: btnContainer,
        x: origX - 10,
        duration: 50,
        yoyo: true,
        repeat: 3,
        onComplete: () => { btnContainer.x = origX; }
      });

      const xMark = this.add.text(btnContainer.x, btnContainer.y - 40, '✗', {
        fontSize: '36px',
        color: '#ff4444',
        stroke: '#000000',
        strokeThickness: 3
      }).setOrigin(0.5).setDepth(60);

      this.tweens.add({
        targets: xMark,
        y: xMark.y - 30,
        alpha: 0,
        duration: 800,
        onComplete: () => xMark.destroy()
      });

      btnContainer.setData('disabled', true);
      btnContainer.setAlpha(0.5);
    }
  }

  revealHanjaOnButton(btnContainer, choice) {
    // Look up the hanja character for this choice
    const match = HANJA_DATA.find(
      h => h.meaning === choice.meaning && h.reading === choice.reading
    );
    if (!match) return;

    const label = btnContainer.getData('label');
    const w = btnContainer.getData('w');
    // Update label to show: 한자 뜻 음
    label.setText(`${match.char}  ${choice.meaning} ${choice.reading}`);
    label.setFontSize('20px');
  }

  launchBomb() {
    const bomb = this.add.image(
      this.policeCar.x + 50,
      this.policeCar.y,
      'bomb'
    ).setScale(1).setDepth(40);

    SoundFX.bombLaunch();

    const targetX = this.thiefContainer.x;
    const targetY = this.thiefContainer.y;
    const midY = Math.min(bomb.y, targetY) - 80;

    this.tweens.add({
      targets: bomb,
      x: (bomb.x + targetX) / 2,
      y: midY,
      angle: 180,
      duration: 300,
      ease: 'Sine.easeOut',
      onComplete: () => {
        this.tweens.add({
          targets: bomb,
          x: targetX,
          y: targetY,
          angle: 360,
          duration: 300,
          ease: 'Sine.easeIn',
          onComplete: () => {
            bomb.destroy();
            this.showExplosion(targetX, targetY);
          }
        });
      }
    });
  }

  showExplosion(x, y) {
    SoundFX.explosion();

    // Flash
    const flash = this.add.circle(x, y, 60, 0xffffff, 0.8).setDepth(55);
    this.tweens.add({
      targets: flash,
      alpha: 0,
      scaleX: 2,
      scaleY: 2,
      duration: 300,
      onComplete: () => flash.destroy()
    });

    // Particles
    for (let i = 0; i < 20; i++) {
      const angle = (i / 20) * Math.PI * 2;
      const speed = Phaser.Math.Between(80, 200);
      const particle = this.add.image(x, y, 'explosion-particle')
        .setScale(Phaser.Math.FloatBetween(0.5, 1.5))
        .setDepth(56);

      this.tweens.add({
        targets: particle,
        x: x + Math.cos(angle) * speed,
        y: y + Math.sin(angle) * speed,
        alpha: 0,
        scaleX: 0.1,
        scaleY: 0.1,
        duration: Phaser.Math.Between(400, 800),
        ease: 'Power2',
        onComplete: () => particle.destroy()
      });
    }

    // Kill bobbing tween so fall works cleanly
    this.tweens.killTweensOf(this.thiefContainer);

    // Thief falls down to the road
    SoundFX.correct();
    this.tweens.add({
      targets: this.thiefContainer,
      y: this.groundY - 30,
      angle: 90,
      scaleX: 0.8,
      scaleY: 0.8,
      duration: 500,
      ease: 'Bounce.easeOut',
      onComplete: () => {
        // Spawn ambulance from the right, pick up thief, drive away left
        this.spawnAmbulance(this.thiefContainer.x, this.groundY);
      }
    });

    // Police car celebration swoop
    const origX = this.policeCar.x;
    this.tweens.add({
      targets: this.policeCar,
      x: origX + 60,
      duration: 300,
      yoyo: true,
      ease: 'Power2'
    });

    // "+10" floating text
    const plusText = this.add.text(x, y, '+10', {
      fontSize: '36px',
      fontFamily: '"Noto Sans KR", sans-serif',
      fontStyle: 'bold',
      color: '#FFD700',
      stroke: '#000000',
      strokeThickness: 4
    }).setOrigin(0.5).setDepth(60);

    this.tweens.add({
      targets: plusText,
      y: plusText.y - 60,
      alpha: 0,
      duration: 1000,
      onComplete: () => plusText.destroy()
    });

    // Show "체포!" and immediately queue next question (don't wait for ambulance)
    this.showCorrectFeedback();
  }

  spawnAmbulance(thiefX, roadY) {
    const { width } = this.cameras.main;

    // Ambulance drives in from the right (flipped to face left)
    const ambulance = this.add.image(width + 80, roadY - 10, 'ambulance')
      .setScale(1)
      .setFlipX(true)
      .setDepth(10);

    // Drive to thief position
    this.tweens.add({
      targets: ambulance,
      x: thiefX,
      duration: 600,
      ease: 'Power2.easeOut',
      onComplete: () => {
        // "Load" thief - hide thief
        this.thiefContainer.setAlpha(0);

        // Brief pause, then drive away to the left with siren
        this.time.delayedCall(300, () => {
          // Siren flash effect on ambulance
          let flashCount = 0;
          const sirenFlash = this.time.addEvent({
            delay: 150,
            callback: () => {
              ambulance.setTint(flashCount % 2 === 0 ? 0xffcccc : 0xccccff);
              flashCount++;
            },
            repeat: 15
          });

          this.tweens.add({
            targets: ambulance,
            x: -150,
            duration: 1200,
            ease: 'Power1.easeIn',
            onComplete: () => {
              sirenFlash.remove();
              ambulance.destroy();
            }
          });
        });
      }
    });
  }

  showCorrectFeedback() {
    const { width, height } = this.cameras.main;

    const catchText = this.add.text(width / 2, height / 2 - 40, '체포!', {
      fontSize: '48px',
      fontFamily: '"Noto Sans KR", sans-serif',
      fontStyle: 'bold',
      color: '#44ff66',
      stroke: '#000000',
      strokeThickness: 6
    }).setOrigin(0.5).setDepth(60).setAlpha(0);

    this.tweens.add({
      targets: catchText,
      alpha: 1,
      scaleX: 1.2,
      scaleY: 1.2,
      duration: 300,
      yoyo: true,
      hold: 300,
      onComplete: () => {
        catchText.destroy();
        // Next question - don't wait for ambulance animation
        this.time.delayedCall(300, () => {
          this.choiceContainer.removeAll(true);
          this.choiceButtons = [];
          this.showNextQuestion();
        });
      }
    });
  }

  endRound() {
    const stats = this.quizManager.getRoundStats();
    const accuracy = Math.round((stats.correct / stats.total) * 100);

    QuizManager.saveProgress(this.level, accuracy);

    this.scene.start('ResultScene', {
      level: this.level,
      score: this.score,
      stats,
      accuracy
    });
  }

  update() {
    const width = this.cameras.main.width;
    for (const layer of this.cloudLayers) {
      for (const cloud of layer) {
        cloud.sprite.x -= cloud.speed;
        if (cloud.sprite.x < -120) {
          cloud.sprite.x = width + 120;
          cloud.sprite.y = Phaser.Math.Between(30, 200);
        }
      }
    }
  }
}
