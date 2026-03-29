class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  preload() {
    // Show loading text
    const { width, height } = this.cameras.main;

    this.loadingText = this.add.text(width / 2, height / 2 - 50, '로딩 중...', {
      fontSize: '28px',
      fontFamily: '"Noto Sans KR", sans-serif',
      color: '#ffffff'
    }).setOrigin(0.5);

    // Progress bar background
    const barBg = this.add.graphics();
    barBg.fillStyle(0x333366, 1);
    barBg.fillRoundedRect(width / 2 - 150, height / 2, 300, 30, 15);

    // Progress bar fill
    this.progressBar = this.add.graphics();

    this.load.on('progress', (value) => {
      this.progressBar.clear();
      this.progressBar.fillStyle(0x4488ff, 1);
      this.progressBar.fillRoundedRect(width / 2 - 146, height / 2 + 4, 292 * value, 22, 11);
    });
  }

  create() {
    this.loadingText.setText('에셋 생성 중...');

    // Wait for fonts to be ready, then generate assets
    document.fonts.ready.then(() => {
      AssetGenerator.generateAll(this);
      SoundFX.init();

      this.time.delayedCall(500, () => {
        this.scene.start('MenuScene');
      });
    });
  }
}
