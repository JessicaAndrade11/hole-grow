const FALL_DURATION = 0.55;
const FALL_PULL_SPEED = 8;
const FALL_SHRINK = 0.35;

class FallingPiece {
  constructor(object, layerIndex) {
    const layer = object.layers[layerIndex];
    this.type = object.type;
    this.radius = object.radius * getLayerScale(object.type, layerIndex);
    this.color = layer.color;
    this.x = object.x + layer.offset;
    this.y = object.y;
    this.lift = getLayerLift(object, layerIndex);
    this.spin = layerIndex % 2 === 0 ? 0.6 : -0.6;
    this.elapsed = 0;
  }

  get done() {
    return this.elapsed >= FALL_DURATION;
  }

  update(dt, hole) {
    const pull = Math.min(1, dt * FALL_PULL_SPEED);
    this.elapsed += dt;
    this.x += (hole.x - this.x) * pull;
    this.y += (hole.y - this.y) * pull;
  }

  draw(ctx, hole) {
    const progress = Math.min(1, this.elapsed / FALL_DURATION);
    const depth = this.lift + this.radius * 3.5 + hole.radius * CAMERA_TILT;
    const drop = -this.lift + progress * progress * depth;
    const scale = 1 - FALL_SHRINK * progress;

    ctx.save();
    hole.clipSwallowArea(ctx);
    ctx.translate(this.x, this.y + drop);
    ctx.rotate(this.spin * progress);
    ctx.scale(scale, scale);
    OBJECT_DRAWERS[this.type](ctx, {
      radius: this.radius,
      layers: [{ color: this.color, offset: 0 }]
    });
    ctx.restore();
  }
}