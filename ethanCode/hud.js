// hud.js
// On-screen text: score, high score, level, power-up timers, pickup message
// and final score. Styled like the "Lives" label: plain white HTML text.
// The lives, enemies remaining, level banner and GAME OVER text are already
// drawn elsewhere, so they are not repeated here.
//
// This file hooks itself into p5, so sketch.js doesn't need to call it.

class Hud {
  constructor() {
    // Left column, continuing down from the Lives label at (16, 16).
    this.scoreLabel = this._makeLabel(16, 40);
    this.highScoreLabel = this._makeLabel(16, 64);
    this.levelLabel = this._makeLabel(16, 88);
    this.invincibleLabel = this._makeLabel(16, 112);
    this.spreadLabel = this._makeLabel(16, 136);

    // Centered messages.
    this.noticeLabel = this._makeCenteredLabel(height / 2 - 70, "20pt");
    this.finalLabel = this._makeCenteredLabel(height / 2 + 50, "20pt");
  }

  _makeLabel(x, y) {
    const label = createDiv("");
    label.position(x, y);
    label.style("color", "white");
    label.style("white-space", "nowrap");
    return label;
  }

  _makeCenteredLabel(y, size) {
    const label = this._makeLabel(width / 2, y);
    label.style("font-weight", "bold");
    label.style("font-size", size);
    label.style("transform", "translateX(-50%)");
    return label;
  }

  // Only touch the page when the text actually changes.
  _setText(label, message) {
    if (label.lastMessage === message) return;
    label.lastMessage = message;
    label.html(message);
  }

  _timerText(name, frames) {
    return frames > 0 ? `${name}: ${(frames / 60).toFixed(1)}s` : "";
  }

  // Call once per frame.
  update(score, powerUps, level, isEndless) {
    this._setText(this.scoreLabel, `Score: ${score.score}`);
    this._setText(this.highScoreLabel, `High Score: ${score.highScore}`);
    this._setText(this.levelLabel, `Level: ${level}${isEndless ? " (Endless)" : ""}`);

    // Move the spread timer up when it's the only one showing.
    const invincible = powerUps.timers.invincibility;
    this._setText(this.invincibleLabel, this._timerText("Invincible", invincible));
    this._setText(this.spreadLabel, this._timerText("Spread Shot", powerUps.timers.spreadShot));
    this.spreadLabel.position(16, invincible > 0 ? 136 : 112);

    const showNotice = powerUps.noticeTimer > 0 && !powerUps.gameOver;
    this._setText(this.noticeLabel, showNotice ? powerUps.notice : "");

    if (powerUps.gameOver) this._showGameOver(score);
  }

  _showGameOver(score) {
    this._setText(this.finalLabel, `Final Score: ${score.score}`);
    // The last frame is a white flash, so switch to black text.
    const labels = [
      this.scoreLabel,
      this.highScoreLabel,
      this.levelLabel,
      this.invincibleLabel,
      this.spreadLabel,
      this.finalLabel,
    ];
    for (const label of labels) label.style("color", "black");
  }
}

// ---- Hook into p5 -------------------------------------------------------
// postsetup runs once after setup(); postdraw runs after every draw(),
// including the last one before noLoop().

p5.registerAddon((p5, fn, lifecycles) => {
  let hud = null;

  lifecycles.postsetup = function () {
    scoreKeeper = new ScoreManager();
    hud = new Hud();
  };

  lifecycles.postdraw = function () {
    if (!hud) return;
    // p and powerUps come from sketch.js; the level values from levelData.js.
    scoreKeeper.update(p.distance, currentLevel, levelTransition);
    hud.update(scoreKeeper, powerUps, currentLevel, currentLevel >= levels.length);
  };
});