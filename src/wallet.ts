import { CREDIT } from "./config";

export class Wallet {
    private static _instance: Wallet;

    public credit: number;

    constructor() {
        this.credit = CREDIT;
    }

    public static get instance(): Wallet {
        if (!Wallet._instance) {
            Wallet._instance = new Wallet();
        }
        return Wallet._instance;
    }
}
