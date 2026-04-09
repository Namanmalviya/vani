export function drawConnectors(ctx, landmarks, connections, style) {
    if (!landmarks || !connections) return;
    ctx.strokeStyle = style.color || "white";
    ctx.lineWidth = style.lineWidth || 2;
    ctx.beginPath();
    for (const connection of connections) {
        const from = landmarks[connection.start];
        const to = landmarks[connection.end];
        if (from && to) {
            ctx.moveTo(from.x * ctx.canvas.width, from.y * ctx.canvas.height);
            ctx.lineTo(to.x * ctx.canvas.width, to.y * ctx.canvas.height);
        }
    }
    ctx.stroke();
}

export function drawLandmarks(ctx, landmarks, style) {
    if (!landmarks) return;
    ctx.fillStyle = style.color || "white";
    for (const lm of landmarks) {
        ctx.beginPath();
        ctx.arc(lm.x * ctx.canvas.width, lm.y * ctx.canvas.height, style.radius || 3, 0, 2 * Math.PI);
        ctx.fill();
    }
}
