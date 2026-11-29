import Phaser from 'phaser';
import {
    OBSTACLES,
    OBSTACLE_BODY,
    OBSTACLE_GAP,
    OBSTACLE_SPAWN,
    OBSTACLE_TIERS,
} from '../config/constants.js';

export class ObstacleManager {
    constructor(scene) {
        this.scene = scene;
        this.group = scene.physics.add.group({ allowGravity: false });
        this.distanceSinceSpawn = 0;
        this.nextGap = OBSTACLE_GAP.START_GAP;
    }

    update(delta, effectiveSpeed, baseSpeed) {
        const dx = effectiveSpeed * (delta / 1000);
        this.distanceSinceSpawn += dx;

        if (this.distanceSinceSpawn >= this.nextGap) {
            this.distanceSinceSpawn -= this.nextGap;
            const spawnedWidth = this.spawnPattern(baseSpeed);
            this.nextGap = this.computeNextGap(spawnedWidth, effectiveSpeed);
        }

        this.moveAll(effectiveSpeed);
        this.destroyOffscreen();
    }

    computeNextGap(obstacleWidth, speed) {
        const minGap =
            obstacleWidth + speed * OBSTACLE_GAP.SPEED_FACTOR +
            OBSTACLE_GAP.BASE;

        return Phaser.Math.Between(
            Math.round(minGap),
            Math.round(minGap + OBSTACLE_GAP.MAX_EXTRA),
        );
    }

    spawnPattern(baseSpeed) {
        if (
            baseSpeed >= OBSTACLE_TIERS.AERIAL_SPEED &&
            Math.random() < OBSTACLE_TIERS.AERIAL_CHANCE
        ) {
            const y = Phaser.Utils.Array.GetRandom(OBSTACLE_TIERS.AERIAL_Y);
            const aerial = this.createObstacle('pathogen', 0, y);
            return aerial.width;
        }

        if (
            baseSpeed >= OBSTACLE_TIERS.GROUP_SPEED &&
            Math.random() < OBSTACLE_TIERS.GROUP_CHANCE
        ) {
            const count = Phaser.Math.Between(2, OBSTACLE_TIERS.GROUP_MAX_COUNT);
            const kind = this.pickGroundKind();
            let offsetX = 0;

            for (let i = 0; i < count; i += 1) {
                const spawned = this.createObstacle(kind, offsetX);
                offsetX +=
                    spawned.width * OBSTACLE_BODY.WIDTH_FACTOR +
                    OBSTACLE_TIERS.GROUP_SPACING;
            }

            return offsetX;
        }

        const single = this.createObstacle(this.pickGroundKind(), 0);
        return single.width;
    }

    createObstacle(kind, offsetX = 0, customY) {
        const spec = OBSTACLES[kind];
        const x = this.scene.scale.width + 60 + offsetX;
        const y = customY ?? spec.y;

        const obstacle = this.group.create(x, y, spec.key);
        obstacle.setData('kind', kind);
        obstacle.setDepth(5);
        obstacle.body.setSize(
            obstacle.width * OBSTACLE_BODY.WIDTH_FACTOR,
            obstacle.height,
        );

        return obstacle;
    }

    pickGroundKind() {
        const roll = Math.random();

        if (roll < OBSTACLE_SPAWN.CLOT_CHANCE) {
            return 'clot';
        }

        return 'atheroma';
    }

    moveAll(speed) {
        this.group.getChildren().forEach((item) => {
            item.setVelocityX(-speed);
        });
    }

    destroyOffscreen() {
        const children = this.group.getChildren();

        for (let i = children.length - 1; i >= 0; i -= 1) {
            if (children[i].x < -80) {
                children[i].destroy();
            }
        }
    }
}
