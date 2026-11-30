// scoreManager.js
// Keeps the score and the saved high score.
//
// Points come from:
//   - shooting an enemy        (reported by hitTest() in collision.js)
//   - grabbing a power-up      (reported by PowerUpManager.collect())
//   - distance travelled       (player.distance)
//   - clearing a level
// Crashing into an enemy is worth nothing.

const SCORE = {
  // Points for shooting each enemy type (names match levelData.js).
  enemy: {
    Asteroid: 100, // only scrolls
    Comet: 150, // approaches faster
    Nebula: 200, // circles the walls
    Quasar: 200, // bounces side to side
  },
  powerUp: 50,
  levelClear: 500, // multiplied by the level number
  distancePerPoint: 100, // z units travelled for 1 point
  storageKey: "mooseLifeHighScore",
};

class ScoreManager {
  constructor() {
    this.score = 0;
    this.highScore = this._loadHighScore();
    this.distancePoints = 0; // distance points already added
    this.wasTransitioning = false;
  }

  add(points) {
    this.score += points;
    if (this.score > this.highScore) {
      this.highScore = this.score;
      this._saveHighScore();
    }
  }

  // type: the shot enemy's enemyType. Unknown types score like an asteroid.
  enemyShot(type) {
    this.add(SCORE.enemy[type] || SCORE.enemy.Asteroid);
  }

  powerUpCollected() {
    this.add(SCORE.powerUp);
  }

  // Call once per frame.
  // distance: player.distance
  // level: current level number
  // transitioning: true while the game is between levels
  update(distance, level, transitioning) {
    const earned = Math.floor(distance / SCORE.distancePerPoint);
    if (earned > this.distancePoints) {
      this.add(earned - this.distancePoints);
      this.distancePoints = earned;
    }

    // Pay the bonus only on the frame the level is cleared.
    if (transitioning && !this.wasTransitioning) {
      this.add(SCORE.levelClear * level);
    }
    this.wasTransitioning = transitioning;
  }

  // Storage can be blocked (private windows etc.), so failures are ignored.
  _loadHighScore() {
    try {
      return Number(localStorage.getItem(SCORE.storageKey)) || 0;
    } catch (e) {
      return 0;
    }
  }

  _saveHighScore() {
    try {
      localStorage.setItem(SCORE.storageKey, String(this.highScore));
    } catch (e) {
      // the high score just won't be kept after the page closes
    }
  }
}

// The one score for the current game. Created in hud.js after setup().
let scoreKeeper = null;