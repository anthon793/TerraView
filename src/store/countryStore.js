/**
 * Country Store - Event Bus for Cross-Renderer State Management
 * 
 * WHY: Provides a centralized store for country selection and popup state
 * that can be shared across all visualization renderers (Political Globe,
 * Satellite Globe, 2D Map). This decouples the data/UI state from the
 * rendering mode, allowing seamless mode switching while preserving context.
 * 
 * ARCHITECTURE:
 * - Uses a simple pub/sub pattern for state changes
 * - Stores selected country, popup visibility, and loading state
 * - All renderers subscribe to changes and trigger updates
 * - Country selection is centralized here
 */

import { getCountry } from '../utils/countryMatcher.js';
import { getLocalFacts } from '../data/countryFacts.js';

// ============================================================================
// Store State
// ============================================================================

const state = {
    selectedCountryName: null,  // Name from GeoJSON properties
    countryData: null,          // Full country data from REST Countries API
    isPanelOpen: false,         // Whether the popup is visible
    localFacts: [],             // Local facts for the selected country
};

// ============================================================================
// Subscribers (Event Bus Pattern)
// ============================================================================

const subscribers = new Set();

/**
 * Subscribe to store changes
 * @param {Function} callback - Called with current state whenever it changes
 * @returns {Function} Unsubscribe function
 */
export function subscribe(callback) {
    subscribers.add(callback);
    // Immediately call with current state
    callback({ ...state });

    // Return unsubscribe function
    return () => {
        subscribers.delete(callback);
    };
}

/**
 * Notify all subscribers of state change
 */
function notifySubscribers() {
    const currentState = { ...state };
    subscribers.forEach(callback => {
        try {
            callback(currentState);
        } catch (error) {
            console.error('Error in store subscriber:', error);
        }
    });
}

// ============================================================================
// Actions
// ============================================================================

// Publish a complete selection in one update, without an intermediate spinner.
export function selectCountry(featureOrName) {
    const data = getCountry(featureOrName);
    const props = featureOrName?.properties;
    const name = typeof featureOrName === 'string' ? featureOrName :
        props?.NAME || props?.name || props?.ADMIN || props?.NAME_ENG || props?.NAME_EN;
    if (!name && !data) return;

    state.selectedCountryName = name || data.name.common;
    state.isPanelOpen = true;
    state.countryData = data;
    state.localFacts = data ? getLocalFacts(data.cca3) : [];
    notifySubscribers();
}

export const selectCountryByName = selectCountry;

/**
 * Close the country popup/panel
 */
export function closePanel() {
    console.log('[CountryStore] Closing panel');
    state.isPanelOpen = false;
    state.selectedCountryName = null;
    state.countryData = null;
    state.localFacts = [];
    notifySubscribers();
}

/**
 * Get current state (read-only snapshot)
 * @returns {Object} Current state
 */
export function getState() {
    return { ...state };
}

/**
 * Check if a country is currently selected
 * @param {string} countryName - Name to check
 * @returns {boolean} True if this country is selected
 */
export function isCountrySelected(countryName) {
    return state.selectedCountryName === countryName;
}
