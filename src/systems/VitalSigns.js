import { BPM, DAMAGE, OXYGEN, PIXEL_PER_METER, SCORE } from '../config/constants.js';

export class VitalSigns {
  constructor() {
    this.oxygen = OXYGEN.MAX;
    this.damage = 0;
    this.distanceRan = 0;
    this.distance = 0;
    this.bonusScore = 0;
    this.score = 0;
    this.bpm = BPM.REST;
    this.isExercising = false;
  }

  update(delta, speed, physio, isBoosting) {
    const seconds = delta / 1000;
    const dx = speed * seconds;
    const meters = dx / PIXEL_PER_METER;

    this.oxygen = Math.max(
      0,
      this.oxygen - OXYGEN.DRAIN_PER_METER * physio.oxygenFactor * meters,
    );
    this.distanceRan += dx;
    this.distance = this.distanceRan / PIXEL_PER_METER;
    this.score =
      this.bonusScore +
      Math.floor(this.distanceRan * SCORE.DISTANCE_COEFFICIENT);
    this.isExercising = physio.isExercising;
    this.bpm = physio.bpmFor(isBoosting);
  }

  addOxygen(value) {
    this.oxygen = Math.min(OXYGEN.MAX, this.oxygen + value);
  }

  addScore(value) {
    this.bonusScore += value;
    this.score =
      this.bonusScore +
      Math.floor(this.distanceRan * SCORE.DISTANCE_COEFFICIENT);
  }

  applyDamage(value) {
    this.damage += value;
  }

  isHypoxic() {
    return this.oxygen <= 0;
  }

  isObstructed() {
    return this.damage >= DAMAGE.MAX;
  }

  isDead() {
    return this.isHypoxic() || this.isObstructed();
  }

  causeOfDeath() {
    return this.isHypoxic() ? 'hypoxia' : 'obstruction';
  }
}