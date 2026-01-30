class UI {
    constructor() {
        this.levelEl = document.getElementById('level');
        this.hpBar = document.getElementById('hp-bar');
        this.hpText = document.getElementById('hp-text');
        this.expBar = document.getElementById('exp-bar');
        this.goldEl = document.getElementById('gold');
        this.zoneEl = document.getElementById('zone');
        this.messageArea = document.getElementById('message-area');
        this.gameContainer = document.getElementById('game-container');
        this.startScreen = document.getElementById('start-screen');
        this.gameOverScreen = document.getElementById('game-over-screen');
        
        this.messageTimeout = null;
    }

    updateStats(player) {
        this.levelEl.textContent = player.level;
        
        const hpPercent = (player.hp / player.maxHp) * 100;
        this.hpBar.style.width = `${Math.max(0, hpPercent)}%`;
        this.hpText.textContent = `${Math.ceil(player.hp)}/${player.maxHp}`;
        
        const expPercent = (player.exp / player.expToNextLevel) * 100;
        this.expBar.style.width = `${Math.max(0, expPercent)}%`;
        
        this.goldEl.textContent = player.gold;
    }

    updateZone(name) {
        this.zoneEl.textContent = name;
    }

    showMessage(msg, duration = 2000) {
        this.messageArea.textContent = msg;
        if (this.messageTimeout) clearTimeout(this.messageTimeout);
        this.messageTimeout = setTimeout(() => {
            this.messageArea.textContent = '';
        }, duration);
    }

    showDamage(x, y, amount, isCritical = false, isPlayerDamage = false) {
        const el = document.createElement('div');
        el.className = 'damage-text';
        el.style.left = `${x}px`;
        el.style.top = `${y}px`;
        el.textContent = Math.round(amount);
        
        if (isPlayerDamage) {
            el.style.color = '#e74c3c'; // Red for player taking damage
        } else if (isCritical) {
            el.style.color = '#ffeb3b'; // Yellow for crit
            el.style.fontSize = '24px';
            el.textContent += '!';
        }
        
        this.gameContainer.appendChild(el);
        
        setTimeout(() => {
            el.remove();
        }, 1000);
    }

    showGameOver() {
        this.gameOverScreen.classList.remove('hidden');
    }

    hideScreens() {
        this.startScreen.classList.add('hidden');
        this.gameOverScreen.classList.add('hidden');
    }
}