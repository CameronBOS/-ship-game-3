// ChestController.js
import Chest from "./Chest.js";

export default class ChestController {
  CHEST_INTERVAL_MIN = 2500;
  CHEST_INTERVAL_MAX = 5000;

  nextChestInterval = null;
  chests = [];

  constructor(ctx, chestImage, scaleRatio, speed) {
    this.ctx = ctx;
    this.canvas = ctx.canvas;
    this.chestImage = chestImage; // { image, width, height }
    this.scaleRatio = scaleRatio;
    this.speed = speed;

    this.setNextChestTime();
  }

  setNextChestTime() {
    this.nextChestInterval = this.getRandomNumber(
      this.CHEST_INTERVAL_MIN,
      this.CHEST_INTERVAL_MAX
    );
  }

  getRandomNumber(min, max) {
    return Math.floor(Math.random() * (max - min + 1) + min);
  }

  createChest() {
    const x = this.canvas.width * 1.5;
    const y = this.canvas.height - this.chestImage.height;
    const chest = new Chest(
      this.ctx,
      x,
      y,
      this.chestImage.width,
      this.chestImage.height,
      this.chestImage.image
    );
    this.chests.push(chest);
  }

  update(gameSpeed, frameTimeDelta) {
    if (this.nextChestInterval <= 0) {
      this.createChest();
      this.setNextChestTime();
    }
    this.nextChestInterval -= frameTimeDelta;

    this.chests.forEach((chest) =>
      chest.update(this.speed, gameSpeed, frameTimeDelta, this.scaleRatio)
    );
    this.chests = this.chests.filter((chest) => chest.x > -chest.width);
  }

  draw() {
    this.chests.forEach((chest) => chest.draw());
  }

  collideWith(sprite) {
    // returns the index of a collided chest (or -1)
    for (let i = 0; i < this.chests.length; i++) {
      if (this.chests[i].collideWith(sprite)) return i;
    }
    return -1;
  }

  removeAt(index) {
    if (index >= 0) this.chests.splice(index, 1);
  }

  reset() {
    this.chests = [];
    this.setNextChestTime();
  }
}
