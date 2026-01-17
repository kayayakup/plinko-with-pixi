import { Application, Assets} from "pixi.js";
import { Plinko } from "./plinko";
import { GAME_WIDTH, GAME_HEIGHT, EVENTS } from "./config";
import { UI } from "./ui";
import { PhysicsEngine } from "./engine";
import { Events } from "matter-js";
import { eventEmitter } from "./eventemitter";
import { Wallet } from "./wallet";


(async () => {
  // Load textures as bundle
  Assets.addBundle('game', {
    bg: "/assets/bg.png",
    board: "/assets/board.png",
    plinko: "/assets/plinko.png",
    ball: "/assets/ball.png",
    box: "/assets/box.png"
  });

  await Assets.loadBundle("game");

  const app = new Application();
  (globalThis as any).__PIXI_APP__ = app;
  const engine = new PhysicsEngine();
  new Wallet();

  Events.on(engine.engine, "collisionStart", (event) => {
  for (const pair of event.pairs) {

    const ball = pair.bodyA.label.startsWith("ball_") ? pair.bodyA : pair.bodyB.label.startsWith("ball_") ? pair.bodyB : null;
    const hole = pair.bodyB.label.startsWith("prizehole_bottom") ? pair.bodyB : pair.bodyA.label.startsWith("prize_hole_") ? pair.bodyA : null;
    const outside = pair.bodyB.label.startsWith("outside") ? pair.bodyB : pair.bodyA.label.startsWith("outside") ? pair.bodyA : null;
    const dot = pair.bodyB.label.startsWith("dot") ? pair.bodyB : pair.bodyA.label.startsWith("dot") ? pair.bodyA : null;
    if(dot)
    {
      (dot as any).gameObject.onHit();
    }
    if(hole)
    {
      (hole as any).gameObject.onHit();
    }
    if(ball && hole && ball.isSleeping == false)
    {
      ball.isSleeping = true;
                                                                        
      // update credit first so listeners that rely on GAME_CREDIT_UPDATED see the new value
      Wallet.instance.credit += (hole as any).gameObject.Value;
      eventEmitter.emit(EVENTS.GAME_CREDIT_UPDATED, Wallet.instance.credit);

      eventEmitter.emit(EVENTS.BALL_HIT_PRIZE_HOLE, {ball: ball.label, hole: (hole as any).gameObject.value});

    }

    if(ball && outside && ball.isSleeping == false)
    {
      ball.isSleeping = true;
      eventEmitter.emit(EVENTS.BALL_HIT_OUTSIDE, {ball: ball.label});
    }

  }
});

  const plinko = new Plinko(engine);
  await app.init({ background: "#1099bb", width: GAME_WIDTH, height: GAME_HEIGHT});


  document.getElementById("pixi-container")!.appendChild(app.canvas);

  new UI();
  app.stage.addChild(plinko);


  app.ticker.add(() => {
    engine.update(app.ticker.deltaMS);
  });
})();
