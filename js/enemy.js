class Enemy {
    constructor(x, y, type) {
        this.x = x;
        this.y = y;
        this.type = type;
        
        // Define types
        const types = {
            'slime': { w: 30, h: 30, color: '#2ecc71', hp: 30, dmg: 5, speed: 2, exp: 10, gold: 5 },
            'goblin': { w: 35, h: 45, color: '#e67e22', hp: 50, dmg: 10, speed: 3, exp: 20, gold: 10 },
            'skeleton': { w: 30, h: 50, color: '#bdc3c7', hp: 40, dmg: 15, speed: 2.5, exp: 25, gold: 15 },
            'boss': { w: 100, h: 100, color: '#8e44ad', hp: 500, dmg: 25, speed: 1.5, exp: 500, gold: 200 }
        };

        const data = types[type] || types['slime'];
        this.width = data.w;
        this.height = data.h;
        this.color = data.color;
        this.maxHp = data.hp;
        this.hp = data.hp;
        this.damage = data.dmg;
        this.speed = data.speed;
        this.expValue = data.exp;
        this.goldValue = data.gold;
        this.isElite = false;

        // Elite chance (10%)
        if (Math.random() < 0.1 && type !== 'boss') {
            this.width *= 1.2;
            this.height *= 1.2;
            this.maxHp *= 2;
            this.hp = this.maxHp;
            this.damage *= 1.5;
            this.expValue *= 3;
            this.goldValue *= 3;
            this.isElite = true;
        }
        
        this.knockbackX = 0;
        this.knockbackY = 0;
        this.lastHitByAttackId = -1;
    }

    update(player) {
        // Apply knockback
        if (Math.abs(this.knockbackX) > 0.1 || Math.abs(this.knockbackY) > 0.1) {
            this.x += this.knockbackX;
            this.y += this.knockbackY;
            this.knockbackX *= 0.85;
            this.knockbackY *= 0.85;
        } else {
            // Chase player
            const dx = (player.x + player.width/2) - (this.x + this.width/2);
            const dy = (player.y + player.height/2) - (this.y + this.height/2);
            const dist = Math.sqrt(dx*dx + dy*dy);
            
            if (dist > 5) {
                this.x += (dx / dist) * this.speed;
                this.y += (dy / dist) * this.speed;
            }
        }
    }

    draw(ctx) {
        if (this.isElite) {
            ctx.shadowBlur = 10;
            ctx.shadowColor = 'gold';
        }

        ctx.fillStyle = this.color;
        ctx.fillRect(this.x, this.y, this.width, this.height);
        
        ctx.shadowBlur = 0; // Reset shadow

        // HP bar above enemy
        const hpPercent = Math.max(0, this.hp / this.maxHp);
        ctx.fillStyle = 'red';
        ctx.fillRect(this.x, this.y - 10, this.width, 5);
        ctx.fillStyle = 'green';
        ctx.fillRect(this.x, this.y - 10, this.width * hpPercent, 5);
        
        // Draw specific details based on type
        ctx.fillStyle = 'black';
        if (this.type === 'slime') {
            ctx.fillRect(this.x + 5, this.y + 10, 5, 5);
            ctx.fillRect(this.x + 20, this.y + 10, 5, 5);
        } else if (this.type === 'boss') {
            // Boss eyes
            ctx.fillStyle = 'yellow';
            ctx.fillRect(this.x + 20, this.y + 30, 20, 20);
            ctx.fillRect(this.x + 60, this.y + 30, 20, 20);
        } else {
            ctx.fillRect(this.x + 10, this.y + 10, 5, 5);
            ctx.fillRect(this.x + this.width - 15, this.y + 10, 5, 5);
        }
    }

    getHitbox() {
        return { left: this.x, right: this.x + this.width, top: this.y, bottom: this.y + this.height };
    }

    takeDamage(amount, knockbackDir) {
        this.hp -= amount;
        
        // Knockback
        const kbForce = 15;
        if (knockbackDir) {
            if (knockbackDir === 'right') this.knockbackX = kbForce;
            if (knockbackDir === 'left') this.knockbackX = -kbForce;
            if (knockbackDir === 'up') this.knockbackY = -kbForce;
            if (knockbackDir === 'down') this.knockbackY = kbForce;
        }
        
        return this.hp <= 0;
    }
}