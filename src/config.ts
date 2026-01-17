export const GAME_WIDTH = 400;
export const GAME_HEIGHT = 800;
export const MAX_DROP_AMOUNT = 10;
export const MAX_BET_AMOUNT = 10;
export const VALUES = [5, 1.5, 0.5, 1.5, 5]

export const CREDIT = 100;
export const BET_PER_BALL = 1;
export const DROP_AMOUNT = 1;


export const EVENTS = {
    UI_DROP_AMOUNT_CHANGED: 'ui:drop:amount:changed',
    UI_BET_PER_BALL_CHANGED: 'ui:betperball:changed',
    GAME_CREDIT_UPDATED: 'game:credit:updated',
    BALL_DROPPED: 'ball:dropped',
    BALL_HIT_PRIZE_HOLE: 'ball:hit:prizehole',
    BALL_HIT_OUTSIDE: 'ball:hit:outside'
}

export const DELAY = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));
