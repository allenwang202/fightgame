class Player {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.width = 40;
        this.height = 40;
        this.speed = 5;
        this.color = '#3498db'; // Blue hero
        
        // Stats
        this.maxHp = 100;
        this.hp = 100;
        this.level = 1;
        this.exp = 0;
        this.expToNextLevel = 100;
        this.attackDamage = 20;
        this.gold = 0;
        
        // Combat
        this.isAttacking = false;
        this.attackCooldown = 0;
        this.attackDuration = 10; // frames
        this.direction = 'right'; // right, left, up, down
        this.invulnerableTime = 0;
        this.currentAttackId = 0;
    }

    update(keys, width, height) {
        // Movement
        let moving = false;
        if (keys['ArrowUp'] || keys['w']) {
            this.y -= this.speed;
            this.direction = 'up';
            moving = true;
        }
        if (keys['ArrowDown'] || keys['s']) {
            this.y += this.speed;
            this.direction = 'down';
            moving = true;
        }
        if (keys['ArrowLeft'] || keys['a']) {
            this.x -= this.speed;
            this.direction = 'left';
            moving = true;
        }
        if (keys['ArrowRight'] || keys['d']) {
            this.x += this.speed;
            this.direction = 'right';
            moving = true;
        }

        // Boundary checks
        this.x = Math.max(0, Math.min(width - this.width, this.x));
        this.y = Math.max(0, Math.min(height - this.height, this.y));

        // Attack
        if ((keys[' '] || keys['Enter']) && this.attackCooldown <= 0) {
            this.isAttacking = true;
            this.attackCooldown = 25; // Attack speed
            this.currentAttackId++;
        }

        if (this.attackCooldown > 0) this.attackCooldown--;
        if (this.attackCooldown < 15) this.isAttacking = false; 
        
        if (this.invulnerableTime > 0) this.invulnerableTime--;
    }

    draw(ctx) {
        // Draw Player
        ctx.fillStyle = this.color;
        if (this.invulnerableTime > 0 && Math.floor(Date.now() / 100) % 2 === 0) {
             ctx.fillStyle = 'rgba(52, 152, 219, 0.5)'; // Flash when hurt
        }
        
        // Simple hero body
        ctx.fillRect(this.x, this.y, this.width, this.height);
        
        // Helmet/Head detail
        ctx.fillStyle = '#f39c12'; // Gold helmet
        ctx.fillRect(this.x, this.y, this.width, 10);
        
        // Draw face (simple direction indicator)
        ctx.fillStyle = 'white';
        let eyeOffsetX = 0, eyeOffsetY = 0;
        if (this.direction === 'right') eyeOffsetX = 10;
        if (this.direction === 'left') eyeOffsetX = -10;
        if (this.direction === 'up') eyeOffsetY = -10;
        if (this.direction === 'down') eyeOffsetY = 10;
        
        ctx.fillRect(this.x + 10 + eyeOffsetX, this.y + 15 + eyeOffsetY, 5, 5);
        ctx.fillRect(this.x + 25 + eyeOffsetX, this.y + 15 + eyeOffsetY, 5, 5);

        // Draw Weapon/Attack
        if (this.isAttacking) {
            ctx.fillStyle = '#ecf0f1'; // Silver blade
            let ax = this.x + this.width/2;
            let ay = this.y + this.height/2;
            let aw = 0, ah = 0;

            // Attack arc visual
            if (this.direction === 'right') { ax += 20; ay -= 20; aw = 40; ah = 80; }
            if (this.direction === 'left') { ax -= 60; ay -= 20; aw = 40; ah = 80; }
            if (this.direction === 'up') { ax -= 20; ay -= 60; aw = 80; ah = 40; }
            if (this.direction === 'down') { ax -= 20; ay += 20; aw = 80; ah = 40; }

            ctx.fillRect(ax, ay, aw, ah);
        }
    }

    getAttackHitbox() {
        if (!this.isAttacking) return null;
        
        let ax = this.x + this.width/2;
        let ay = this.y + this.height/2;
        let aw = 0, ah = 0;

        if (this.direction === 'right') { ax += 20; ay -= 20; aw = 40; ah = 80; }
        if (this.direction === 'left') { ax -= 60; ay -= 20; aw = 40; ah = 80; }
        if (this.direction === 'up') { ax -= 20; ay -= 60; aw = 80; ah = 40; }
        if (this.direction === 'down') { ax -= 20; ay += 20; aw = 80; ah = 40; }
        
        return { left: ax, right: ax + aw, top: ay, bottom: ay + ah };
    }

    getHitbox() {
        return { left: this.x, right: this.x + this.width, top: this.y, bottom: this.y + this.height };
    }

    takeDamage(amount) {
        if (this.invulnerableTime > 0) return false;
        this.hp -= amount;
        this.invulnerableTime = 60; // 1s invulnerability
        return true;
    }

    gainExp(amount) {
        this.exp += amount;
        let leveledUp = false;
        if (this.exp >= this.expToNextLevel) {
            this.levelUp();
            leveledUp = true;
        }
        return leveledUp;
    }

    levelUp() {
        this.level++;
        this.exp -= this.expToNextLevel;
        this.expToNextLevel = Math.floor(this.expToNextLevel * 1.5);
        this.maxHp += 20;
        this.hp = this.maxHp;
        this.attackDamage += 5;
    }
}