// Word list for Wordle
const WORDS = ['REACT', 'JAVASCRIPT', 'PYTHON', 'GITHUB', 'CODING', 'DEPLOY', 'SERVER', 'CLIENT', 'DESIGN', 'MOBILE', 'FUNCTION', 'VARIABLE', 'OBJECT', 'ARRAY', 'STRING', 'NUMBER', 'BOOLEAN', 'PROMISE', 'ASYNC', 'AWAIT', 'FETCH', 'ROUTER', 'COMPONENT', 'STATE', 'PROPS', 'HOOKS', 'REDUX', 'WEBPACK', 'BABEL', 'ESLINT'];

let currentGame = null;
let wordleGame = null;
let snakeGame = null;
let game2048 = null;

// Open game modal
function startGame(game) {
    currentGame = game;
    const modal = document.getElementById('gameModal');
    const container = document.getElementById('gameContainer');
    container.innerHTML = '';
    
    if (game === 'wordle') {
        wordleGame = new WordleGame();
        container.appendChild(wordleGame.render());
    } else if (game === 'snake') {
        snakeGame = new SnakeGame();
        container.appendChild(snakeGame.render());
        snakeGame.start();
    } else if (game === '2048') {
        game2048 = new Game2048();
        container.appendChild(game2048.render());
    }
    
    modal.style.display = 'block';
}

function closeGame() {
    const modal = document.getElementById('gameModal');
    modal.style.display = 'none';
    if (snakeGame) snakeGame.stop();
}

window.onclick = function(event) {
    const modal = document.getElementById('gameModal');
    if (event.target === modal) {
        closeGame();
    }
}

// ===== WORDLE GAME =====
class WordleGame {
    constructor() {
        this.word = WORDS[Math.floor(Math.random() * WORDS.length)];
        this.guesses = [];
        this.currentGuess = '';
        this.gameOver = false;
        this.won = false;
    }

    render() {
        const container = document.createElement('div');
        container.className = 'wordle-container';
        
        const title = document.createElement('h2');
        title.textContent = 'Wordle';
        container.appendChild(title);
        
        const status = document.createElement('div');
        status.id = 'wordleStatus';
        status.style.marginBottom = '20px';
        status.textContent = `Guesses: ${this.guesses.length}/6`;
        container.appendChild(status);
        
        const grid = document.createElement('div');
        grid.className = 'wordle-grid';
        grid.id = 'wordleGrid';
        
        for (let i = 0; i < 6; i++) {
            for (let j = 0; j < 5; j++) {
                const tile = document.createElement('div');
                tile.className = 'tile';
                const guessIndex = i;
                const tileIndex = j;
                
                if (i < this.guesses.length) {
                    const guess = this.guesses[i];
                    const letter = guess[j];
                    tile.textContent = letter;
                    
                    if (letter === this.word[j]) {
                        tile.classList.add('correct');
                    } else if (this.word.includes(letter)) {
                        tile.classList.add('present');
                    } else {
                        tile.classList.add('absent');
                    }
                } else if (i === this.guesses.length) {
                    tile.textContent = this.currentGuess[j] || '';
                }
                
                grid.appendChild(tile);
            }
        }
        
        container.appendChild(grid);
        
        const keyboard = document.createElement('div');
        keyboard.className = 'wordle-keyboard';
        const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
        
        letters.forEach(letter => {
            const btn = document.createElement('button');
            btn.className = 'key';
            btn.textContent = letter;
            btn.onclick = () => this.handleKeyPress(letter);
            keyboard.appendChild(btn);
        });
        
        container.appendChild(keyboard);
        
        const message = document.createElement('div');
        message.id = 'wordleMessage';
        message.style.marginTop = '20px';
        message.style.fontSize = '18px';
        message.style.fontWeight = 'bold';
        container.appendChild(message);
        
        return container;
    }

    handleKeyPress(letter) {
        if (this.gameOver) return;
        
        if (letter === 'BACKSPACE') {
            this.currentGuess = this.currentGuess.slice(0, -1);
        } else if (letter === 'ENTER') {
            if (this.currentGuess.length === 5) {
                this.guesses.push(this.currentGuess);
                
                if (this.currentGuess === this.word) {
                    this.won = true;
                    this.gameOver = true;
                    document.getElementById('wordleMessage').textContent = '🎉 You Won!';
                } else if (this.guesses.length === 6) {
                    this.gameOver = true;
                    document.getElementById('wordleMessage').textContent = `😢 Game Over! The word was: ${this.word}`;
                }
                
                this.currentGuess = '';
                this.updateDisplay();
            }
        } else if (this.currentGuess.length < 5) {
            this.currentGuess += letter;
        }
        
        this.updateDisplay();
    }

    updateDisplay() {
        const grid = document.getElementById('wordleGrid');
        if (!grid) return;
        
        grid.innerHTML = '';
        
        for (let i = 0; i < 6; i++) {
            for (let j = 0; j < 5; j++) {
                const tile = document.createElement('div');
                tile.className = 'tile';
                
                if (i < this.guesses.length) {
                    const guess = this.guesses[i];
                    const letter = guess[j];
                    tile.textContent = letter;
                    
                    if (letter === this.word[j]) {
                        tile.classList.add('correct');
                    } else if (this.word.includes(letter)) {
                        tile.classList.add('present');
                    } else {
                        tile.classList.add('absent');
                    }
                } else if (i === this.guesses.length) {
                    tile.textContent = this.currentGuess[j] || '';
                }
                
                grid.appendChild(tile);
            }
        }
        
        document.getElementById('wordleStatus').textContent = `Guesses: ${this.guesses.length}/6`;
    }
}

// ===== SNAKE GAME =====
class SnakeGame {
    constructor() {
        this.width = 20;
        this.height = 20;
        this.snake = [{x: 10, y: 10}];
        this.food = {x: Math.floor(Math.random() * 20), y: Math.floor(Math.random() * 20)};
        this.direction = {x: 1, y: 0};
        this.nextDirection = {x: 1, y: 0};
        this.score = 0;
        this.gameRunning = true;
        this.gameOver = false;
    }

    render() {
        const container = document.createElement('div');
        container.className = 'snake-container';
        
        const title = document.createElement('h2');
        title.textContent = 'Snake';
        container.appendChild(title);
        
        const score = document.createElement('div');
        score.id = 'snakeScore';
        score.style.fontSize = '24px';
        score.style.marginBottom = '20px';
        score.textContent = `Score: ${this.score}`;
        container.appendChild(score);
        
        const board = document.createElement('div');
        board.className = 'snake-board';
        board.id = 'snakeBoard';
        
        for (let i = 0; i < this.width * this.height; i++) {
            const cell = document.createElement('div');
            cell.className = 'cell';
            cell.id = `cell-${i}`;
            board.appendChild(cell);
        }
        
        container.appendChild(board);
        
        document.addEventListener('keydown', (e) => this.handleKeyDown(e));
        
        return container;
    }

    start() {
        this.gameLoop = setInterval(() => this.update(), 100);
    }

    stop() {
        clearInterval(this.gameLoop);
    }

    handleKeyDown(e) {
        if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
            e.preventDefault();
        }
        
        if (e.key === 'ArrowUp' && this.direction.y === 0) this.nextDirection = {x: 0, y: -1};
        if (e.key === 'ArrowDown' && this.direction.y === 0) this.nextDirection = {x: 0, y: 1};
        if (e.key === 'ArrowLeft' && this.direction.x === 0) this.nextDirection = {x: -1, y: 0};
        if (e.key === 'ArrowRight' && this.direction.x === 0) this.nextDirection = {x: 1, y: 0};
    }

    update() {
        if (this.gameOver) return;
        
        this.direction = this.nextDirection;
        const head = this.snake[0];
        const newHead = {
            x: (head.x + this.direction.x + this.width) % this.width,
            y: (head.y + this.direction.y + this.height) % this.height
        };
        
        if (this.snake.some(segment => segment.x === newHead.x && segment.y === newHead.y)) {
            this.gameOver = true;
            alert(`Game Over! Final Score: ${this.score}`);
            return;
        }
        
        this.snake.unshift(newHead);
        
        if (newHead.x === this.food.x && newHead.y === this.food.y) {
            this.score += 10;
            this.food = {x: Math.floor(Math.random() * 20), y: Math.floor(Math.random() * 20)};
        } else {
            this.snake.pop();
        }
        
        this.draw();
    }

    draw() {
        for (let i = 0; i < this.width * this.height; i++) {
            document.getElementById(`cell-${i}`).className = 'cell';
        }
        
        this.snake.forEach(segment => {
            const index = segment.y * this.width + segment.x;
            document.getElementById(`cell-${index}`).classList.add('snake');
        });
        
        const foodIndex = this.food.y * this.width + this.food.x;
        document.getElementById(`cell-${foodIndex}`).classList.add('food');
        
        document.getElementById('snakeScore').textContent = `Score: ${this.score}`;
    }
}

// ===== 2048 GAME =====
class Game2048 {
    constructor() {
        this.grid = Array(4).fill(null).map(() => Array(4).fill(0));
        this.score = 0;
        this.gameOver = false;
        this.addNewTile();
        this.addNewTile();
    }

    render() {
        const container = document.createElement('div');
        container.style.textAlign = 'center';
        
        const title = document.createElement('h2');
        title.textContent = '2048';
        container.appendChild(title);
        
        const score = document.createElement('div');
        score.id = 'score2048';
        score.style.fontSize = '24px';
        score.style.marginBottom = '20px';
        score.textContent = `Score: ${this.score}`;
        container.appendChild(score);
        
        const gameBoard = document.createElement('div');
        gameBoard.className = 'game-2048';
        gameBoard.id = 'gameBoard2048';
        
        for (let i = 0; i < 16; i++) {
            const tile = document.createElement('div');
            tile.className = 'tile-2048';
            tile.id = `tile-${i}`;
            gameBoard.appendChild(tile);
        }
        
        container.appendChild(gameBoard);
        
        const controls = document.createElement('div');
        controls.style.marginTop = '20px';
        controls.textContent = 'Use arrow keys to move';
        container.appendChild(controls);
        
        document.addEventListener('keydown', (e) => this.handleKeyDown(e));
        this.draw();
        
        return container;
    }

    addNewTile() {
        const empty = [];
        for (let i = 0; i < 4; i++) {
            for (let j = 0; j < 4; j++) {
                if (this.grid[i][j] === 0) empty.push({x: i, y: j});
            }
        }
        
        if (empty.length > 0) {
            const {x, y} = empty[Math.floor(Math.random() * empty.length)];
            this.grid[x][y] = Math.random() < 0.9 ? 2 : 4;
        }
    }

    handleKeyDown(e) {
        if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
            e.preventDefault();
            
            if (e.key === 'ArrowUp') this.move('up');
            if (e.key === 'ArrowDown') this.move('down');
            if (e.key === 'ArrowLeft') this.move('left');
            if (e.key === 'ArrowRight') this.move('right');
        }
    }

    move(direction) {
        const oldGrid = JSON.stringify(this.grid);
        
        if (direction === 'left') this.slideLeft();
        if (direction === 'right') this.slideRight();
        if (direction === 'up') this.slideUp();
        if (direction === 'down') this.slideDown();
        
        if (oldGrid !== JSON.stringify(this.grid)) {
            this.addNewTile();
            this.draw();
        }
    }

    slideLeft() {
        for (let i = 0; i < 4; i++) {
            this.grid[i] = this.slide(this.grid[i]);
        }
    }

    slideRight() {
        for (let i = 0; i < 4; i++) {
            this.grid[i] = this.slide(this.grid[i].reverse()).reverse();
        }
    }

    slideUp() {
        for (let j = 0; j < 4; j++) {
            const column = [this.grid[0][j], this.grid[1][j], this.grid[2][j], this.grid[3][j]];
            const moved = this.slide(column);
            for (let i = 0; i < 4; i++) {
                this.grid[i][j] = moved[i];
            }
        }
    }

    slideDown() {
        for (let j = 0; j < 4; j++) {
            const column = [this.grid[0][j], this.grid[1][j], this.grid[2][j], this.grid[3][j]];
            const moved = this.slide(column.reverse()).reverse();
            for (let i = 0; i < 4; i++) {
                this.grid[i][j] = moved[i];
            }
        }
    }

    slide(row) {
        let arr = row.filter(val => val !== 0);
        
        for (let i = 0; i < arr.length - 1; i++) {
            if (arr[i] === arr[i + 1]) {
                arr[i] *= 2;
                this.score += arr[i];
                arr.splice(i + 1, 1);
            }
        }
        
        while (arr.length < 4) {
            arr.push(0);
        }
        
        return arr;
    }

    draw() {
        for (let i = 0; i < 4; i++) {
            for (let j = 0; j < 4; j++) {
                const index = i * 4 + j;
                const tile = document.getElementById(`tile-${index}`);
                const value = this.grid[i][j];
                tile.textContent = value || '';
                tile.setAttribute('data-value', value);
            }
        }
        
        document.getElementById('score2048').textContent = `Score: ${this.score}`;
    }
}
