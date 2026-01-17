import Matter, { IBodyDefinition } from "matter-js";

export class PhysicsEngine {
    engine = Matter.Engine.create();
    world = this.engine.world;
    bodies: { pixi: any, body: Matter.Body }[] = [];


    addCircle(pixiObj: any, x: number, y: number, radius: number, options?: IBodyDefinition): Matter.Body {
        const body = Matter.Bodies.circle(x, y, radius, options);

        Matter.World.add(this.world, body);
        this.bodies.push({ pixi: pixiObj, body });
        return body;
    }

    addRectangle(pixiObj: any, x: number, y: number, width: number, height: number, isStatic: boolean = true, restitution: number, friction: number): Matter.Body {
        const body = Matter.Bodies.rectangle(x, y, width, height, {
            isStatic,
            restitution,
            friction
        });
        
        Matter.World.add(this.world, body);
        if(!isStatic && pixiObj) {
        this.bodies.push({ pixi: pixiObj, body });
        }
        return body;
    }

    update(delta: any) {
        // `delta` should be milliseconds (deltaMS from PIXI ticker).
        Matter.Engine.update(this.engine, delta);

        // Sync Pixi objects to Matter bodies
        for (const entry of this.bodies) {
            entry.pixi.position.set(entry.body.position.x, entry.body.position.y);
            entry.pixi.rotation = entry.body.angle;
        }
    }
}