//sound credit for oneUpSound (from freesound.org)
//powerup.wav by BananaMilkshake -- https://freesound.org/s/632702/ -- License: Attribution 4.0

let playerHitSound
let enemyHitSound

let oneUpSound
let spreadshotSound
let invincibilitySound

let projectileSound

let levelClearSound
let levelSpeedSound

function loadSounds() {
    playerHitSound = new Audio('henryCode/playerHit.wav')
    playerHitSound.volume = 0.2
    playerHitSound.playbackRate = 0.6
    playerHitSound.preservesPitch = false

    enemyHitSound = new Audio('henryCode/playerHit.wav')
    enemyHitSound.volume = 0.25
    enemyHitSound.preservesPitch = false

    oneUpSound = new Audio('henryCode/oneUp.wav')
    oneUpSound.volume = 0.8
    oneUpSound.playbackRate = 0.8

    spreadshotSound = new Audio('henryCode/spreadshot.wav')
    spreadshotSound.volume = 0.8

    invincibilitySound = new Audio('henryCode/invincible.wav')
    invincibilitySound.volume = 0.4
    

    projectileSound = new Audio('henryCode/laser.wav')
    projectileSound.volume = 0.1
    projectileSound.playbackRate = 0.5
    projectileSound.preservesPitch = false

    levelClearSound = new Audio('henryCode/levelClear.wav')
    levelClearSound.volume = 0.7
    levelClearSound.preservesPitch = false

    levelSpeedSound = new Audio('henryCode/levelSpeed.wav')
    levelSpeedSound.volume = 0.6
    levelSpeedSound.preservesPitch = false
}



//plays the sound and resets it to the beginning of the sound
function playSound(sound) {
    if (!sound) return
    sound.currentTime = 0
    sound.play()
}




