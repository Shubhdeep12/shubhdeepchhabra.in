'use client';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ReactNode, useEffect } from 'react';

let hydrated = false;

function AnimatePage({ children }: { children: ReactNode }) {
	const reduceMotion = useReducedMotion();
	const animateIn = hydrated && !reduceMotion;

	useEffect(() => {
		hydrated = true;
	}, []);

	return (
		<AnimatePresence>
			<motion.div
				key={'1'}
				initial={animateIn ? { y: 16, opacity: 0 } : false}
				animate={{ y: 0, opacity: 1 }}
				transition={reduceMotion ? { duration: 0 } : { type: 'spring', damping: 18, stiffness: 120 }}
			>
				{children}
			</motion.div>
		</AnimatePresence>
	);
}

export default AnimatePage;
