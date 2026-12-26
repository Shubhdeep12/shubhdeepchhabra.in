// Draw two silhouettes only once. The projected shadows move independently in CSS.
export function drawBranches(canvas: HTMLCanvasElement, distant: boolean) {
	const ctx = canvas.getContext('2d');
	if (!ctx) return;
	ctx.clearRect(0, 0, canvas.width, canvas.height);
	ctx.fillStyle = ctx.strokeStyle = '#38404b';
	ctx.lineCap = 'round';
	let seed = distant ? 312 : 44538;
	function random() {
		seed = (seed * 16807) % 2147483647;
		return seed / 2147483647;
	}

	function leaf(length: number) {
		if (!ctx) return;
		const width = length * (0.08 + random() * 0.28);
		const curve = (random() - 0.5) * length * 0.5;
		ctx.beginPath();
		ctx.moveTo(0, 0);
		ctx.bezierCurveTo(length * 0.35, curve - width, length * 0.67, -width * 0.35, length, curve);
		ctx.bezierCurveTo(length * 0.67, curve + width * 0.7, length * 0.18, width, 0, 0);
		ctx.fill();
	}

	function stem(length: number, depth: number) {
		if (!ctx) return;
		ctx.save();
		const segments = depth > 1 ? 4 : 5;
		const step = length / segments;
		for (let i = 0; i < segments; i++) {
			ctx.rotate((random() - 0.5) * 0.5);
			ctx.lineWidth = Math.max(1, length * 0.047 * (1 - i / segments));
			ctx.beginPath();
			ctx.moveTo(0, 0);
			ctx.lineTo(step, 0);
			ctx.stroke();
			ctx.translate(step, 0);
			ctx.save();
			ctx.rotate((i % 2 ? 1 : -1) * (0.32 + random() * 0.96));
			if (depth > 0) stem(length * (0.34 + random() * 0.34), depth - 1);
			else leaf(22 + random() * 48);
			ctx.restore();
		}
		if (!depth) leaf(56);
		ctx.restore();
	}

	const limbs = distant
		? [
				[930, 15, 2.4, 420],
				[880, 930, -2.3, 345],
				[505, -45, 1.93, 205],
			]
		: [
				[935, 730, -2.65, 378],
				[940, 130, 2.8, 246],
			];
	for (const [x, y, angle, length] of limbs) {
		ctx.save();
		ctx.translate(x, y);
		ctx.rotate(angle);
		stem(length, distant ? 3 : 2);
		ctx.restore();
	}
}
