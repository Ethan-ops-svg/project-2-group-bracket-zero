function moveEnemy(posX,posY,posZ,enemyType){
    if(enemyType == 'Asteroid'){
        return(basicMovement(posX,posY,posZ))
    }
    if(enemyType == 'Comet'){
        return(speedsterMovement(posX,posY,posZ))
    }
    if(enemyType == 'Nebula'){
        return(sonicMovement(posX,posY,posZ))
    }
    if(enemyType == 'Quasar'){
        return(goombaMovement(posX,posY,posZ))
    }
    return(basicMovement(posX,posY,posZ))
}
function basicMovement(posX,posY,posZ){
    return({x: posX, y: posY, z: posZ})
    //Does not move on its own, it only scrolls
}
function speedsterMovement(posX,posY,posZ){
    return({x: posX, y: posY, z: posZ - 2})
    //Moves faster than the normal enemy
}
function slowpokeMovement(posX,posY,posZ){
    return({x: posX, y: posY, z: posZ + 2})
    //Moves slower than the normal enemy
}
function sonicMovement(posX,posY,posZ){
    const edges = getWorldBounds()
    if (posY == edges.ceiling){
        const tempX = posX + 2
        if (tempX >= edges.right){
            return({x: edges.right, y: posY + 2, z: posZ})
        }
        return({x: tempX, y: posY, z: posZ})
    }
    if (posY == edges.floor){
        const tempX = posX - 2
        if (tempX <= edges.left){
            return({x: edges.left, y: posY - 2, z: posZ})
        }
        return({x: tempX, y: posY, z: posZ})
    }
    if (posX >= edges.right){
        const nextY = Math.min(posY + 2, edges.floor)
        return({x: edges.right, y: nextY, z: posZ})
    }
    if (posX <= edges.left){
        const nextY = Math.max(posY - 2, edges.ceiling)
        return({x: edges.left, y: nextY, z: posZ})
    }
    return({x: posX, y: posY, z: posZ})
    //Moves in a circle around the screen, like sonic in a loop-de-loop
}
function goombaMovement(posX,posY,posZ){
    const edges = getWorldBounds()
    if (posX % 2 == 0){
        const tempX = posX + 2
        if (tempX > edges.right){
            return({x: edges.right - 1, y: posY, z: posZ})
        }
        return({x: tempX, y: posY, z: posZ})
    }
    const tempX = posX - 2
    if (tempX < edges.left){
        return({x: edges.left, y: posY, z: posZ})
    }
    return ({x: tempX, y: posY, z: posZ})
    //Moves left and right, 'bouncing' off walls, like a goomba
}
function jitterMovement(posX,posY,posZ){
    const ranX = Math.floor(Math.random() * 5) - 2
    posX += ranX
    const edges = getWorldBounds()
    if (posX < edges.left){
        posX = edges.left
    }
    else if (posX > edges.right){
        posX = edges.right
    }
    return({x: posX, y: posY, z: posZ})
    //Moves randomly back and forth
    //Perhaps for a future black hole or unstable star enemy type
}
function trackerMovement(posX,posY,posZ){
    const playerPos = p.getPosition().x
    if(posX < playerPos){
        posX += 1
    }
    else if (posX > playerPos){
        posX -= 1
    }
    return({x: posX, y: posY, z: posZ})
    //Follows the player
    //Perhaps for a future ufo or alien enemy type
}