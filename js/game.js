const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

canvas.width = 800;
canvas.height = 600;

const ui = new UI();
let player;
let enemies = [];
let keys = {};
let gameState = 'start'; // start, playing, gameover
let wave = 1;
let spawnTimer = 0;
let bossSpawned = false;
let currentZone = 'Forest';
let bgColor = '#27ae60'; // Forest Green

const zones = [
    { name: '迷雾森林', bg: '#27ae60', startWave: 1 },
    { name: '幽暗洞穴', bg: '#34495e', startWave: 6 },
    { name: '燃烧平原', bg: '#c0392b', startWave: 11 }
];

// Input handling
window.addEventListener('keydown', (e) => {
    keys[e.key] = true;
    if (gameState === 'start' && e.key === 'Enter') startGame();
});

window.addEventListener('keyup', (e) => {
    keys[e.key] = false;
});

// Mouse support
canvas.addEventListener('mousedown', () => {
    keys[' '] = true;
    if (gameState === 'start') startGame();
});
canvas.addEventListener('mouseup', () => {
    keys[' '] = false;
});

document.getElementById('start-btn').addEventListener('click', startGame);
document.getElementById('restart-btn').addEventListener('click', startGame);

function startGame() {
    player = new Player(canvas.width / 2, canvas.height / 2);
    enemies = [];
    wave = 1;
    spawnTimer = 0;
    bossSpawned = false;
    gameState = 'playing';
    ui.hideScreens();
    ui.updateStats(player);
    
    // Spawn initial enemies
    spawnWave();
    
    // Ensure only one loop is running
    // cancelAnimationFrame is not stored, but simple check in loop handles it? 
    // Better to just let loop run and check state.
    // But if we click start multiple times we might speed it up if we called requestAnimationFrame here again.
    // So we will rely on the fact that this is called from buttons/state that prevent re-entry or just handle it.
    // However, to be safe:
}

// Start the loop once
requestAnimationFrame(gameLoop);

function spawnWave() {
    // Update Zone
    if (wave >= 11) { currentZone = zones[2].name; bgColor = zones[2].bg; }
    else if (wave >= 6) { currentZone = zones[1].name; bgColor = zones[1].bg; }
    else { currentZone = zones[0].name; bgColor = zones[0].bg; }
    
    ui.updateZone(currentZone);
    ui.showMessage(`${currentZone} - Wave ${wave} 开始!`);
    
    let count = 3 + Math.floor(wave * 1.5);
    for (let i = 0; i < count; i++) {
        spawnEnemy();
    }
}

function spawnEnemy() {
    // Spawn at edge
    let x, y;
    if (Math.random() < 0.5) {
        x = Math.random() < 0.5 ? -50 : canvas.width + 50;
        y = Math.random() * canvas.height;
    } else {
        x = Math.random() * canvas.width;
        y = Math.random() < 0.5 ? -50 : canvas.height + 50;
    }
    
    // Determine type
    let type = 'slime';
    if (wave > 2 && Math.random() < 0.3) type = 'goblin';
    if (wave > 4 && Math.random() < 0.3) type = 'skeleton';
    
    enemies.push(new Enemy(x, y, type));
}

function spawnBoss() {
    ui.showMessage("BOSS 出现!", 4000);
    enemies.push(new Enemy(canvas.width/2, -100, 'boss'));
    bossSpawned = true;
}

function gameLoop() {
    if (gameState === 'playing') {
        update();
        draw();
    } else {
        // Just draw background or overlay is handling it
        if (gameState === 'start') {
            ctx.fillStyle = '#2c3e50';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
    }
    requestAnimationFrame(gameLoop);
}

function update() {
    // Update Player
    player.update(keys, canvas.width, canvas.height);

    // Player Attack Logic
    const attackHitbox = player.getAttackHitbox();
    
    // Update Enemies
    for (let i = enemies.length - 1; i >= 0; i--) {
        const enemy = enemies[i];
        enemy.update(player);

        // Check collision with player
        if (Utils.rectIntersect(player.getHitbox(), enemy.getHitbox())) {
            if (player.takeDamage(enemy.damage)) {
                 ui.showDamage(player.x, player.y, enemy.damage, false, true);
                 ui.updateStats(player);
                 if (player.hp <= 0) {
                     gameState = 'gameover';
                     ui.showGameOver();
                 }
            }
        }

        // Check player attack
        if (attackHitbox && Utils.rectIntersect(attackHitbox, enemy.getHitbox())) {
            if (enemy.lastHitByAttackId !== player.currentAttackId) {
                 const isCrit = Math.random() < 0.1;
                 const dmg = isCrit ? player.attackDamage * 2 : player.attackDamage;
                 
                 const dead = enemy.takeDamage(dmg, player.direction);
                 enemy.lastHitByAttackId = player.currentAttackId; // Mark as hit by this swing
                 
                 ui.showDamage(enemy.x, enemy.y, dmg, isCrit);
                 
                 if (dead) {
                     player.gold += enemy.goldValue;
                     const leveledUp = player.gainExp(enemy.expValue);
                     if (leveledUp) ui.showMessage("Level Up!");
                     ui.updateStats(player);
                     enemies.splice(i, 1);
                 }
            }
        }
    }

    // Spawning Logic
    spawnTimer++;
    if (enemies.length === 0 && !bossSpawned) {
        if (wave % 5 === 0) {
            spawnBoss();
        } else {
            wave++;
            spawnWave();
        }
    } else if (bossSpawned && enemies.length === 0) {
         // Boss defeated
         ui.showMessage("BOSS 已被击败! 胜利!", 5000);
         bossSpawned = false;
         wave++;
         setTimeout(spawnWave, 3000);
    } 
    // Random spawns during wave to keep pressure?
    // User wanted "explore... defeat various monsters".
    // Let's keep spawning slow if count is low
    else if (!bossSpawned && enemies.length < 3 && spawnTimer > 300) {
        spawnEnemy();
        spawnTimer = 0;
    }
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Draw Map Background
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Draw some decorative elements
    ctx.fillStyle = 'rgba(0,0,0,0.1)';
    for(let i=0; i<10; i++) {
        ctx.fillRect( (i*137)%800, (i*233)%600, 40, 40 );
    }

    // Draw Player
    player.draw(ctx);
    
    // Draw Enemies
    enemies.forEach(enemy => enemy.draw(ctx));
}