import { Body } from "matter-js";
import { PhysicsEngine } from "./engine";
import { Container, Graphics } from "pixi.js";

export class Outside extends Container {
    collider!: Body;
    _sprite;
    constructor(x: number, y: number, width: number, height: number)
    {
        super();
        this.pivot.set(width/2, height/2);
        this.position.set(x, y);
        this._sprite = new Graphics().roundRect(0, 0, width, height, 10).fill({color: 0x335533, alpha: 0.5});
        this.addChild(this._sprite);
    }

    public setBody(engine: PhysicsEngine)
    {
        this.collider = engine.addRectangle(this, this.x, this.y, this.width, this.height, true, 0.4, 0.05);
        this.collider.label = "outside";
    }
}