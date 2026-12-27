const HOLE_FIT_RATIO = 0.9;
const HOLE_STUCK_DEPTH = 0.45;
const HOLE_GROWTH_SPEED = 6;

class Hole {
  constructor() {
    this.x = 0;
    this.y = 0;
    this.radius = 0;
    this.targetRadius = 0;
    this.maxRadius = 0;
    this.placed = false;
  }

  setSize(radius, maxRadius) {
    this.radius = radius;
    this.targetRadius = radius;
    this.maxRadius = maxRadius;
  }

  placeAt(x, y) {
    this.x = x;
    this.y = y;
    this.placed = true;
  }

  moveTo(x, y, view) {
    const radiusY = this.radius * CAMERA_TILT;
    this.x = Math.min(Math.max(x, this.radius), view.width - this.radius);
    this.y = Math.min(Math.max(y, radiusY), view.height - radiusY);
  }

  update(dt, view) {
    this.radius += (this.targetRadius - this.radius) * Math.min(1, dt * HOLE_GROWTH_SPEED);
    this.moveTo(this.x, this.y, view);
  }

  fits(object) {
    return getObjectHalfWidth(object) < this.radius * HOLE_FIT_RATIO;
  }

  isBlockedBy(object) {
    return !this.fits(object)
      && floorDistance(this, object) < this.radius * HOLE_STUCK_DEPTH;
  }

  canEat(object) {
    return this.fits(object)
      && floorDistance(this, object) < this.radius - object.radius * 0.4;
  }

  grow(objectRadius, rate) {
    const area = this.targetRadius * this.targetRadius + objectRadius * objectRadius * rate;
    this.targetRadius = Math.min(this.maxRadius, Math.sqrt(area));
  }

  clipSwallowArea(ctx) {
    ctx.beginPath();
    ctx.rect(this.x - this.radius * 1.5, 0, this.radius * 3, this.y);
    ctx.ellipse(this.x, this.y, this.radius, this.radius * CAMERA_TILT, 0, 0, Math.PI * 2);
    ctx.clip();
  }

  draw(ctx) {
    const radiusX = this.radius;
    const radiusY = this.radius * CAMERA_TILT;
    const rim = this.radius * 0.12;

    ctx.save();

    ctx.fillStyle = '#E8DCCB';
    ctx.beginPath();
    ctx.ellipse(this.x, this.y, radiusX + rim, radiusY + rim * CAMERA_TILT, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#4A3B6E';
    ctx.beginPath();
    ctx.ellipse(this.x, this.y, radiusX, radiusY, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.clip();

    ctx.fillStyle = '#1E1630';
    ctx.beginPath();
    ctx.ellipse(this.x, this.y + radiusY * 0.45, radiusX, radiusY, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}