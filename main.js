/**
 * 欣欣的圣诞树 - 主脚本
 * 全局观感优化版
 */

// ============ 画布初始化 ============
const rainCanvas = document.getElementById('rain');
const sceneCanvas = document.getElementById('scene');
const rainCtx = rainCanvas.getContext('2d');
const sceneCtx = sceneCanvas.getContext('2d');

let dpr = Math.min(window.devicePixelRatio || 1, 1.5);
let W = 0, H = 0;
let t = 0;

function fitCanvas(canvas, ctx) {
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    canvas.style.width = w + 'px';
    canvas.style.height = h + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    W = w; H = h;
}

// ============ 工具函数 ============
const rnd = (a, b) => a + Math.random() * (b - a);
const lerp = (a, b, t) => a + (b - a) * t;

// ============ 背景星空 ============
const stars = [];

function initStars() {
    stars.length = 0;
    const count = Math.floor(W * H / 8000);
    for (let i = 0; i < count; i++) {
        stars.push({
            x: Math.random() * W,
            y: Math.random() * H * 0.7,
            size: rnd(0.5, 1.8),
            twinkle: Math.random() * Math.PI * 2,
            speed: rnd(1.5, 3)
        });
    }
}

function drawStars() {
    stars.forEach(star => {
        const alpha = 0.3 + Math.sin(t * star.speed + star.twinkle) * 0.25;
        sceneCtx.beginPath();
        sceneCtx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
        sceneCtx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
        sceneCtx.fill();
    });
}

// ============ 雪花系统 ============
const snowflakes = [];

function initSnowflakes() {
    snowflakes.length = 0;
    const count = Math.floor(W / 15);
    for (let i = 0; i < count; i++) {
        snowflakes.push(createSnowflake());
    }
}

function createSnowflake() {
    return {
        x: Math.random() * W,
        y: Math.random() * H - H,
        size: rnd(1.5, 4),
        speedY: rnd(25, 50),
        speedX: rnd(-8, 8),
        wobble: Math.random() * Math.PI * 2,
        wobbleSpeed: rnd(1, 2.5),
        opacity: rnd(0.4, 0.8)
    };
}

function updateSnowflakes(dt) {
    snowflakes.forEach(sf => {
        sf.y += sf.speedY * dt;
        sf.x += sf.speedX * dt + Math.sin(t * sf.wobbleSpeed + sf.wobble) * 0.3;
        
        if (sf.y > H + 10) {
            sf.y = -10;
            sf.x = Math.random() * W;
        }
        if (sf.x < -10) sf.x = W + 10;
        if (sf.x > W + 10) sf.x = -10;
    });
}

function drawSnowflakes() {
    snowflakes.forEach(sf => {
        sceneCtx.beginPath();
        sceneCtx.arc(sf.x, sf.y, sf.size, 0, Math.PI * 2);
        sceneCtx.fillStyle = `rgba(255, 255, 255, ${sf.opacity})`;
        sceneCtx.shadowBlur = sf.size * 2;
        sceneCtx.shadowColor = 'rgba(255, 255, 255, 0.5)';
        sceneCtx.fill();
        sceneCtx.shadowBlur = 0;
    });
}

// ============ 代码雨 ============
const rain = {
    cols: [],
    fontSize: 16,
    chars: '01{}<>/*+-=;|#@&$%«»≠±→←··∎♥★☆🎄❄',
    fade: 0.048
};

function initRain() {
    rain.fontSize = Math.round(Math.max(9, Math.min(13, W / 80)));
    const count = Math.max(6, Math.floor(W / (rain.fontSize * 1.8)));
    rain.cols = Array(count).fill(0).map((_, i) => ({
        x: Math.round((i + 0.5) * (W / count)),
        y: Math.round(Math.random() * H),
        speed: Math.round(rain.fontSize * (0.28 + Math.random() * 0.22)),
        hue: Math.random() * 60 + 120
    }));
}

function drawRain(dt) {
    rainCtx.fillStyle = `rgba(0,0,0,${rain.fade})`;
    rainCtx.fillRect(0, 0, W, H);
    rainCtx.textAlign = 'center';
    rainCtx.font = `bold ${rain.fontSize}px "SF Mono", "Consolas", monospace`;
    
    rain.cols.forEach(col => {
        const ch = rain.chars[Math.floor(Math.random() * rain.chars.length)];
        const l = 32 + Math.random() * 18;
        rainCtx.fillStyle = `hsl(${col.hue}, 65%, ${l}%)`;
        rainCtx.shadowBlur = 1.5;
        rainCtx.shadowColor = `hsl(${col.hue}, 100%, ${l * 0.4}%)`;
        rainCtx.fillText(ch, col.x, col.y);
        rainCtx.shadowBlur = 0;
        col.y += col.speed * dt;
        if (col.y > H + rain.fontSize * 4) {
            col.y = -rain.fontSize * (2 + Math.random() * 4);
            col.speed = Math.round(rain.fontSize * (0.28 + Math.random() * 0.22));
            col.hue = Math.random() * 60 + 120;
        }
    });
}

// ============ 共享树配置 ============
const treeConfig = {
    tx: 0, ty: 0, th: 0, tw: 0,
    innerWidthRatio: 0.48,
    spiralGap: 28
};

// ============ 自然立体树 ============
const innerTree = { branches: [], ready: false };

function buildInnerTree() {
    innerTree.branches = [];
    const { tx, ty, th, tw, innerWidthRatio } = treeConfig;
    const innerWidth = tw * innerWidthRatio;
    const layerCount = 9;  // 增加层数
    
    for (let i = 0; i < layerCount; i++) {
        const prog = i / layerCount;
        const y = ty - prog * th * 0.88;
        const layerWidth = innerWidth * (1 - prog * 0.88);
        const branchCount = Math.max(3, Math.floor(6 - prog * 2.5));
        
        for (let b = 0; b < branchCount; b++) {
            const angle = (b / branchCount) * Math.PI * 2 + prog * 0.5;
            innerTree.branches.push({
                x: tx, y: y,
                angle: angle,
                spread: layerWidth * (0.52 + Math.random() * 0.32),
                length: th / layerCount * (0.95 + Math.random() * 0.22),
                layer: i, prog: prog,
                phase: Math.random() * Math.PI * 2,
                hueOffset: (i * 48 + b * 28) % 360
            });
        }
    }
}

function drawInnerTree(ctx, alpha) {
    if (alpha < 0.06) return;
    const { tx, ty } = treeConfig;
    
    ctx.save();
    
    // 树干 - 放大
    const trunkBaseY = ty + 10;
    const trunkTopY = trunkBaseY - 58;
    
    const trunkGrad = ctx.createLinearGradient(tx - 16, trunkBaseY, tx + 16, trunkBaseY);
    trunkGrad.addColorStop(0, `rgba(38, 20, 8, ${alpha * 0.9})`);
    trunkGrad.addColorStop(0.3, `rgba(72, 40, 20, ${alpha * 0.9})`);
    trunkGrad.addColorStop(0.5, `rgba(88, 50, 28, ${alpha * 0.9})`);
    trunkGrad.addColorStop(0.7, `rgba(72, 40, 20, ${alpha * 0.9})`);
    trunkGrad.addColorStop(1, `rgba(38, 20, 8, ${alpha * 0.9})`);
    
    ctx.fillStyle = trunkGrad;
    ctx.beginPath();
    ctx.moveTo(tx - 15, trunkBaseY);
    ctx.quadraticCurveTo(tx - 17, trunkBaseY - 24, tx - 10, trunkTopY);
    ctx.lineTo(tx + 10, trunkTopY);
    ctx.quadraticCurveTo(tx + 17, trunkBaseY - 24, tx + 15, trunkBaseY);
    ctx.closePath();
    ctx.fill();
    
    // 树枝
    [...innerTree.branches].sort((a, b) => a.layer - b.layer).forEach(branch => {
        const layerAlpha = alpha * (0.45 + branch.prog * 0.55);
        const wave = Math.sin(t * 1.0 + branch.phase) * 1.5;
        const breathe = 1 + Math.sin(t * 0.7 + branch.phase) * 0.03;
        
        const hue = (branch.hueOffset + t * 14) % 360;
        const depth = (Math.sin(branch.angle) + 1) / 2;
        const depthDarken = 0.65 + depth * 0.35;
        
        const bx = branch.x;
        const by = branch.y + wave;
        const spread = branch.spread * breathe;
        const len = branch.length;
        
        // 左侧面
        ctx.beginPath();
        ctx.moveTo(bx, by - len * 0.2);
        ctx.quadraticCurveTo(bx - spread * 0.45, by + len * 0.26, bx - spread, by + len * 0.55);
        ctx.lineTo(bx - spread * 0.16, by + len * 0.7);
        ctx.lineTo(bx, by + len * 0.1);
        ctx.closePath();
        ctx.fillStyle = `hsla(${hue}, 60%, ${(40 + branch.prog * 11) * depthDarken * 0.8}%, ${layerAlpha * 0.7})`;
        ctx.fill();
        
        // 右侧面
        ctx.beginPath();
        ctx.moveTo(bx, by - len * 0.2);
        ctx.quadraticCurveTo(bx + spread * 0.45, by + len * 0.26, bx + spread, by + len * 0.55);
        ctx.lineTo(bx + spread * 0.16, by + len * 0.7);
        ctx.lineTo(bx, by + len * 0.1);
        ctx.closePath();
        ctx.fillStyle = `hsla(${(hue + 35) % 360}, 58%, ${(38 + branch.prog * 10) * depthDarken * 0.75}%, ${layerAlpha * 0.65})`;
        ctx.fill();
        
        // 中央高光
        ctx.beginPath();
        ctx.moveTo(bx, by - len * 0.25);
        ctx.lineTo(bx - spread * 0.09, by + len * 0.32);
        ctx.lineTo(bx, by + len * 0.06);
        ctx.lineTo(bx + spread * 0.09, by + len * 0.32);
        ctx.closePath();
        ctx.fillStyle = `hsla(${(hue + 18) % 360}, 66%, ${(48 + branch.prog * 13) * depthDarken}%, ${layerAlpha * 0.8})`;
        ctx.fill();
        
        // 发光点
        if (branch.layer > 1 && Math.random() > 0.78) {
            ctx.shadowBlur = 4;
            ctx.shadowColor = `hsla(${hue}, 80%, 55%, ${layerAlpha * 0.35})`;
            ctx.beginPath();
            ctx.arc(bx + rnd(-spread * 0.25, spread * 0.25), by + rnd(0, len * 0.32), 1, 0, Math.PI * 2);
            ctx.fillStyle = `hsla(${hue}, 100%, 70%, ${layerAlpha * 0.42})`;
            ctx.fill();
            ctx.shadowBlur = 0;
        }
    });
    
    ctx.restore();
}

// ============ 螺旋粒子树 ============
const tree = {
    rows: [], particles: [],
    growIndex: 0, grown: false,
    top: { x: 0, y: 0 }, base: { x: 0, y: 0 },
    height: 0, width: 0
};

const COLORS = [
    { h: [156, 170], s: [58, 74], l: [44, 60] },
    { h: [126, 146], s: [60, 76], l: [46, 62] },
    { h: [190, 206], s: [58, 76], l: [48, 64] },
    { h: [216, 236], s: [64, 82], l: [50, 66] },
    { h: [276, 296], s: [58, 76], l: [46, 60] },
    { h: [326, 346], s: [54, 72], l: [52, 64] },
    { h: [30, 46], s: [64, 82], l: [54, 68] }
];

function getColor(progress, isOrn, depth) {
    const cycle = Math.floor((progress * 3.4 + t * 0.035) * 7) % 7;
    const c = COLORS[cycle];
    const h = rnd(c.h[0], c.h[1]);
    const s = isOrn ? rnd(c.s[1] - 5, c.s[1]) : rnd(c.s[0], c.s[1] - 5);
    const baseL = isOrn ? rnd(c.l[1] - 5, c.l[1]) : rnd(c.l[0], c.l[1] - 8);
    const l = Math.min(65, baseL * (0.54 + depth * 0.44));
    return `hsl(${h}, ${s}%, ${l}%)`;
}

function getInnerTreeWidthAtProgress(prog) {
    const { tw, innerWidthRatio } = treeConfig;
    return tw * innerWidthRatio * (1 - prog * 0.88) * 0.55;
}

function buildTree() {
    tree.rows = []; tree.particles = [];
    tree.growIndex = 0; tree.grown = false;
    
    // 放大整体尺寸
    const th = Math.min(480, H * 0.68);
    const tw = Math.min(400, W * 0.62);
    const tx = W / 2;
    const ty = H / 2 + th * 0.32;
    
    treeConfig.tx = tx; treeConfig.ty = ty;
    treeConfig.th = th; treeConfig.tw = tw;
    
    tree.top = { x: tx, y: ty - th };
    tree.base = { x: tx, y: ty };
    tree.height = th; tree.width = tw;
    
    buildInnerTree();
    
    // 增加螺旋圈数（多一圈）
    const spiralCount = Math.floor(th * 0.45);
    const turns = 3.8;
    
    const spiralConfigs = [
        { dir: 1, phaseOffset: 0 },
        { dir: -1, phaseOffset: Math.PI }
    ];
    
    spiralConfigs.forEach((config, spIdx) => {
        for (let i = 0; i < spiralCount; i++) {
            const prog = i / spiralCount;
            const y = ty - prog * th * 0.88;  // 与内部树高度同步
            const innerW = getInnerTreeWidthAtProgress(prog);
            const gap = treeConfig.spiralGap * (1 - prog * 0.32);
            const r = innerW + gap;
            
            const angle = config.dir * prog * turns * Math.PI * 2 + config.phaseOffset;
            const px = tx + Math.cos(angle) * r;
            const py = y + rnd(-1.2, 1.2);
            const isOrn = Math.random() > 0.8;
            const depth = Math.sin(angle) * 0.5 + 0.5;
            const depthScale = 0.4 + depth * 0.65;
            const sizeBase = 2.4 + (1 - prog * prog) * 2.0;
            
            tree.rows.push([{
                x: px, y: py, tx: px, ty: py,
                vx: 0, vy: 0,
                c: getColor(prog, isOrn, depth),
                s: rnd(sizeBase * 0.76, sizeBase * 1.24) * depthScale,
                baseS: rnd(sizeBase * 0.76, sizeBase * 1.24) * depthScale,
                a: 0,
                phase: angle + Math.random() * 0.5,
                amp: (0.35 + Math.random() * 0.3) * (1 - prog) * 1.8,
                orn: isOrn ? 1 : 0,
                spiral: spIdx, dir: config.dir,
                depth: depth, birthTime: 0,
                trail: [], maxTrail: isOrn ? 12 : 7
            }]);
            
            // 流苏
            if (i % 4 === 0 && prog > 0.05) {
                const tailCount = Math.floor(2 + prog * 0.6);
                for (let k = 0; k < tailCount; k++) {
                    const tp = k / tailCount;
                    const ta = angle + tp * 0.16 * config.dir;
                    const tr = r * (1 + tp * 0.07);
                    const tailDepth = Math.sin(ta) * 0.5 + 0.5;
                    
                    tree.rows.push([{
                        x: tx + Math.cos(ta) * tr, y: py - tp * 3.5,
                        tx: tx + Math.cos(ta) * tr, ty: py - tp * 3.5,
                        vx: 0, vy: 0,
                        c: getColor(prog, false, tailDepth),
                        s: rnd(0.8, 1.2) * (0.55 + tailDepth * 0.45) * (1 - prog * 0.18),
                        baseS: rnd(0.8, 1.2) * (0.55 + tailDepth * 0.45) * (1 - prog * 0.18),
                        a: 0,
                        phase: ta + Math.random() * 0.3,
                        amp: (0.06 + Math.random() * 0.05) * (1 - prog) * 0.7,
                        orn: 0, spiral: spIdx, dir: config.dir,
                        tail: true, depth: tailDepth, birthTime: 0,
                        trail: [], maxTrail: 3
                    }]);
                }
            }
        }
    });
    
    tree.rows.sort((a, b) => b[0].y - a[0].y);
}

// ============ 星光爆发 ============
const starfield = { particles: [] };

function spawnStarBurst(cx, cy, count) {
    for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = rnd(0.6, 2.2);
        const hue = rnd(15, 55);
        const dist = rnd(20, 90);
        starfield.particles.push({
            x: cx, y: cy,
            vx: Math.cos(ang) * spd * 0.5,
            vy: Math.sin(ang) * spd * 0.5,
            tx: cx + Math.cos(ang) * dist,
            ty: cy + Math.sin(ang) * dist,
            s: rnd(0.8, 2.0), a: 1,
            c: `hsl(${hue}, 100%, ${rnd(60, 80)}%)`,
            trail: [], maxTrail: 8
        });
    }
}

// ============ 绘制函数 ============
function drawCircleWithTrail(ctx, p, size, color, alpha, depth = 0.5) {
    if (alpha < 0.025) return;
    
    // 拖尾
    if (p.trail && p.trail.length > 1) {
        for (let i = 0; i < p.trail.length - 1; i++) {
            const t1 = p.trail[i];
            const trailAlpha = alpha * (1 - i / p.trail.length) * 0.4;
            const trailSize = size * (1 - i / p.trail.length) * 0.6;
            if (trailAlpha > 0.015 && trailSize > 0.2) {
                ctx.globalAlpha = trailAlpha;
                ctx.fillStyle = color;
                ctx.beginPath();
                ctx.arc(t1.x, t1.y, trailSize, 0, Math.PI * 2);
                ctx.fill();
            }
        }
    }
    
    // 主粒子
    ctx.globalAlpha = Math.max(0.08, Math.min(1, alpha));
    if (size > 1.0) {
        ctx.shadowBlur = size * (0.7 + depth * 0.45);
        ctx.shadowColor = color;
    }
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, size, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.globalAlpha = 1;
}

function drawStar(ctx, x, y, radius, points = 5) {
    ctx.beginPath();
    for (let i = 0; i < points * 2; i++) {
        const angle = i * Math.PI / points - Math.PI / 2;
        const r = i % 2 === 0 ? radius : radius * 0.34;
        const px = x + Math.cos(angle) * r;
        const py = y + Math.sin(angle) * r;
        i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
}

// ============ 地面光晕 ============
function drawGroundGlow(ctx, alpha) {
    const { tx, ty } = treeConfig;
    
    // 地面反射光 - 放大
    const groundGrad = ctx.createRadialGradient(tx, ty + 40, 0, tx, ty + 40, 160);
    groundGrad.addColorStop(0, `rgba(100, 180, 120, ${alpha * 0.18})`);
    groundGrad.addColorStop(0.4, `rgba(80, 150, 100, ${alpha * 0.1})`);
    groundGrad.addColorStop(1, 'transparent');
    ctx.fillStyle = groundGrad;
    ctx.fillRect(tx - 200, ty, 400, 120);
    
    // 树底光晕 - 放大
    const baseGrad = ctx.createRadialGradient(tx, ty, 0, tx, ty, 110);
    baseGrad.addColorStop(0, `rgba(255, 200, 100, ${alpha * 0.14})`);
    baseGrad.addColorStop(0.5, `rgba(255, 150, 80, ${alpha * 0.06})`);
    baseGrad.addColorStop(1, 'transparent');
    ctx.fillStyle = baseGrad;
    ctx.beginPath();
    ctx.ellipse(tx, ty + 18, 100, 32, 0, 0, Math.PI * 2);
    ctx.fill();
}

// ============ 场景渲染 ============
let currentTime = 0;

function drawScene(dt) {
    sceneCtx.clearRect(0, 0, W, H);
    currentTime += dt * 1000;
    
    // ===== 背景 =====
    // 深空渐变
    const bgGrad = sceneCtx.createLinearGradient(0, 0, 0, H);
    bgGrad.addColorStop(0, 'rgba(5, 8, 18, 1)');
    bgGrad.addColorStop(0.4, 'rgba(8, 12, 25, 1)');
    bgGrad.addColorStop(0.7, 'rgba(10, 15, 30, 1)');
    bgGrad.addColorStop(1, 'rgba(12, 18, 35, 1)');
    sceneCtx.fillStyle = bgGrad;
    sceneCtx.fillRect(0, 0, W, H);
    
    // 星空
    drawStars();
    
    // 氛围光晕
    const ambiGrad = sceneCtx.createRadialGradient(W/2, H*0.35, 0, W/2, H*0.35, Math.min(W,H)*0.5);
    ambiGrad.addColorStop(0, 'rgba(120, 160, 255, 0.02)');
    ambiGrad.addColorStop(0.3, 'rgba(180, 140, 200, 0.012)');
    ambiGrad.addColorStop(1, 'transparent');
    sceneCtx.fillStyle = ambiGrad;
    sceneCtx.fillRect(0, 0, W, H);
    
    const innerTreeAlpha = Math.min(1, tree.particles.length / 50);
    
    // 地面光晕
    drawGroundGlow(sceneCtx, innerTreeAlpha);
    
    // 内部立体树
    drawInnerTree(sceneCtx, innerTreeAlpha);
    
    sceneCtx.globalCompositeOperation = 'lighter';
    
    // 树生长
    if (!tree.grown) {
        tree.growIndex += 95 * dt;
        while (tree.growIndex >= 1 && tree.rows.length) {
            const row = tree.rows.shift();
            row.forEach(p => {
                p.y = p.ty + 14 + Math.random() * 9;
                p.x = p.tx + (Math.random() - 0.5) * 6;
                p.birthTime = currentTime;
                p.a = 0;
                tree.particles.push(p);
            });
            tree.growIndex -= 1;
        }
        if (!tree.rows.length) { tree.grown = true; innerTree.ready = true; }
    }
    
    // 后方粒子
    tree.particles.filter(p => p.depth < 0.5).forEach(p => updateAndDrawParticle(p, dt));
    
    // 前方粒子
    tree.particles.filter(p => p.depth >= 0.5).forEach(p => updateAndDrawParticle(p, dt));
    
    // 树顶星星 - 放大
    if (tree.particles.length > 0) {
        const starSize = 14;
        const pulse = 1 + Math.sin(t * 1.4) * 0.15;
        const starAlpha = Math.min(1, tree.particles.length / 30);
        
        // 大光晕
        const bigGlow = sceneCtx.createRadialGradient(tree.top.x, tree.top.y, 0, tree.top.x, tree.top.y, starSize * 5);
        bigGlow.addColorStop(0, `rgba(255, 230, 150, ${starAlpha * 0.28})`);
        bigGlow.addColorStop(0.3, `rgba(255, 200, 100, ${starAlpha * 0.12})`);
        bigGlow.addColorStop(1, 'transparent');
        sceneCtx.fillStyle = bigGlow;
        sceneCtx.fillRect(tree.top.x - starSize * 6, tree.top.y - starSize * 6, starSize * 12, starSize * 12);
        
        sceneCtx.save();
        sceneCtx.globalAlpha = starAlpha * 0.88;
        sceneCtx.fillStyle = `hsl(${42 + Math.sin(t * 1.2) * 5}, 86%, ${66 + Math.sin(t * 1.6) * 9}%)`;
        sceneCtx.shadowBlur = 28;
        sceneCtx.shadowColor = '#ffd700';
        drawStar(sceneCtx, tree.top.x, tree.top.y, starSize * pulse, 5);
        sceneCtx.restore();
        
        // 光芒
        if (starAlpha > 0.22) {
            sceneCtx.save();
            sceneCtx.globalAlpha = (starAlpha - 0.22) * 0.4;
            sceneCtx.strokeStyle = '#ffd700';
            sceneCtx.lineWidth = 1.5;
            sceneCtx.lineCap = 'round';
            for (let i = 0; i < 8; i++) {
                const angle = (i / 8) * Math.PI * 2 + t * 0.15;
                const len = 18 + Math.sin(t * 1.6 + i * 0.55) * 8;
                sceneCtx.beginPath();
                sceneCtx.moveTo(tree.top.x + Math.cos(angle) * starSize * 0.55, tree.top.y + Math.sin(angle) * starSize * 0.55);
                sceneCtx.lineTo(tree.top.x + Math.cos(angle) * len, tree.top.y + Math.sin(angle) * len);
                sceneCtx.stroke();
            }
            sceneCtx.restore();
        }
    }
    
    // 星光粒子
    for (let i = starfield.particles.length - 1; i >= 0; i--) {
        const s = starfield.particles[i];
        s.trail.unshift({ x: s.x, y: s.y });
        if (s.trail.length > s.maxTrail) s.trail.pop();
        const dx = s.tx - s.x, dy = s.ty - s.y;
        s.vx += dx * 0.012; s.vy += dy * 0.012;
        s.vx *= 0.78; s.vy *= 0.78;
        s.x += s.vx * dt * 60; s.y += s.vy * dt * 60;
        s.a = Math.max(0, s.a - 0.0008);
        drawCircleWithTrail(sceneCtx, s, s.s, s.c, s.a);
        if (s.a <= 0 && Math.hypot(dx, dy) < 2) starfield.particles.splice(i, 1);
    }
    
    sceneCtx.globalCompositeOperation = 'source-over';
    
    // 雪花（最上层）
    updateSnowflakes(dt);
    drawSnowflakes();
}

function updateAndDrawParticle(p, dt) {
    const age = currentTime - p.birthTime;
    const fadeIn = 360;
    if (age < fadeIn) {
        p.a = (age / fadeIn) * (p.tail ? 0.6 : 1);
    } else if (p.a < (p.tail ? 0.6 : 1)) {
        p.a = p.tail ? 0.6 : 1;
    }
    
    if (p.trail) {
        p.trail.unshift({ x: p.x, y: p.y });
        if (p.trail.length > p.maxTrail) p.trail.pop();
    }
    
    const spd = 0.18 * (p.dir || 1);
    const nx = Math.sin(t * spd + p.phase) * p.amp;
    const ny = Math.cos(t * spd * 0.7 + p.phase) * p.amp * 0.45;
    
    const ax = (p.tx + nx - p.x) * 0.032;
    const ay = (p.ty + ny - p.y) * 0.032;
    p.vx = (p.vx + ax) * 0.86;
    p.vy = (p.vy + ay) * 0.86;
    p.x += p.vx * dt * 60;
    p.y += p.vy * dt * 60;
    
    if (p.orn && Math.random() > 0.98) {
        const prog = Math.max(0, (tree.top.y - p.y) / tree.height);
        p.c = getColor(prog, true, p.depth);
    }
    
    const twinkle = p.orn ? 0.8 + Math.sin(t * 1.8 + p.phase) * 0.2 : 1;
    const dm = 0.7 + p.depth * 0.4;
    const size = p.baseS * dm * twinkle;
    const alphaDepth = 0.62 + p.depth * 0.38;
    
    drawCircleWithTrail(sceneCtx, p, size, p.c, p.a * alphaDepth, p.depth);
}

// ============ 动画循环 ============
let lastTime = 0;

function loop(ts) {
    if (!lastTime) lastTime = ts;
    const dt = Math.min(0.033, (ts - lastTime) / 1000);
    lastTime = ts;
    t = ts * 0.001;
    
    drawRain(dt);
    drawScene(dt);
    
    requestAnimationFrame(loop);
}

// ============ 初始化 ============
function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    fitCanvas(rainCanvas, rainCtx);
    fitCanvas(sceneCanvas, sceneCtx);
    initRain();
    initStars();
    initSnowflakes();
    buildTree();
    currentTime = 0;
}

function init() {
    resize();
    
    sceneCanvas.addEventListener('click', e => {
        const rect = sceneCanvas.getBoundingClientRect();
        spawnStarBurst(e.clientX - rect.left, e.clientY - rect.top, 45);
    });
    
    sceneCanvas.addEventListener('touchstart', e => {
        const touch = e.touches[0];
        const rect = sceneCanvas.getBoundingClientRect();
        spawnStarBurst(touch.clientX - rect.left, touch.clientY - rect.top, 45);
    }, { passive: true });
    
    window.addEventListener('resize', resize);
    requestAnimationFrame(loop);
}

init();
