import { Body } from "matter-js";
import { Container, Sprite, Text } from "pixi.js";
import { PhysicsEngine } from "./engine";
import { IHitAnimation } from "./IHitAnimation";
import gsap from "gsap";
import { Sound } from "@pixi/sound";

export class PrizeHole extends Container implements IHitAnimation
{
    _sprite : Sprite;
    _leftCol!: Body;
    _rightCol!: Body;
    _bottomCol!: Body;
    _index: number;
    _value!: number;
    _valueText: Text;
    _yPos: number;
    _hitAnimating: boolean = false;
    _boxhitSFX: Sound;

    constructor(x: number, y: number, width: number, height: number, index: number, value: number)
    {
        super();
        this._sprite = Sprite.from("box");
        this.addChild(this._sprite);
        this.pivot.set(width/2, height/2);
        this.position.set(x, y);
        this._index = index;
        this._yPos = this._sprite.y;
        this._value = value
        this._boxhitSFX = Sound.from("/assets/win.wav");
        this._valueText = new Text({
            text: "x"+this._value,
            style: {
                fontSize: 12,
                fill: 0xffffff,
                align: "center"
            },
            anchor: 0.5,
            position: {x: this._sprite.width/2, y:this._sprite.height/2}
        })

        this._sprite.addChild(this._valueText);
    }

    public onHit(): void {
        this.playSound();
        if (this._hitAnimating) return;
        this._hitAnimating = true;

        gsap.to(this._sprite, {
            y: this._yPos - 5,
            duration: 0.1,
            yoyo: true,
            repeat: 1,
            onComplete: () => {
                this._sprite.y = this._yPos;
                this._hitAnimating = false;
                }
            });
    }

    public setColliders(engine: PhysicsEngine)
    {
        this._leftCol = engine.addRectangle(null, this.x - this.width / 2, this.y, 3, this.height, true, 0.4, 0.05);
        this._rightCol = engine.addRectangle(null, this.x + this. width / 2, this.y, 3, this.height,true, 0.4, 0.05);
        this._bottomCol = engine.addRectangle(null, this.x, this.y + this.height / 2, this.width, 3, true, 0, 1);
        this._leftCol.label = "prizehole_wall"+ this._index;
        this._rightCol.label = "prizehole_wall"+ this._index;
        this._bottomCol.label = "prizehole_bottom_"+ this._index;
        (this._bottomCol as any).gameObject = this;
    }

    private playSound(): void
    {
        this._boxhitSFX.play();
    }

    public get Value(): number
    {
        return this._value;
    }
    
    public set Value(newVal: number)
    {
        this._value = newVal;
        this._valueText.text = "x"+this._value;
    }
}