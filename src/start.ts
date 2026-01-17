import { Container, Sprite} from "pixi.js";

export class StartPoint extends Container
{
    private _sprite: Sprite;

    constructor(x: number, y: number, width: number, height: number)
    {
        super();
        this._sprite = Sprite.from("plinko");
        this._sprite.position.set(-2,0);
        this.addChild(this._sprite);
        this.pivot.set(width/2, height/2);
        this.position.set(x, y);
    }

}