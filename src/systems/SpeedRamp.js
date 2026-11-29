import { SPEED } from '../config/constants.js';

export class SpeedRamp {
    constructor() {
        this.currentSpeed = SPEED.BASE;
    }

    update(delta) {
        if (this.currentSpeed >= SPEED.MAX) {
            return this.currentSpeed;
        }

        const seconds = delta / 1000;
        this.currentSpeed = Math.min(
            SPEED.MAX,
            this.currentSpeed + SPEED.ACCELERATION * seconds,
        );

        return this.currentSpeed;
    }
}
