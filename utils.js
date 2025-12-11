// 工具函数
function rnd(a, b) { return a + Math.random() * (b - a); }
function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

// 简化的绘制函数 - 性能优化
function drawCircle(ctx, x, y, r, color, a, depth) {
  const finalAlpha = Math.max(0.5, Math.min(1, a || 1));
  ctx.save();
  ctx.globalAlpha = finalAlpha;
  
  // 只对较大的粒子应用阴影
  if (r > 2.0) {
    const depthValue = depth !== undefined ? depth : 0.5;
    ctx.shadowBlur = r * (1.2 + depthValue * 0.6);
    ctx.shadowColor = color;
    ctx.shadowOffsetX = (depthValue - 0.5) * 3;
    ctx.shadowOffsetY = (depthValue - 0.5) * 2;
  }
  
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// 绘制星星图形
function drawStar(ctx, x, y, radius, points) {
  ctx.save();
  ctx.beginPath();
  const angleStep = (Math.PI * 2) / points;
  for (let i = 0; i < points * 2; i++) {
    const angle = i * angleStep - Math.PI / 2;
    const r = i % 2 === 0 ? radius : radius * 0.5;
    const px = x + Math.cos(angle) * r;
    const py = y + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

