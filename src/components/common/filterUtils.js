/**
 * Filter Utilities
 * Shared utility functions for filter components
 */

/**
 * Format time from Date object to "HH:mm:ss" string
 * @param {Date} date - Date object to format
 * @returns {string} - Formatted time string or empty string if date is invalid
 */
export const formatTime = (date) => {
    if (!date) return '';
    // Returns "HH:mm:ss"
    return date.toTimeString().split(' ')[0]; 
};
