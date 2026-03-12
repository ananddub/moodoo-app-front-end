const COLOR_UNPLEASANT_LOW_ENERGY = "#1E293B"; // Dark Slate (Bottom-Left in grid logic, depends on axes)
const COL_LOW_P_LOW_E = "#1E293B"; // Dark Slate
const COL_LOW_P_HIGH_E = "#581C87"; // Deep Purple
const COL_HIGH_P_LOW_E = "#22D3EE"; // Cyan
const COL_HIGH_P_HIGH_E = "#F59E0B"; // Amber

export const PETAL_OPTIONS = [3, 3, 3, 5, 8];

// Helpers for mapping
export const clamp = (val: number, min: number, max: number) => Math.min(Math.max(val, min), max);
export const lerp = (start: number, end: number, t: number) => start + (end - start) * t;

function hexToRgb(hex: string) {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16)
    } : { r: 0, g: 0, b: 0 };
}

function rgbToHex(r: number, g: number, b: number) {
    return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
}

export function lerpColor(c1: string, c2: string, t: number): string {
    const rgb1 = hexToRgb(c1);
    const rgb2 = hexToRgb(c2);
    const r = Math.round(lerp(rgb1.r, rgb2.r, t));
    const g = Math.round(lerp(rgb1.g, rgb2.g, t));
    const b = Math.round(lerp(rgb1.b, rgb2.b, t));
    return rgbToHex(r, g, b);
}

export const getMoodColor = (pleasantness: number, energy: number): string => {
    // x = Pleasantness (0-10)
    // y = Energy (0-10)
    const p = clamp(pleasantness / 10, 0, 1);
    const e = clamp(energy / 10, 0, 1);

    // Interpolate vertically along Left edge (Low Pleasantness)
    // Low E -> High E
    const colLeft = lerpColor(COL_LOW_P_LOW_E, COL_LOW_P_HIGH_E, e);

    // Interpolate vertically along Right edge (High Pleasantness)
    // Low E -> High E
    const colRight = lerpColor(COL_HIGH_P_LOW_E, COL_HIGH_P_HIGH_E, e);

    // Final Interpolate horizontally based on Pleasantness
    return lerpColor(colLeft, colRight, p);
};

// Export stage for drawing logic (removed fixed colors)
export interface FlowerStage {
    width: number;
    sharpness: number;
    size: number;
    tipArea: number;
}

