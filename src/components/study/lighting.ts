export type PresetName = 'golden' | 'evening';

/** A lighting preset as offered on the lamp's dial. */
export interface LightingPreset {
	label: string;
	description: string;
}

export const presets: Record<PresetName, LightingPreset> = {
	golden: { label: 'Golden hour', description: 'Low sun through the window' },
	evening: { label: 'Evening', description: 'Dusk outside, the lamp lit' },
};

export const presetOrder: PresetName[] = ['golden', 'evening'];
