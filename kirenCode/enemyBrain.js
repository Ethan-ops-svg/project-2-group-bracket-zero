function moveEnemy(posX,posY,posZ,enemyType){
    if(enemyType === 'Asteroid'){
        return basicMovement(posX,posY,posZ)
    }
    if(enemyType === 'Comet'){
        return speedsterMovement(posX,posY,posZ)
    }
}
function basicMovement(posX,posY,posZ){
    return({x: posX, y: posY, z: posZ})
    //Does not move on its own, it only scrolls
}
function speedsterMovement(posX,posY,posZ){
    return({x: posX, y: posY, z: posZ - 1})
    //Moves faster than the normal enemy
}
function sonicMovement(posX,posY,posZ){
    const bounds = getWorldBounds()
    if (posY === bounds.ceiling){
        const tempX = posX + 2
        let nextY = posY
        if (tempX > bounds.right){
            nextY = bounds.floor
        }
        return ({x: tempX, y: nextY, z: posZ})
    }
    const tempX = posX - 2
    let nextY = posY
    if (tempX < bounds.left){
        nextY = bounds.ceiling
    }
    return ({x: tempX, y: nextY, z: posZ})
    //Moves in a circle around the screen, like sonic in a loop-de-loop
}
function goombaMovement(posX,posY,posZ){
    const bounds = getWorldBounds()
    if (posX % 2 === 0){
        const tempX = posX + 2
        if (tempX > bounds.right){
            return ({x: bounds.right - 1, y: posY, z: posZ})
        }
        return ({x: tempX, y: posY, z: posZ})
    }
    const tempX = posX - 2
    if (tempX < bounds.left){
        return ({x: bounds.left, y: posY, z: posZ})
    }
    return ({x: tempX, y: posY, z: posZ})
    //Moves left and right, 'bouncing' off walls, like a goomba
}
function jitterMovement(posX,posY,posZ){
    const randomX = Math.floor(Math.random() * 5) - 2
    posX += randomX
    const bounds = getWorldBounds()
    if (posX < bounds.left){
        posX = bounds.left
    }
    if (posX > bounds.right){
        posX = bounds.right
    }
    return({x: posX, y: posY, z: posZ})
    //Moves randomly, probably not viable for game, but I wanted to see what it looked like
}