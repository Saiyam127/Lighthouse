// CONFIG
const CORRECT = "darshu"; 
const cats = {
    laughing: "assets/laughing-cat.jpg", // Default
    plead: "assets/please-cat.jpg",
    sad: "assets/sad-cat.jpg",
    huh: "assets/huh-cat.jpg",
    gun: "assets/gun-cat.jpg"
};

// DOM ELEMENTS
const unlockBtn = document.getElementById('unlockBtn');
const passInput = document.getElementById('passInput');
const card = document.getElementById('card');
const img = document.getElementById('cat-reaction');
const hint = document.getElementById('hint');
const modal = document.getElementById('successModal');
const enterBtn = document.getElementById('enterWorldBtn');

let attempts = 0;

// EVENTS
unlockBtn.addEventListener('click', checkPass);
passInput.addEventListener('keypress', (e) => { if(e.key==='Enter') checkPass() });
enterBtn.addEventListener('click', () => { window.location.href = "wishes.html"; });

// --- RIPPLE EFFECT (Works on Click & Touch) ---
const createRipple = (x, y) => {
    const r = document.createElement('div');
    r.className = 'ripple';
    r.style.left = x + 'px';
    r.style.top = y + 'px';
    document.body.appendChild(r);
    setTimeout(() => r.remove(), 600);
};

document.addEventListener('click', (e) => createRipple(e.clientX, e.clientY));
document.addEventListener('touchstart', (e) => {
    const touch = e.touches[0];
    createRipple(touch.clientX, touch.clientY);
});

// --- MAIN LOGIC ---
function checkPass() {
    const val = passInput.value.trim();

    if(!val) {
        shake(card);
        setReaction(cats.plead, "Baby enter the password naaa 🥺");
        return;
    }

    if(val.toLowerCase() === CORRECT) {
        modal.style.display = "flex";
    } else {
        shake(card);
        attempts++;
        if(attempts === 1) setReaction(cats.sad, "Wrong password! 😿");
        else if(attempts === 2) setReaction(cats.huh, "Huh... are you fr? 😾");
        else setReaction(cats.gun, "LAST CHANCE OR I SHOOT 🔫");
        
        passInput.value = ""; 
    }
}

function setReaction(src, text) {
    img.src = src;
    hint.innerText = text;
    hint.style.opacity = "1";
}

function shake(el) {
    el.classList.add('shake');
    setTimeout(() => el.classList.remove('shake'), 500);
}

// --- PARTICLE PHYSICS ENGINE ---
const cvs = document.getElementById('heartCanvas');
const ctx = cvs.getContext('2d');
const resize = () => { cvs.width = window.innerWidth; cvs.height = window.innerHeight; };
resize(); window.addEventListener('resize', resize);

// Mouse/Touch Tracker
let mouse = { x: null, y: null, radius: 150 };
window.addEventListener('mousemove', e => { mouse.x = e.x; mouse.y = e.y; });
window.addEventListener('touchmove', e => { mouse.x = e.touches[0].clientX; mouse.y = e.touches[0].clientY; });

let hearts = [];
const emojis = ["❤️", "💖", "🌸", "✨"];

class Heart {
    constructor() { 
        this.x=Math.random()*cvs.width; 
        this.y=cvs.height+Math.random()*100; 
        this.v=Math.random()+0.5; 
        this.txt=emojis[Math.floor(Math.random()*emojis.length)]; 
        this.vx = 0; this.vy = 0; // Velocity for physics
    }
    
    draw() { ctx.font="20px serif"; ctx.fillText(this.txt,this.x,this.y); }
    
    update() { 
        // 1. PHYSICS INTERACTION
        if (mouse.x != null) {
            let dx = mouse.x - this.x;
            let dy = mouse.y - this.y;
            let distance = Math.sqrt(dx*dx + dy*dy);
            if (distance < mouse.radius) {
                const forceDirectionX = dx / distance;
                const forceDirectionY = dy / distance;
                const force = (mouse.radius - distance) / mouse.radius;
                const strength = 15; // Push Strength
                this.vx -= forceDirectionX * strength * force;
                this.vy -= forceDirectionY * strength * force;
            }
        }

        // 2. MOVE
        this.x += this.vx;
        this.y += this.vy;
        
        // 3. FRICTION (Slow down)
        this.vx *= 0.95;
        this.vy *= 0.95;

        // 4. NATURAL FLOAT
        if(Math.abs(this.vy) < 1) this.y -= this.v; 
        
        // 5. RESET IF OFF SCREEN
        if(this.y < -20) { this.y=cvs.height+20; this.x=Math.random()*cvs.width; } 
        if(this.x < 0 || this.x > cvs.width) this.vx *= -1; // Bounce off walls
    }
}

for(let i=0; i<35; i++) hearts.push(new Heart());

function loop() {
    ctx.clearRect(0,0,cvs.width,cvs.height);
    hearts.forEach(h=>{h.draw();h.update()});
    requestAnimationFrame(loop);
}
loop();
