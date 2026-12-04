let p;
let powerUps;

let enemySkeletons = [];
let enemyImage = [];

let powerSkeletons = [];
let powerImage = [];

let spawn_timer = 0;
let livesLabel;
let overLabel;

let inputs;
let worldSpeed = PHYSICS.baseScrollSpeed;
let worldSpeedOffset = 0;

let gameReady = false;
let gameStarted = false;
let startLabel;
let controls;

function startUp() {
    if (!gameReady || gameStarted) return;

    gameStarted = true;
    startLabel.remove();

    livesLabel = createDiv(`Lives: ${powerUps.lives}`);
    livesLabel.position(16, 16);
    livesLabel.style('color', 'white');

    startLevel(1);
    sendMusicEvent('START_MUSIC');

}

async function setup() {
    const canvas = createCanvas(800, 400, WEBGL);
    canvasElement = canvas;

    background(255);
    startLabel = createScreenLabel("Loading...");

    inputs = new InputState();
    await load_proj_frames();
    powerUps = new PowerUpManager;
    p = new Player();
    loadSounds()

    // Wait for the player's sprite frames
    while (p.ship.frames.length !== 3) {
        await new Promise(resolve =>
            requestAnimationFrame(resolve)
        );
    }

    // Wait for Strudel's module to become available
    while (!window.musicReady) {
        await new Promise(resolve =>
            requestAnimationFrame(resolve)
        );
    }

    // Wait for music initialization
    await window.musicReady;

    // Everything required above is ready
    gameReady = true;

    startLabel.html("Click to Play");
    startLabel.style('cursor', 'pointer');

    startLabel.mousePressed(startUp);
    canvas.mousePressed(startUp);

    controls = createDiv("w: speed up\ns: slow down\na: left\nd: right\nspace: jump\n shift: shoot");

    controls.position(width, 0);
    controls.style('white-space', 'pre-line')
    controls.style('color', 'black');
    controls.style('font-size', '25pt');
    controls.style('transform', 'translate(10%, 10%)');

}

function draw() {
    if (!gameStarted) {
        background(255);
        return;
    }
    
    background(0);

    inputs.update();
    updateWorldSpeed();

    // PERSPECTIVE LINES //

    stroke(255, 255, 255, 100);
    strokeWeight(1);
    line(0, 0, 0, -2*canvasWidth, 2*canvasHeight, 0);
    line(0, 0, 0, 2*canvasWidth, 2*canvasHeight, 0);

    line(0, 0, 0, -2*canvasWidth, -2*canvasHeight, 0);
    line(0, 0, 0, 2*canvasWidth, -2*canvasHeight, 0);

    line(0, 0, 0, -3/4*canvasWidth, 2*canvasHeight, 0);
    line(0, 0, 0, 3/4*canvasWidth, 2*canvasHeight, 0);

    line(0, 0, 0, -3/4*canvasWidth, -2*canvasHeight, 0);
    line(0, 0, 0, 3/4*canvasWidth, -2*canvasHeight, 0);

    line(0, 0, 0, 0, -2*canvasHeight, 0);
    line(0, 0, 0, 0, 2*canvasHeight, 0);

    noStroke();

    imageMode(CENTER);
    spawn_timer++;

    // SPAWN ENEMIES //

    if (spawn_timer % getSpawnInterval() === 0 && canSpawnEnemy() === true) {
        const isUp = Math.random() < 0.5;
        //Chooses enemy type based on the current level's rarities
        const enemyType = chooseEnemyType()
        enemySkeletons.push(
            new EnemyBody(
                constrain(Math.random() * canvasWidth * 2 - canvasWidth, getWorldBounds().left, getWorldBounds().right),
                canvasDepth,
                25,
                isUp,
                enemyType
            )
        );
        //OLD CODE (if u want to revert it): 
        //enemyImage.push(new asteroid(false));

        //NEW CODE: (20% chance of spawning nebulas)
        //enemyImage.push(Math.random() < 0.2 ? new nebula(false) : new asteroid(false))

        //NEW NEW CODE: (chooses enemy image based on the enemy type)
        if (enemyType == 'Nebula' || enemyType == 'Quasar') {
            enemyImage.push(new nebula(isUp))
        } 
        else{
            enemyImage.push(new asteroid(isUp))
        }
        onEnemySpawned()
    }

    // SPAWN POWERUPS //

    if (spawn_timer % 800 === 0 && powerSkeletons.length < 4) {
        powerSkeletons.push(
            new PowerUpBody(
                constrain(Math.random() * canvasWidth * 2 - canvasWidth, getWorldBounds().left, getWorldBounds().right),
                canvasDepth,
                17,
                powerUps.pickType()
            )
        );
        powerImage.push(new powerup(false));

    }

    // DRAW ENEMIES //

    for (let i = 0; i < enemySkeletons.length; i++) {
        if (enemySkeletons[i].z > 0) {
            const position = enemySkeletons[i].getPosition();
            const pointX = adjX(position.x, position.z);
            const pointY = adjY(position.y, position.z);
            const scale = adjScale(position.z);

            enemyImage[i].draw(pointX, pointY, scale);
        }
    }

    // DRAW POWERUPS //

    for (let i = 0; i < powerSkeletons.length; i++) {
        const position = powerSkeletons[i].getPosition();
        const pointX = adjX(position.x, position.z);
        const pointY = adjY(position.y, position.z);
        const scale = adjScale(position.z);

        powerImage[i].draw(pointX, pointY, scale);
    }

    // DRAW PLAYER //

    p.draw();

    const wasInvincible = powerUps.invincible;

    powerUps.update(p);

    // updates invincibility for music events
    if (wasInvincible !== powerUps.invincible) {
        sendMusicEvent("INVINCIBLE_CHANGE", {
            invincible: powerUps.invincible
        });
    }
    p.update();

    // ENEMY COLLISION WITH PLAYER //

    for (let i = enemySkeletons.length - 1; i >= 0; i--) {
        if (i === -1) {
            return;
        }
        const enemy = enemySkeletons[i];

        if (hitTest(p, enemy)) {
            const lostLife = powerUps.takeHit();

            if (lostLife) {
                background(255);
                livesLabel.html(`Lives: ${powerUps.lives}`);
                playSound(playerHitSound)

                // MUSIC EVENT //
                sendMusicEvent("PLAYER_HIT", {
                    lives: powerUps.lives
                });
            }
            
            enemySkeletons.splice(i, 1);
            enemyImage.splice(i, 1);

            continue;
        }
        if (enemy.z <= 0) {
            const position = enemy.getPosition();
            const pointX = adjX(position.x, position.z);
            const pointY = adjY(position.y, position.z);
            const scale = adjScale(position.z);

            enemyImage[i].draw(pointX, pointY, scale);
        }
    }

    // ENEMY PROJECTILE COLLISION //

    for (let i = p.weapon.projectiles.length - 1; i >= 0; i--) {
        if (i === -1) {
            return;
        }
        const projectile = p.weapon.projectiles[i];
        if (!projectile || !projectile.alive) continue;

        for (let j = enemySkeletons.length - 1; j >= 0; j--) {
            const enemy = enemySkeletons[j];
            if (!enemy) continue;

            if (hitTest(projectile, enemy)) {
                enemySkeletons.splice(j, 1);
                enemyImage.splice(j, 1);
                //makes the pitch between 0.8 and 1.6
                enemyHitSound.playbackRate = (Math.random() * 0.8) + 0.8
                playSound(enemyHitSound)
                projectile.alive = false;

                break;
            }
        }
    }

    // POWERUP COLLISION WITH PLAYER //

    for (let i = powerSkeletons.length - 1; i >= 0; i--) {
        if (i === -1) {
            return;
        }
        if (hitTest(p, powerSkeletons[i])) {
            powerUps.collect(powerSkeletons[i].type, p);

            if (powerSkeletons[i].type === "extraLife") {
                playSound(oneUpSound);

                // update lives for music events
                sendMusicEvent("PLAYER_HIT", {
                    lives: powerUps.lives
                });}

            if (powerSkeletons[i].type === "spreadShot") {playSound(spreadshotSound)}
            if (powerSkeletons[i].type === "invincibility") {
                playSound(invincibilitySound);

                // update invincibility for music events
                sendMusicEvent("INVINCIBLE_CHANGE", {
                    invincible: powerUps.invincible
                });
            }

            livesLabel.html(`Lives: ${powerUps.lives}`);

            powerSkeletons.splice(i, 1);
            powerImage.splice(i, 1);

        }
    }

    // UPDATE POWERUPS //

    for (const power of powerSkeletons) {
        power.update(worldSpeed);

        if (power.z < -200) {
            power.z = canvasDepth;
            power.prevZ = canvasDepth;
        }
    }

    // UPDATE ENEMIES //

    for (const enemy of enemySkeletons) {
        enemy.update(worldSpeed);
        if (enemy.z < -200) {
            enemy.z = canvasDepth;
            enemy.prevZ = canvasDepth;
        }
    }

    updateLevel()

    //only draw debug visuals if the debug key is pressed
    if (inputs.debugging) {
        drawDebugVisuals();
    }

    if (powerUps.gameOver) {
        sendMusicEvent("GAME_OVER");
        noLoop();
        overLabel = createScreenLabel("GAME OVER");
    }
}

function updateWorldSpeed() {
    PHYSICS.baseScrollSpeed = Math.min(PHYSICS.maxForwardSpeed, PHYSICS.baseScrollSpeed + PHYSICS.baseSpeedIncrease)
    PHYSICS.maxBackwardSpeed =  3/5 * PHYSICS.baseScrollSpeed

    if (inputs.forward) {
        worldSpeedOffset += PHYSICS.forwardAccel;

        worldSpeedOffset = Math.min(worldSpeedOffset, PHYSICS.maxForwardSpeed);

    } else if (inputs.backward) {
        worldSpeedOffset -= PHYSICS.backwardAccel;

        worldSpeedOffset = Math.max(worldSpeedOffset, -PHYSICS.maxBackwardSpeed);

    } else {
        worldSpeedOffset *= PHYSICS.depthDrag;

        if (Math.abs(worldSpeedOffset) < 0.05) {
            worldSpeedOffset = 0;
        }
    }
    worldSpeed = PHYSICS.baseScrollSpeed + worldSpeedOffset;
}

function createScreenLabel(message) {
    const label = createDiv(message);

    label.position(width/2, height/2);
    label.style('font-weight', 'bold');
    label.style('color', 'black');
    label.style('font-size', '50pt');
    label.style('transform', 'translate(-50%, -50%)');

    return label;
}