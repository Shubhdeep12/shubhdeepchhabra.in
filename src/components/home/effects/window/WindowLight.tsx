'use client';

import { type CSSProperties, useEffect, useRef, useState } from 'react';
import { drawBranches } from './shadows';
import styles from './window.module.css';

function localClock() {
	const now = new Date();
	const format = new Intl.DateTimeFormat('en', { timeZoneName: 'shortOffset' });
	return {
		minutes: now.getHours() * 60 + now.getMinutes(),
		zone: format.resolvedOptions().timeZone,
		offset: format.formatToParts(now).find((part) => part.type === 'timeZoneName')?.value,
	};
}

function formatTime(minutes: number) {
	return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
}

export default function WindowLight() {
	const [clock, setClock] = useState<ReturnType<typeof localClock> | null>(null);
	const [preview, setPreview] = useState<number | null>(null);
	const canopy = useRef<HTMLCanvasElement>(null);
	const branch = useRef<HTMLCanvasElement>(null);

	useEffect(() => {
		if (canopy.current) drawBranches(canopy.current, true);
		if (branch.current) drawBranches(branch.current, false);

		let timer: number;
		function syncClock() {
			window.clearTimeout(timer);
			if (document.hidden) return;
			setClock(localClock());
			timer = window.setTimeout(syncClock, 60_000 - (Date.now() % 60_000));
		}
		syncClock();
		document.addEventListener('visibilitychange', syncClock);
		window.addEventListener('pageshow', syncClock);
		return () => {
			window.clearTimeout(timer);
			document.removeEventListener('visibilitychange', syncClock);
			window.removeEventListener('pageshow', syncClock);
		};
	}, []);

	// Use local civil time, without needing location permission. A full cycle keeps midnight continuous.
	const minutes = preview ?? clock?.minutes ?? 720;
	const time = formatTime(minutes);
	const phase = (minutes / 720 - 1) * Math.PI;
	const sun = Math.sin(phase);
	const elevation = Math.cos(phase);
	const night = Math.min(1, Math.max(0, 0.5 - 2 * elevation));
	const angle = {
		'--shift': `${(sun - 0.8) * 6}vw`,
		'--tilt': `${sun * -28}deg`,
		'--rise': `${sun * sun * 14}vh`,
		'--warmth': sun * sun * (1 - night),
		'--night': night,
	} as CSSProperties;

	return (
		<>
			<div className={styles.wall} style={angle} aria-hidden='true' data-ready={!!clock}>
				<div className={styles.light} />
				<canvas ref={canopy} className={styles.canopy} width='900' height='900' />
				<canvas ref={branch} className={styles.branch} width='900' height='900' />
			</div>
			{clock && (
				<div className={styles.dial} title={clock.zone}>
					<input
						type='range'
						min={0}
						max={1439}
						value={minutes}
						aria-label='Preview time of day'
						aria-valuetext={`${time} ${clock.zone}`}
						onChange={(event) => setPreview(event.currentTarget.valueAsNumber)}
						onKeyDown={(event) => {
							if (event.key === 'Escape') setPreview(null);
						}}
					/>
					<time dateTime={time}>{time}</time>
					{preview === null ? (
						<span>{clock.offset}</span>
					) : (
						<button type='button' onClick={() => setPreview(null)} aria-label='Return to local time'>
							↺ Now
						</button>
					)}
				</div>
			)}
		</>
	);
}
