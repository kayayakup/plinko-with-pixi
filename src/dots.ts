import {Container, Graphics } from "pixi.js";
import { PhysicsEngine } from "./engine";
import { IHitAnimation } from "./IHitAnimation";
import gsap from "gsap";
import { Sound } from "@pixi/sound";

export class Dot extends Container implements IHitAnimation
{
    private _sprite: Graphics
    body!: Matter.Body;
    hitSFX: Sound;

    constructor(x: number, y: number, radius: number = 8)
    {
        super();
        this._sprite = new Graphics().circle(0, 0, radius).fill({color: 0xffffff});
        this.addChild(this._sprite);
        this.hitSFX = Sound.from("/assets/dothit.wav");
        this.position.set(x, y);
    }

    public onHit(): void {
        this.playSound();
        gsap.to(this._sprite, {
            alpha: 0.3,
            duration: 0.1,
            onComplete: () =>
            {
                this._sprite.alpha = 1;
            }
        });
    }

    private playSound(): void
    {
        this.hitSFX.play();
    }
    
    setBody(engine: PhysicsEngine)
    {
        this.body = engine.addCircle(this, this.x, this.y, 8,
            {
                isStatic: true,
                restitution: 0.4,
                friction: 0.05,
                label: "dot" + this.x*this.y
            }
        );

        (this.body as any).gameObject = this;
    }
}