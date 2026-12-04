//

let currentLevel = 1


//each row is a level, row 1 is level 1, row 2 level 2, etc. 
//enemy count is the total # of enemies in the level, 
// spawn interval is the frames between each spawn, 
// maxEnemies is the max amount of enemies that can be on screen at once. 
//level 6 is an infinite mode so if you manage to clear the first 5 levels it's just an infinite mode until you die. 
const levels = [
    {enemyCount: 10, spawnInterval: 90, maxEnemies: 4, enemyRarities: {Asteroid: 1, Comet: 0, Nebula: 0.0, Quasar: 0.0}},
    {enemyCount: 13, spawnInterval: 70, maxEnemies: 6, enemyRarities: {Asteroid: 0.8, Comet: 0.2, Nebula: 0.0, Quasar: 0.0}},
    {enemyCount: 16, spawnInterval: 60, maxEnemies: 8, enemyRarities: {Asteroid: 0.6, Comet: 0.2, Nebula: 0.1, Quasar: 0.1}},
    {enemyCount: 20, spawnInterval: 50, maxEnemies: 10, enemyRarities: {Asteroid: 0.5, Comet: 0.2, Nebula: 0.2, Quasar: 0.1}},
    {enemyCount: 25, spawnInterval: 35, maxEnemies: 13, enemyRarities: {Asteroid: 0.3, Comet: 0.3, Nebula: 0.2, Quasar: 0.2}},
    {enemyCount: Infinity, spawnInterval: 30, maxEnemies: 17, enemyRarities: {Asteroid: 0.2, Comet: 0.3, Nebula: 0.3, Quasar: 0.2}}
]

//turns level number into the level's numbers cuz the array starts
// at 0 so levels[0] is level 1, so n - 1
function getLevelData(n) {
        return levels[n - 1]
}

function chooseEnemyType() {
    const ranNum = Math.random()
    const currRarities = getRarities()
    let temp = 0
    for (const [type, rarity] of Object.entries(currRarities)){
        temp += rarity
        if (ranNum < temp){
            return(type)
        }
    }
}

//this is how many have spawned in the level so far
let levelSpawned = 0


//transition between levels will have text and stuff. will block spawning for 2 seconds
let levelTransition = false

function getRarities(){ 
    return getLevelData(currentLevel).enemyRarities
}

//checks spawn interval time per enemy based on current level
function getSpawnInterval() {
    return getLevelData(currentLevel).spawnInterval
}

//checks if enemies can spawn with 3 conditions
function canSpawnEnemy() {
    return !levelTransition &&
    levelSpawned < getLevelData(currentLevel).enemyCount &&
    enemySkeletons.length < getLevelData(currentLevel).maxEnemies
}

//counts every time an enemy spawns. called by sketch.js
function onEnemySpawned() {
    levelSpawned = levelSpawned + 1
}

//begins the level n and resets spawn count and turns off level transition
function startLevel(n) {
    currentLevel = n
    levelSpawned = 0
    levelTransition = false

    sendMusicEvent('INFINITE', {infinite: currentLevel === 6});
}

//runs every frame (called by sketch.js)
function updateLevel() {
    //updates remaining enemies label at top right
    updateRemaining()

    if (levelTransition) return

    if (levelSpawned >= getLevelData(currentLevel).enemyCount && enemySkeletons.length === 0) {
        levelTransition = true

        const nextLevel = currentLevel + 1
        const clearedLevel = currentLevel

        showBanner(nextLevel === levels.length ? `LEVEL ${nextLevel} - ENDLESS` : `LEVEL ${nextLevel}`)
        //plays ding sound
        playSound(levelClearSound)

        //plays levelClear jingle and it speeds up every level
        setTimeout(() => {
            if (!powerUps.gameOver) {
                levelSpeedSound.playbackRate = (0.7 + (clearedLevel - 1) * 0.1)
                playSound(levelSpeedSound)
            }
        }, 2500)

        setTimeout(() => {
            if (!powerUps.gameOver) startLevel(nextLevel)
            }, 3500)
        
    }
}
//sets the big level banner text at top of screen and gives it 3.5 second timer
let bannerText
function showBanner(message) {
    bannerText = createDiv(message)
    bannerText.position(width / 2, 60)
    bannerText.style('color', 'white')
    bannerText.style('font-weight', 'bold')
    bannerText.style('font-size', '36pt')
    bannerText.style('transform', 'translateX(-50%)')
    
    //removes banner after 3.5 seconds
    setTimeout(() => bannerText.remove(), 3500)
}



// ENEMIES REMAINING STUFF

//the label at the top right
let enemiesRemaining

//runs every frame
function updateRemaining() {
    //removes the text on endless level
    if (currentLevel >= levels.length) {
        if (enemiesRemaining) {
        enemiesRemaining.remove()
        enemiesRemaining = null
    }
    return //stops it
}
//creates the label once
if (!enemiesRemaining) {
    enemiesRemaining = createDiv('')
    enemiesRemaining.position(width - 155, 16)
    enemiesRemaining.style('color', 'white')
}
//calculates enemies remaining = (still waiting to spawn + currently on screen)
const remaining = ((getLevelData(currentLevel).enemyCount - levelSpawned) + enemySkeletons.length)
//.html changes the text inside the label every frame
enemiesRemaining.html(`Enemies Remaining: ${remaining}`)
}