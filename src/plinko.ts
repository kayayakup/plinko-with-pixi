import { Container, Sprite } from "pixi.js";
import { BET_PER_BALL, EVENTS, GAME_HEIGHT, GAME_WIDTH, MAX_DROP_AMOUNT, VALUES } from "./config";
import { Dot } from "./dots";
import { StartPoint } from "./start";
import { PrizeHole } from "./prizehole";
import { Ball } from "./ball";
import { PhysicsEngine } from "./engine";
import { eventEmitter} from "./eventemitter.ts";
import { Outside } from "./outside.ts";
import { Wallet } from "./wallet.ts";
import { Sound } from "@pixi/sound";

export class Plinko extends Container {
    private _bg: Sprite;
    private _plinkoBoard: Sprite;
    private _startPoint: StartPoint;
    private _dots: Dot[] = [];
    private _prizeHoles: PrizeHole[] = [];
    private _balls : Ball[] = Array(MAX_DROP_AMOUNT);
    private _outside: Outside;
    nextBallIndex: number = 0;
    private _betPerBall: number = BET_PER_BALL;
    dropSFX: Sound;

    constructor(engine: PhysicsEngine) {
        super();

        this._bg = Sprite.from("bg");
        this.dropSFX = Sound.from("/assets/drop.wav");

        // board
        this._plinkoBoard = Sprite.from("board");
        this._plinkoBoard.anchor.set(0.5, 0.5);
        this._plinkoBoard.position.set(GAME_WIDTH / 2, GAME_HEIGHT / 2);

        //hide balls behind this for a better visuality
        this._startPoint = new StartPoint(200, 265, 60, 60);

        eventEmitter.on(EVENTS.BALL_DROPPED, this.createBall, this);
        eventEmitter.on(EVENTS.BALL_HIT_PRIZE_HOLE, this.resetBall, this);
        eventEmitter.on(EVENTS.BALL_HIT_OUTSIDE, this.resetBall, this);
        eventEmitter.on(EVENTS.UI_BET_PER_BALL_CHANGED, this.onBetPerBallUpdated, this);

        // dots
        const rows = 6;
        const spacingX = 50;
        const spacingY = 40;

        // dots
        for (let row = 1; row < rows; row++) {
            const dotsInRow = row + 1;

            const rowWidth = (dotsInRow - 1) * spacingX;
            const startX = -rowWidth / 2;

            for (let col = 0; col < dotsInRow; col++) {
                const x = startX + col * spacingX;
                const y = row * spacingY - 95;

                const dot = new Dot(x + GAME_WIDTH / 2, y + GAME_HEIGHT / 2);

                dot.setBody(engine);
                this._dots.push(dot);
            }
        }

        // balls
        for(let i = 0; i < this._balls.length; i++)
        {
            let randomX = 5;
            let offsetX = (Math.random() * 2 * randomX) - randomX;
            let ball : Ball = new Ball(GAME_WIDTH / 2 + offsetX, GAME_HEIGHT / 2 - 135, i);
            ball.setBody(engine);
            this._balls[i] = ball;
        }
        
        // holes
        for (let x = -2; x < 3; x++) {
            const hole = new PrizeHole(GAME_WIDTH / 2 + x * 50, GAME_HEIGHT / 2 + 140, 40, 40, x+2, VALUES[x+2] * this._betPerBall);
            hole.setColliders(engine);
            this._prizeHoles.push(hole);
        }

        this._outside = new Outside(GAME_WIDTH/2, 800, 500, 20);
        this._outside.setBody(engine);

        this.addChild(this._bg);
        this.addChild(this._plinkoBoard);
        this.addChild(...this._balls);
        this.addChild(this._startPoint);
        this.addChild(...this._dots);
        this.addChild(...this._prizeHoles);
        this.addChild(this._outside);

    }
    
    onBetPerBallUpdated(newBetPerBall: number) : void {
        this._betPerBall = newBetPerBall;
        for(let i=0; i < this._prizeHoles.length; i++)
        {
            this._prizeHoles[i].Value = VALUES[i] * this._betPerBall;
        }
    }

    updateCredit(newCredit: number)
    {
        Wallet.instance.credit = newCredit;
    }

    createBall()
    {
        if(Wallet.instance.credit >= this._betPerBall)
        {
            this.playSound();
            Wallet.instance.credit -= this._betPerBall;
            if(this.nextBallIndex >= this._balls.length) this.nextBallIndex = 0;
            let ball = this._balls[this.nextBallIndex++];
            if(ball) ball.body.isSleeping = false;
            eventEmitter.emit(EVENTS.GAME_CREDIT_UPDATED, Wallet.instance.credit);
        }
        
    }

    private playSound(): void
    {
        this.dropSFX.play();
    }
    
    resetBall(ball: any)
    {
        for(let i = 0; i < this._balls.length; i++)
        {
            if(this._balls[i].label == ball.ball)
            {
                this._balls[i].reset();
            }
        }
    }

}
