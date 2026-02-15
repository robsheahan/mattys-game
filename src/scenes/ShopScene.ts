import Phaser from 'phaser';
import { GAME } from '../constants';
import { loadSave, writeSave, WEAPONS, WeaponId } from '../save';

export class ShopScene extends Phaser.Scene {
  private scrollY: number = 0;
  private contentContainer!: Phaser.GameObjects.Container;
  private maxScroll: number = 0;

  constructor() {
    super('Shop');
  }

  create() {
    const cx = GAME.WIDTH / 2;
    let save = loadSave();

    // Background
    const bg = this.add.graphics();
    bg.fillGradientStyle(0x1a1a2e, 0x1a1a2e, 0x0a0a1a, 0x0a0a1a);
    bg.fillRect(0, 0, GAME.WIDTH, GAME.HEIGHT);

    // Fixed header area
    const headerBg = this.add.graphics().setDepth(200);
    headerBg.fillStyle(0x1a1a2e);
    headerBg.fillRect(0, 0, GAME.WIDTH, 85);
    headerBg.lineStyle(1, 0x333355);
    headerBg.beginPath();
    headerBg.moveTo(0, 85);
    headerBg.lineTo(GAME.WIDTH, 85);
    headerBg.strokePath();

    // Title
    this.add.text(cx, 28, 'UPGRADE SHOP', {
      fontSize: '36px',
      fontFamily: 'Arial Black, Arial',
      color: '#ffcc00',
      stroke: '#000',
      strokeThickness: 6,
    }).setOrigin(0.5).setDepth(201);

    // Token count
    const tokenText = this.add.text(cx, 62, `Tokens: ${save.tokens}`, {
      fontSize: '20px',
      fontFamily: 'Arial',
      color: '#ffd700',
      stroke: '#000',
      strokeThickness: 3,
    }).setOrigin(0.5).setDepth(201);

    // Back button (fixed)
    const backBtn = this.add.text(20, 28, '← Back', {
      fontSize: '18px',
      fontFamily: 'Arial Black, Arial',
      color: '#aaaaaa',
      stroke: '#000',
      strokeThickness: 3,
    }).setDepth(201).setInteractive({ useHandCursor: true });

    backBtn.on('pointerover', () => backBtn.setColor('#ffffff'));
    backBtn.on('pointerout', () => backBtn.setColor('#aaaaaa'));
    backBtn.on('pointerdown', () => this.scene.start('Preload'));

    // Scrollable content container
    this.contentContainer = this.add.container(0, 0);

    // Show all weapons including pistol
    const shopWeapons = WEAPONS;
    const cardH = 100;
    const cardGap = 12;
    const startY = 100;

    shopWeapons.forEach((weapon, i) => {
      const cardY = startY + i * (cardH + cardGap);
      const isOwned = save.owned.includes(weapon.id);
      const isEquipped = save.equipped === weapon.id;
      const canAfford = save.tokens >= weapon.cost;

      // Card background
      const card = this.add.graphics();
      const borderColor = isEquipped ? 0x44ff44 : isOwned ? 0x4488ff : canAfford ? 0xffaa00 : 0x444466;
      card.fillStyle(0x1c1c3a, 0.95);
      card.fillRoundedRect(20, cardY, GAME.WIDTH - 40, cardH, 10);
      card.lineStyle(2, borderColor);
      card.strokeRoundedRect(20, cardY, GAME.WIDTH - 40, cardH, 10);
      this.contentContainer.add(card);

      // Weapon preview
      const preview = this.add.image(80, cardY + cardH / 2, weapon.texture).setScale(1.6);
      this.contentContainer.add(preview);

      // Weapon name
      const nameText = this.add.text(140, cardY + 14, weapon.name, {
        fontSize: '20px',
        fontFamily: 'Arial Black, Arial',
        color: '#ffffff',
        stroke: '#000',
        strokeThickness: 3,
      });
      this.contentContainer.add(nameText);

      // Description
      const descText = this.add.text(140, cardY + 40, weapon.description, {
        fontSize: '12px',
        fontFamily: 'Arial',
        color: '#8888aa',
      });
      this.contentContainer.add(descText);

      // Stats bar (visual power indicator)
      const powerLevel = WEAPONS.indexOf(weapon);
      const barX = 140;
      const barY = cardY + 62;
      const barBg = this.add.graphics();
      barBg.fillStyle(0x333355);
      barBg.fillRoundedRect(barX, barY, 120, 6, 3);
      barBg.fillStyle(Phaser.Display.Color.Interpolate.ColorWithColor(
        new Phaser.Display.Color(0, 180, 255),
        new Phaser.Display.Color(255, 80, 0),
        5, powerLevel
      ).r !== undefined ? Phaser.Display.Color.GetColor(
        Math.floor(50 + powerLevel * 40),
        Math.floor(180 - powerLevel * 20),
        Math.floor(255 - powerLevel * 40)
      ) : 0x00bbff);
      barBg.fillRoundedRect(barX, barY, 120 * ((powerLevel + 1) / WEAPONS.length), 6, 3);
      this.contentContainer.add(barBg);

      const powerLabel = this.add.text(barX + 125, barY + 3, `Power ${powerLevel + 1}/${WEAPONS.length}`, {
        fontSize: '10px',
        fontFamily: 'Arial',
        color: '#666688',
      }).setOrigin(0, 0.5);
      this.contentContainer.add(powerLabel);

      // Right side: action button or status
      const btnX = GAME.WIDTH - 110;
      const btnY = cardY + cardH / 2;

      if (isEquipped) {
        const eqText = this.add.text(btnX, btnY, 'EQUIPPED', {
          fontSize: '16px',
          fontFamily: 'Arial Black, Arial',
          color: '#44ff44',
          stroke: '#000',
          strokeThickness: 3,
        }).setOrigin(0.5);
        this.contentContainer.add(eqText);
      } else if (isOwned) {
        // Equip button
        const equipBg = this.add.graphics();
        this.drawSmallBtn(equipBg, btnX, btnY, 90, 34, 0x2255cc, 0x4488ff);
        this.contentContainer.add(equipBg);

        const equipText = this.add.text(btnX, btnY, 'EQUIP', {
          fontSize: '15px',
          fontFamily: 'Arial Black, Arial',
          color: '#ffffff',
          stroke: '#000',
          strokeThickness: 2,
        }).setOrigin(0.5);
        this.contentContainer.add(equipText);

        const equipZone = this.add.zone(btnX, btnY, 90, 34).setInteractive({ useHandCursor: true });
        this.contentContainer.add(equipZone);

        equipZone.on('pointerdown', () => {
          save.equipped = weapon.id;
          writeSave(save);
          this.scene.restart();
        });
      } else if (canAfford) {
        // Buy button
        const buyBg = this.add.graphics();
        this.drawSmallBtn(buyBg, btnX, btnY, 90, 34, 0xcc5500, 0xff8800);
        this.contentContainer.add(buyBg);

        const buyText = this.add.text(btnX, btnY, `${weapon.cost}`, {
          fontSize: '16px',
          fontFamily: 'Arial Black, Arial',
          color: '#ffd700',
          stroke: '#000',
          strokeThickness: 2,
        }).setOrigin(0.5);
        this.contentContainer.add(buyText);

        // Token icon
        const coinIcon = this.add.image(btnX - 28, btnY, 'token').setScale(1.2);
        this.contentContainer.add(coinIcon);

        const buyZone = this.add.zone(btnX, btnY, 90, 34).setInteractive({ useHandCursor: true });
        this.contentContainer.add(buyZone);

        buyZone.on('pointerover', () => {
          this.drawSmallBtn(buyBg, btnX, btnY, 90, 34, 0xff6600, 0xffaa00);
        });
        buyZone.on('pointerout', () => {
          this.drawSmallBtn(buyBg, btnX, btnY, 90, 34, 0xcc5500, 0xff8800);
        });
        buyZone.on('pointerdown', () => {
          save.tokens -= weapon.cost;
          save.owned.push(weapon.id);
          save.equipped = weapon.id;
          writeSave(save);
          this.cameras.main.flash(200, 255, 215, 0);
          this.time.delayedCall(300, () => this.scene.restart());
        });
      } else {
        // Locked — can't afford
        const lockBg = this.add.graphics();
        this.drawSmallBtn(lockBg, btnX, btnY, 90, 34, 0x333344, 0x555566);
        this.contentContainer.add(lockBg);

        const lockText = this.add.text(btnX, btnY - 2, `${weapon.cost}`, {
          fontSize: '16px',
          fontFamily: 'Arial Black, Arial',
          color: '#666666',
          stroke: '#000',
          strokeThickness: 2,
        }).setOrigin(0.5);
        this.contentContainer.add(lockText);

        const coinIcon = this.add.image(btnX - 28, btnY - 2, 'token').setScale(1.2).setAlpha(0.4);
        this.contentContainer.add(coinIcon);

        const needText = this.add.text(btnX, btnY + 14, `Need ${weapon.cost - save.tokens} more`, {
          fontSize: '9px',
          fontFamily: 'Arial',
          color: '#ff6666',
        }).setOrigin(0.5);
        this.contentContainer.add(needText);
      }
    });

    // Calculate max scroll
    const totalContentH = startY + shopWeapons.length * (cardH + cardGap) + 20;
    this.maxScroll = Math.max(0, totalContentH - GAME.HEIGHT);

    // Scroll with mouse wheel
    this.input.on('wheel', (_pointer: any, _gameObjects: any, _dx: number, dy: number) => {
      this.scrollY = Phaser.Math.Clamp(this.scrollY + dy * 0.5, 0, this.maxScroll);
      this.contentContainer.y = -this.scrollY;
    });
  }

  private drawSmallBtn(g: Phaser.GameObjects.Graphics, cx: number, cy: number, w: number, h: number, fill: number, border: number) {
    g.clear();
    g.fillStyle(fill);
    g.fillRoundedRect(cx - w / 2, cy - h / 2, w, h, 6);
    g.lineStyle(1.5, border);
    g.strokeRoundedRect(cx - w / 2, cy - h / 2, w, h, 6);
  }
}
