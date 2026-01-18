class GomokuGame {
    constructor() {
        this.canvas = document.getElementById('board');
        this.ctx = this.canvas.getContext('2d');
        this.gridSize = 15;
        this.cellSize = this.canvas.width / (this.gridSize + 1);
        this.board = [];
        this.history = [];
        this.currentPlayer = 1; // 1: 黑棋(玩家), 2: 白棋(AI)
        this.gameOver = false;
        this.difficulty = 'medium';
        this.lastMove = null;
        this.winningLine = null;

        this.init();
        this.bindEvents();
    }

    init() {
        this.board = Array(this.gridSize).fill(null).map(() => Array(this.gridSize).fill(0));
        this.history = [];
        this.currentPlayer = 1;
        this.gameOver = false;
        this.lastMove = null;
        this.winningLine = null;
        this.drawBoard();
        this.updateStatus();
    }

    drawBoard() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        // 绘制棋盘背景
        this.ctx.fillStyle = '#d4a574';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // 绘制网格线
        this.ctx.strokeStyle = '#8b6914';
        this.ctx.lineWidth = 1;

        for (let i = 0; i < this.gridSize; i++) {
            // 垂直线
            this.ctx.beginPath();
            this.ctx.moveTo(this.cellSize + i * this.cellSize, this.cellSize);
            this.ctx.lineTo(this.cellSize + i * this.cellSize, this.canvas.height - this.cellSize);
            this.ctx.stroke();

            // 水平线
            this.ctx.beginPath();
            this.ctx.moveTo(this.cellSize, this.cellSize + i * this.cellSize);
            this.ctx.lineTo(this.canvas.width - this.cellSize, this.cellSize + i * this.cellSize);
            this.ctx.stroke();
        }

        // 绘制天元和星位
        const starPoints = [
            [3, 3], [3, 7], [3, 11],
            [7, 3], [7, 7], [7, 11],
            [11, 3], [11, 7], [11, 11]
        ];

        this.ctx.fillStyle = '#8b6914';
        starPoints.forEach(([x, y]) => {
            this.ctx.beginPath();
            this.ctx.arc(
                this.cellSize + x * this.cellSize,
                this.cellSize + y * this.cellSize,
                4, 0, Math.PI * 2
            );
            this.ctx.fill();
        });

        // 绘制所有棋子
        for (let i = 0; i < this.gridSize; i++) {
            for (let j = 0; j < this.gridSize; j++) {
                if (this.board[i][j] !== 0) {
                    this.drawPiece(i, j, this.board[i][j]);
                }
            }
        }

        // 标记最后一步
        if (this.lastMove) {
            const [x, y] = this.lastMove;
            this.ctx.fillStyle = '#ff0000';
            this.ctx.beginPath();
            this.ctx.arc(
                this.cellSize + x * this.cellSize,
                this.cellSize + y * this.cellSize,
                3, 0, Math.PI * 2
            );
            this.ctx.fill();
        }

        // 绘制胜利线
        if (this.winningLine) {
            this.ctx.strokeStyle = '#ff0000';
            this.ctx.lineWidth = 3;
            this.ctx.beginPath();
            const [startX, startY] = this.winningLine[0];
            const [endX, endY] = this.winningLine[4];
            this.ctx.moveTo(
                this.cellSize + startX * this.cellSize,
                this.cellSize + startY * this.cellSize
            );
            this.ctx.lineTo(
                this.cellSize + endX * this.cellSize,
                this.cellSize + endY * this.cellSize
            );
            this.ctx.stroke();
        }
    }

    drawPiece(x, y, player) {
        const centerX = this.cellSize + x * this.cellSize;
        const centerY = this.cellSize + y * this.cellSize;
        const radius = this.cellSize * 0.4;

        // 绘制棋子阴影
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        this.ctx.beginPath();
        this.ctx.ellipse(centerX + 2, centerY + 2, radius, radius * 0.9, 0, 0, Math.PI * 2);
        this.ctx.fill();

        // 绘制棋子
        const gradient = this.ctx.createRadialGradient(
            centerX - radius * 0.3, centerY - radius * 0.3, 0,
            centerX, centerY, radius
        );

        if (player === 1) {
            gradient.addColorStop(0, '#666');
            gradient.addColorStop(1, '#000');
        } else {
            gradient.addColorStop(0, '#fff');
            gradient.addColorStop(1, '#ddd');
        }

        this.ctx.fillStyle = gradient;
        this.ctx.beginPath();
        this.ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
        this.ctx.fill();

        // 给白棋加边框
        if (player === 2) {
            this.ctx.strokeStyle = '#999';
            this.ctx.lineWidth = 1;
            this.ctx.stroke();
        }
    }

    handleClick(event) {
        if (this.gameOver || this.currentPlayer !== 1) return;

        const rect = this.canvas.getBoundingClientRect();
        const scaleX = this.canvas.width / rect.width;
        const scaleY = this.canvas.height / rect.height;

        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;

        const gridX = Math.round((x * scaleX - this.cellSize) / this.cellSize);
        const gridY = Math.round((y * scaleY - this.cellSize) / this.cellSize);

        if (gridX >= 0 && gridX < this.gridSize && gridY >= 0 && gridY < this.gridSize) {
            if (this.board[gridX][gridY] === 0) {
                this.makeMove(gridX, gridY, 1);

                if (!this.gameOver) {
                    setTimeout(() => this.aiMove(), 500);
                }
            }
        }
    }

    makeMove(x, y, player) {
        this.board[x][y] = player;
        this.history.push({ x, y, player });
        this.lastMove = [x, y];

        const winner = this.checkWin(x, y, player);
        if (winner) {
            this.gameOver = true;
            this.winningLine = winner;
            this.drawBoard();
            this.showGameOver(player);
        } else if (this.history.length === this.gridSize * this.gridSize) {
            this.gameOver = true;
            this.drawBoard();
            this.showGameOver(0);
        } else {
            this.currentPlayer = player === 1 ? 2 : 1;
            this.drawBoard();
            this.updateStatus();
        }
    }

    checkWin(x, y, player) {
        const directions = [
            [[1, 0], [-1, 0]],   // 水平
            [[0, 1], [0, -1]],   // 垂直
            [[1, 1], [-1, -1]],  // 对角线
            [[1, -1], [-1, 1]]   // 反对角线
        ];

        for (const [dir1, dir2] of directions) {
            const line = [[x, y]];

            for (const [dx, dy] of [dir1, dir2]) {
                let nx = x + dx;
                let ny = y + dy;
                while (
                    nx >= 0 && nx < this.gridSize &&
                    ny >= 0 && ny < this.gridSize &&
                    this.board[nx][ny] === player
                ) {
                    line.push([nx, ny]);
                    nx += dx;
                    ny += dy;
                }
            }

            if (line.length >= 5) {
                return line.slice(0, 5);
            }
        }

        return null;
    }

    aiMove() {
        if (this.gameOver) return;

        const move = this.findBestMove();
        if (move) {
            this.makeMove(move.x, move.y, 2);
        }
    }

    findBestMove() {
        let bestScore = -Infinity;
        let bestMove = null;

        const candidates = this.getCandidateMoves();

        for (const { x, y } of candidates) {
            const score = this.evaluatePosition(x, y);
            if (score > bestScore) {
                bestScore = score;
                bestMove = { x, y };
            }
        }

        return bestMove;
    }

    getCandidateMoves() {
        const candidates = [];
        const visited = new Set();

        for (let i = 0; i < this.gridSize; i++) {
            for (let j = 0; j < this.gridSize; j++) {
                if (this.board[i][j] !== 0) {
                    for (let dx = -2; dx <= 2; dx++) {
                        for (let dy = -2; dy <= 2; dy++) {
                            const nx = i + dx;
                            const ny = j + dy;
                            const key = `${nx},${ny}`;

                            if (
                                nx >= 0 && nx < this.gridSize &&
                                ny >= 0 && ny < this.gridSize &&
                                this.board[nx][ny] === 0 &&
                                !visited.has(key)
                            ) {
                                visited.add(key);
                                candidates.push({ x: nx, y: ny });
                            }
                        }
                    }
                }
            }
        }

        if (candidates.length === 0) {
            const center = Math.floor(this.gridSize / 2);
            return [{ x: center, y: center }];
        }

        return candidates;
    }

    evaluatePosition(x, y) {
        let score = 0;
        const patterns = {
            easy: {
                five: 100000,
                liveFour: 10000,
                deadFour: 1000,
                liveThree: 100,
                deadThree: 10,
                liveTwo: 10,
                deadTwo: 1
            },
            medium: {
                five: 1000000,
                liveFour: 100000,
                deadFour: 10000,
                liveThree: 1000,
                deadThree: 100,
                liveTwo: 100,
                deadTwo: 10
            },
            hard: {
                five: 10000000,
                liveFour: 1000000,
                deadFour: 100000,
                liveThree: 10000,
                deadThree: 1000,
                liveTwo: 100,
                deadTwo: 10
            }
        };

        const weights = patterns[this.difficulty];

        this.board[x][y] = 2;
        score += this.evaluatePoint(x, y, 2) * 1.1;
        this.board[x][y] = 1;
        score += this.evaluatePoint(x, y, 1);
        this.board[x][y] = 0;

        return score;
    }

    evaluatePoint(x, y, player) {
        let totalScore = 0;
        const directions = [[1, 0], [0, 1], [1, 1], [1, -1]];

        for (const [dx, dy] of directions) {
            const line = this.getLine(x, y, dx, dy, player);
            totalScore += this.scoreLine(line);
        }

        return totalScore;
    }

    getLine(x, y, dx, dy, player) {
        let count = 1;
        let openEnds = 0;

        // 正向
        let nx = x + dx;
        let ny = y + dy;
        let blocked1 = false;
        while (
            nx >= 0 && nx < this.gridSize &&
            ny >= 0 && ny < this.gridSize &&
            this.board[nx][ny] === player
        ) {
            count++;
            nx += dx;
            ny += dy;
        }
        if (nx >= 0 && nx < this.gridSize && ny >= 0 && ny < this.gridSize && this.board[nx][ny] === 0) {
            openEnds++;
        } else {
            blocked1 = true;
        }

        // 反向
        nx = x - dx;
        ny = y - dy;
        let blocked2 = false;
        while (
            nx >= 0 && nx < this.gridSize &&
            ny >= 0 && ny < this.gridSize &&
            this.board[nx][ny] === player
        ) {
            count++;
            nx -= dx;
            ny -= dy;
        }
        if (nx >= 0 && nx < this.gridSize && ny >= 0 && ny < this.gridSize && this.board[nx][ny] === 0) {
            openEnds++;
        } else {
            blocked2 = true;
        }

        return { count, openEnds, blocked: blocked1 && blocked2 };
    }

    scoreLine(line) {
        const { count, openEnds, blocked } = line;

        if (count >= 5) return 10000000;
        if (blocked) return count * 10;

        if (count === 4) {
            if (openEnds === 2) return 1000000;
            if (openEnds === 1) return 10000;
        }
        if (count === 3) {
            if (openEnds === 2) return 1000;
            if (openEnds === 1) return 100;
        }
        if (count === 2) {
            if (openEnds === 2) return 100;
            if (openEnds === 1) return 10;
        }

        return count;
    }

    updateStatus() {
        const status = document.getElementById('status');
        const blackPlayer = document.querySelector('.black-player');
        const whitePlayer = document.querySelector('.white-player');

        if (this.currentPlayer === 1) {
            status.textContent = '玩家回合';
            blackPlayer.classList.add('active');
            whitePlayer.classList.remove('active');
        } else {
            status.textContent = 'AI 思考中...';
            blackPlayer.classList.remove('active');
            whitePlayer.classList.add('active');
        }
    }

    showGameOver(winner) {
        const modal = document.getElementById('gameOverModal');
        const winnerText = document.getElementById('winnerText');

        if (winner === 1) {
            winnerText.textContent = '🎉 恭喜你赢了！';
        } else if (winner === 2) {
            winnerText.textContent = '😢 AI 获胜了！';
        } else {
            winnerText.textContent = '🤝 平局！';
        }

        modal.classList.add('show');
    }

    undo() {
        if (this.history.length < 2 || this.gameOver) return;

        // 撤销两步（玩家一步，AI一步）
        for (let i = 0; i < 2; i++) {
            const lastMove = this.history.pop();
            if (lastMove) {
                this.board[lastMove.x][lastMove.y] = 0;
            }
        }

        this.lastMove = this.history.length > 0
            ? [this.history[this.history.length - 1].x, this.history[this.history.length - 1].y]
            : null;
        this.currentPlayer = 1;
        this.drawBoard();
        this.updateStatus();
    }

    bindEvents() {
        this.canvas.addEventListener('click', (e) => this.handleClick(e));

        document.getElementById('restartBtn').addEventListener('click', () => {
            this.init();
        });

        document.getElementById('undoBtn').addEventListener('click', () => {
            this.undo();
        });

        document.getElementById('playAgainBtn').addEventListener('click', () => {
            document.getElementById('gameOverModal').classList.remove('show');
            this.init();
        });

        document.getElementById('difficulty').addEventListener('change', (e) => {
            this.difficulty = e.target.value;
        });
    }
}

// 启动游戏
window.addEventListener('DOMContentLoaded', () => {
    new GomokuGame();
});
