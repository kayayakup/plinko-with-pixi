import Matter from "matter-js";
import { Container, Sprite, ColorMatrixFilter } from "pixi.js";
import { PhysicsEngine } from "./engine";
export class Ball extends Container
{
    _sprite: Sprite
    body!: Matter.Body;
    _index: number;
    startPosition: {x: number, y: number};
    _hitFilter: ColorMatrixFilter;
    
    constructor(x: number, y: number, index: number)
    {
        super();
        
        this._hitFilter = new ColorMatrixFilter();
        this._sprite = Sprite.from("ball");
        this._sprite.filters = [this._hitFilter];
        this.addChild(this._sprite);
        this.position.set(x,y);
        this._index = index;
        this.label = "ball_"+ this._index;
        this._sprite.anchor.set(0.5);
        this.startPosition = {x: x, y: y};
    }

    public setBody(engine: PhysicsEngine)
    {
        this.body = engine.addCircle(this, this.x, this.y, 8, {
            restitution: 0.4,
            friction: 0.05,
            isStatic: false,
            collisionFilter: { group: -1 }
        });
        this.body.label = this.label;
        (this.body as any).gameObject = this;
        Matter.Sleeping.set(this.body, true); // Start the ball sleeping
    }

    public reset()
    {
        Matter.Sleeping.set(this.body, true); // Start the ball sleeping
        Matter.Body.setPosition(this.body, this.startPosition);
        (this.body as any).hasHitHole = false;
    }
}