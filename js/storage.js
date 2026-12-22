const SAVE_KEY = 'staatssache_save_v1';
const SETTINGS_KEY = 'staatssache_settings_v1';

/**
 * Speichert den aktuellen Spielzustand in localStorage.
 */
export function saveGameState(state) {
    try {
        localStorage.setItem(SAVE_KEY, JSON.stringify(state));
        return true;
    } catch (err) {
        console.warn('Spielstand konnte nicht gespeichert werden:', err);
        return false;
    }
}

/**
 * Lädt einen gespeicherten Spielzustand aus localStorage.
 */
export function loadGameState() {
    try {
        const raw = localStorage.getItem(SAVE_KEY);
        if (!raw) return null;
        return JSON.parse(raw);
    } catch (err) {
        console.warn('Spielstand konnte nicht geladen werden:', err);
        return null;
    }
}

/**
 * Prüft, ob ein fortsetzbarer Spielstand existiert.
 */
export function hasSavedGame() {
    const state = loadGameState();
    return Boolean(state && !state.gameOver);
}

/**
 * Löscht den gespeicherten Spielstand sicher.
 */
export function clearSavedGame() {
    try {
        localStorage.removeItem(SAVE_KEY);
        return true;
    } catch {
        return false;
    }
}

/**
 * Lädt Benutzereinstellungen (z. B. Timer, Animationen, Familienmodus).
 */
export function loadSettings() {
    const defaults = {
        animations: true,
        negotiationTimer: true,
        hotseatPrivacyScreen: true
    };
    try {
        const raw = localStorage.getItem(SETTINGS_KEY);
        if (!raw) return defaults;
        return { ...defaults, ...JSON.parse(raw) };
    } catch {
        return defaults;
    }
}

/**
 * Speichert Benutzereinstellungen.
 */
export function saveSettings(settings) {
    try {
        localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
        return true;
    } catch {
        return false;
    }
}
