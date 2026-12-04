
import * as core from '@strudel/core';
import * as mini from '@strudel/mini';
import * as audio from '@strudel/webaudio';
import * as tonal from '@strudel/tonal';

import { transpiler } from '@strudel/transpiler';
import soundtrack from './soundtrack.strudel?raw';



// GLOBAL GAMESTATE VARS //

window.musicState = {
    level: 1,
    lives: 3,
    invincible: false,
    gameOver: false,
    infinite: false
};


// AUDIO ENGINE //

const engine = audio.webaudioRepl({
    transpiler
});

let started = false;
let starting = false;

// PRELOAD SAMPLES //

async function preloadDrums() {
    const drums = [
        { s: "bd", n: 1 },
        { s: "sd", n: 2 },
        { s: "hh", n: 4 },
        { s: "rd", n: 0 },
        { s: "cr", n: 0 }
    ];

    await Promise.all(
        drums.map(async (drum) => {
            const sound = audio.getSound(drum.s);
            if (!sound?.data?.samples) {
                throw new Error('Sample not found: ', drum.s);
            }
            await audio.getSampleBuffer(
                drum, sound.data.samples
            );
        })
    )
}


// INITIALIZE STRUDEL //

async function initializeMusic() {
    await core.evalScope(core, mini, audio, tonal);
    await audio.registerSynthSounds();

    const ds =
        'https://raw.githubusercontent.com/felixroos/dough-samples/main';

    const ts =
        'https://raw.githubusercontent.com/todepond/samples/main';

    const tc =
        'https://raw.githubusercontent.com/tidalcycles/uzu-drumkit/main';

    await Promise.all([
        audio.samples(`${ds}/tidal-drum-machines.json`),
        audio.samples(`${ds}/Dirt-Samples.json`),
        audio.samples(`${tc}/strudel.json`)
    ]);

    await audio.aliasBank(
        `${ts}/tidal-drum-machines-alias.json`
    );

    await preloadDrums();
}

const musicReady = initializeMusic();
window.musicReady = musicReady;


// START MUSIC //

async function startMusic() {
    if (started || starting || window.musicState.gameOver) return;

    starting = true;

    try {
        await audio.getAudioContext().resume();
        await audio.initAudio();
        await musicReady;

        // Remove editor-only visualization
        const code = soundtrack.replace(
            /\._pianoroll\(\)/g,
            ''
        );

        if (window.musicState.gameOver) return;
        await engine.evaluate(code);

        started = true;
        console.log('Soundtrack started');

    } catch (error) {
        console.error('Soundtrack error:', error);

    } finally {
        starting = false;
    }
}


// GAME EVENTS //

window.sendMusicEvent = function(type, data = {}) {
    const state = window.musicState;

    switch (type) {
        case 'START_MUSIC':
            startMusic();
            break;

        case 'PLAYER_HIT':
            state.lives = data.lives;
            break;

        case 'INVINCIBLE_CHANGE':
            state.invincible = data.invincible;
            break;

        case 'INFINITE':
            state.infinite = data.infinite;
            break;

        case 'GAME_OVER':
            state.gameOver = true;
            engine.stop();
            started = false;
            break;
    }
};


// // START ON FIRST CLICK //

// document.addEventListener('click', () => {
//     window.sendMusicEvent('START_MUSIC');
// });
