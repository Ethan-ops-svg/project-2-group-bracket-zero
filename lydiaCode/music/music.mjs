
import '@strudel/repl';
import soundtrack from './soundtrack.strudel?raw';

const replElement = document.getElementById('game-soundtrack');

await customElements.whenDefined('strudel-editor');

async function getEditor() {
  while (!replElement.editor) {
    await new Promise(resolve => requestAnimationFrame(resolve));
  }
  return replElement.editor;
}

const editor = await getEditor();

// Load the soundtrack
editor.setCode(soundtrack);

// Start playback on the first click
document.addEventListener('click', async () => {
  try {
    await editor.evaluate();
    console.log('Strudel soundtrack started');
  } catch (error) {
    console.error('Could not start soundtrack:', error);
  }
}, { once: true });
