function drawDebugVisuals() {
    push();
    rectMode(CENTER);
    noFill();
    stroke(255, 0, 0);
    strokeWeight(2);

    for (const enemy of enemySkeletons) {
        const position = enemy.getPosition();
        const x = adjX(position.x, position.z);
        const y = adjY(position.y, position.z);
        const size = 2 * enemy.radius * adjScale(position.z);
        rect(x, y, size, size);
    }
    pop();
}