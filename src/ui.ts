import { eventEmitter} from "./eventemitter.ts";
import { BET_PER_BALL, DELAY, DROP_AMOUNT, EVENTS, MAX_BET_AMOUNT, MAX_DROP_AMOUNT } from "./config.ts";
import { Wallet } from "./wallet.ts";
export class UI implements Disposable {
    private dropAmountminusButton: HTMLButtonElement | null;
    private dropAmountplusButton: HTMLButtonElement | null;
    private betPerBallminusButton: HTMLButtonElement | null;
    private betPerBallplusButton: HTMLButtonElement | null;
    private dropBallButton: HTMLButtonElement | null;
    private dropValueElement: HTMLElement | null;
    private betPerBallValueElement: HTMLElement | null;
    private creditElement: HTMLElement | null;
    private overlay: HTMLElement | null;
    private refreshBtn: HTMLElement | null;
    private dropCounter = 0;
    _dropAmount: number = DROP_AMOUNT;
    _betPerBall: number = BET_PER_BALL;

    constructor() {
        const dropPanel = document.getElementById("drop-panel");
        const betPanel = document.getElementById("bet-panel");
        this.dropAmountminusButton = dropPanel?.querySelector('.control-button.minus') ?? null;
        this.dropAmountplusButton  = dropPanel?.querySelector('.control-button.plus') ?? null;
        this.betPerBallminusButton  = betPanel?.querySelector('.control-button.minus') ?? null;
        this.betPerBallplusButton  = betPanel?.querySelector('.control-button.plus') ?? null;
        this.dropBallButton = document.getElementById('play') as HTMLButtonElement | null;
        this.dropValueElement = document.getElementById('dropValue') as HTMLElement | null;
        this.betPerBallValueElement = document.getElementById('betValue') as HTMLElement | null;
        this.creditElement = document.getElementById('creditValue') as HTMLElement | null;
        this.overlay = document.getElementById("low-credit-overlay") as HTMLElement | null;
        this.refreshBtn = document.getElementById("refresh-btn") as HTMLElement | null;

        if (this.dropAmountminusButton) {
            this.dropAmountminusButton.addEventListener('click', this.onDropMinusClick);
        }
        if (this.dropAmountplusButton) {
            this.dropAmountplusButton.addEventListener('click', this.onDropPlusClick);
        }
        if (this.betPerBallminusButton) {
            this.betPerBallminusButton.addEventListener('click', this.onBetMinusClick);
        }
        if (this.betPerBallplusButton) {
            this.betPerBallplusButton.addEventListener('click', this.onBetPlusClick);
        }
        if (this.dropBallButton) {
            this.dropBallButton.addEventListener('click', this.handleDropClick);
        }

        if (this.refreshBtn) {
            this.refreshBtn.addEventListener("click", this.reload);
        }
        eventEmitter.on(EVENTS.GAME_CREDIT_UPDATED, this.onCreditUpdated, this); 
        eventEmitter.on(EVENTS.UI_DROP_AMOUNT_CHANGED, this.onDropAmountUpdated, this); 
        eventEmitter.on(EVENTS.UI_BET_PER_BALL_CHANGED, this.onBetPerBallUpdated, this); 
        eventEmitter.on(EVENTS.BALL_HIT_PRIZE_HOLE, this.onDropCounterChanged, this);
        eventEmitter.on(EVENTS.BALL_HIT_OUTSIDE, this.onDropCounterChanged, this);

        eventEmitter.emit(EVENTS.GAME_CREDIT_UPDATED, Wallet.instance.credit); // Initial update
        eventEmitter.emit(EVENTS.UI_DROP_AMOUNT_CHANGED, this._dropAmount); // Initial update
        eventEmitter.emit(EVENTS.UI_BET_PER_BALL_CHANGED, this._betPerBall); // Initial update
    }

    private onDropMinusClick = (): void => {
        this._dropAmount <= 1 ? this._dropAmount = 1 : this._dropAmount--;
        eventEmitter.emit(EVENTS.UI_DROP_AMOUNT_CHANGED, this._dropAmount);
    }
    
    private onDropPlusClick = (): void => {
        this._dropAmount >= MAX_DROP_AMOUNT ? this._dropAmount = MAX_DROP_AMOUNT : this._dropAmount++;
        eventEmitter.emit(EVENTS.UI_DROP_AMOUNT_CHANGED, this._dropAmount);
    }

    private onBetMinusClick = (): void => {
        this._betPerBall <= 1 ? this._betPerBall = 1 : this._betPerBall--;
        eventEmitter.emit(EVENTS.UI_BET_PER_BALL_CHANGED, this._betPerBall);
    }
    
    private onBetPlusClick = (): void => {
        this._betPerBall >= MAX_BET_AMOUNT ? this._betPerBall = MAX_BET_AMOUNT : this._betPerBall++;
        eventEmitter.emit(EVENTS.UI_BET_PER_BALL_CHANGED, this._betPerBall);
    }

    private handleDropClick = async (): Promise<void> => {
        this.disableUI(true);
        this.dropCounter = this._dropAmount;
        for(let i = 0; i < this._dropAmount; i++)
        {
            eventEmitter.emit(EVENTS.BALL_DROPPED);
            await DELAY(100);
        }
    }

    onDropCounterChanged = (): void =>
    {
        this.dropCounter--;
        eventEmitter.emit(EVENTS.GAME_CREDIT_UPDATED, Wallet.instance.credit);
        if(this.dropCounter <= 0)
        {
            this.checkCredit();
        }
    }

    private onCreditUpdated(newCredit: number): void {
        if(newCredit != undefined)
            this.creditElement!.textContent = newCredit.toString();
    }

    checkCredit(): void
    {
        if(Wallet.instance.credit < this._betPerBall * this._dropAmount)
        {
            eventEmitter.emit(EVENTS.UI_DROP_AMOUNT_CHANGED, 1);
            eventEmitter.emit(EVENTS.UI_BET_PER_BALL_CHANGED, 1);
        }
        if(Wallet.instance.credit < 1) {
            this.disableUI(true);
            this.refreshPagePopup();
        }
        else
            this.disableUI(false);
    }

    reload = () : void =>
    {
        location.reload();
    }

    refreshPagePopup() : void
    {
        this.overlay!.classList.remove("hidden");
    }

    disableUI(disable: boolean) : void
    {
        if (this.dropBallButton)
        {
            this.dropBallButton.disabled = disable;
        }
        if(this.dropAmountplusButton)
        {
            this.dropAmountplusButton.disabled = disable;
        }
        if(this.dropAmountminusButton)
        {
            this.dropAmountminusButton.disabled = disable;
        }
    }

    private onDropAmountUpdated(newDropAmount: number): void
    {
        this._dropAmount = newDropAmount;
        this.dropValueElement!.textContent = this._dropAmount.toString();
        if(Wallet.instance.credit < this._betPerBall * this._dropAmount)
            this.dropBallButton!.disabled = true;
        else
            this.dropBallButton!.disabled = false;
    }

    private onBetPerBallUpdated(newBetPerBall: number): void
    {
        this._betPerBall = newBetPerBall;
        this.betPerBallValueElement!.textContent = this._betPerBall.toString();
        if(Wallet.instance.credit < this._betPerBall * this._dropAmount)
            this.dropBallButton!.disabled = true;
        else
            this.dropBallButton!.disabled = false;
    }


    [Symbol.dispose](): void {
        if (this.dropAmountminusButton) {
            this.dropAmountminusButton.removeEventListener('click', this.onDropMinusClick);
        }
        if (this.dropAmountplusButton) {
            this.dropAmountplusButton.removeEventListener('click', this.onDropPlusClick);
        }

        if (this.betPerBallminusButton) {
            this.betPerBallminusButton.removeEventListener('click', this.onBetMinusClick);
        }

        if (this.betPerBallplusButton) {
            this.betPerBallplusButton.removeEventListener('click', this.onBetPlusClick);
        }

        if (this.dropBallButton) {
            this.dropBallButton.removeEventListener('click', this.handleDropClick);
        }

        if (this.refreshBtn) {
            this.refreshBtn.removeEventListener('click', this.reload);
        }
        
        eventEmitter.off(EVENTS.GAME_CREDIT_UPDATED, this.onCreditUpdated, this); 
        eventEmitter.off(EVENTS.UI_DROP_AMOUNT_CHANGED, this.onDropAmountUpdated, this); 
        eventEmitter.off(EVENTS.UI_BET_PER_BALL_CHANGED, this.onBetPerBallUpdated, this); 
        eventEmitter.off(EVENTS.BALL_HIT_PRIZE_HOLE, this.onDropCounterChanged, this);
        eventEmitter.off(EVENTS.BALL_HIT_OUTSIDE, this.onDropCounterChanged, this);

    }
}