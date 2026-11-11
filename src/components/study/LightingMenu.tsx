import { useEffect, useId, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { presetOrder, presets, type PresetName } from './lighting';
import { icons } from './LightingControls';
import { toggleLighting } from './actions';
import { dismissHint, setState, useStudy } from './store';

/**
 * The header's Lighting control: a dropdown under the button, so the light can
 * be changed without the lamp's plate opening across the room. A menu of
 * radio items: arrow keys move, Enter or Space picks, Escape closes.
 */
export function LightingMenu() {
	const [open, setOpen] = useState(false);
	const preset = useStudy((s) => s.preset);
	const plateOpen = useStudy((s) => s.controlsOpen);
	const reducedMotion = useStudy((s) => s.reducedMotion);
	const wrap = useRef<HTMLDivElement>(null);
	const button = useRef<HTMLButtonElement>(null);
	const menu = useRef<HTMLUListElement>(null);
	const id = useId();

	// One lighting control at a time: the lamp's plate closes the menu.
	useEffect(() => {
		if (plateOpen) setOpen(false);
	}, [plateOpen]);

	useEffect(() => {
		if (!open) return;
		menu.current?.querySelector<HTMLElement>('[aria-checked="true"]')?.focus();
		const onPointer = (event: PointerEvent) => {
			if (!wrap.current?.contains(event.target as Node)) setOpen(false);
		};
		window.addEventListener('pointerdown', onPointer);
		return () => window.removeEventListener('pointerdown', onPointer);
	}, [open]);

	const show = () => {
		toggleLighting(false);
		dismissHint('lamp');
		setOpen(true);
	};

	const close = (refocus = true) => {
		setOpen(false);
		if (refocus) button.current?.focus();
	};

	const choose = (name: PresetName) => {
		setState({ preset: name });
		close();
	};

	const onMenuKey = (event: React.KeyboardEvent) => {
		const items = [...(menu.current?.querySelectorAll<HTMLElement>('[role="menuitemradio"]') ?? [])];
		const at = items.indexOf(document.activeElement as HTMLElement);
		const move = (to: number) => items[(to + items.length) % items.length]?.focus();
		switch (event.key) {
			case 'ArrowDown':
				event.preventDefault();
				move(at + 1);
				break;
			case 'ArrowUp':
				event.preventDefault();
				move(at - 1);
				break;
			case 'Home':
				event.preventDefault();
				move(0);
				break;
			case 'End':
				event.preventDefault();
				move(items.length - 1);
				break;
			case 'Escape':
				event.preventDefault();
				close();
				break;
			case 'Tab':
				close(false);
				break;
		}
	};

	return (
		<div className="lighting-menu" ref={wrap}>
			<button
				ref={button}
				type="button"
				className="study-bar__tool"
				aria-haspopup="menu"
				aria-expanded={open}
				aria-controls={id}
				onClick={() => (open ? close() : show())}
				onKeyDown={(event) => {
					if (event.key === 'ArrowDown' && !open) {
						event.preventDefault();
						show();
					}
				}}
			>
				Lighting
			</button>
			<AnimatePresence>
				{open && (
					<motion.ul
						ref={menu}
						id={id}
						role="menu"
						aria-label="Lighting"
						className="lighting-menu__list keep-light"
						onKeyDown={onMenuKey}
						initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
						animate={{ opacity: 1, y: 0 }}
						exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
						transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
					>
						{presetOrder.map((name) => (
							<li key={name} role="none">
								<button
									type="button"
									role="menuitemradio"
									aria-checked={preset === name}
									tabIndex={-1}
									className={`lighting-option${preset === name ? ' is-on' : ''}`}
									onClick={() => choose(name)}
								>
									<span className="lighting-option__icon">{icons[name]}</span>
									<span className="lighting-option__text">
										<span className="lighting-option__label">{presets[name].label}</span>
										<span className="lighting-option__desc">{presets[name].description}</span>
									</span>
								</button>
							</li>
						))}
					</motion.ul>
				)}
			</AnimatePresence>
		</div>
	);
}
