/**
 * Date Formatter Utility
 * Formats dates in Kuala Lumpur timezone (Asia/Kuala_Lumpur, UTC+8)
 */

/**
 * Format a date string or Date object to Kuala Lumpur timezone
 * @param {string|Date} date - Date string or Date object
 * @param {object} options - Intl.DateTimeFormat options
 * @returns {string} Formatted date string in Kuala Lumpur timezone
 */
export const formatToKualaLumpurTime = (date, options = {}) => {
    if (!date) return '-';
    
    try {
        const dateObj = typeof date === 'string' ? new Date(date) : date;
        
        // Check if date is valid
        if (isNaN(dateObj.getTime())) {
            return '-';
        }
        
        // Default options for date and time display
        const defaultOptions = {
            timeZone: 'Asia/Kuala_Lumpur',
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: true, // Use 12-hour format with AM/PM
            timeZoneName: 'short', // Show timezone abbreviation (MYT)
            ...options
        };
        
        // Remove timeZoneName from options if it was explicitly set to undefined
        if (options.timeZoneName === undefined) {
            delete defaultOptions.timeZoneName;
        }
        
        return new Intl.DateTimeFormat('en-MY', defaultOptions).format(dateObj);
    } catch (error) {
        console.error('Error formatting date:', error);
        return '-';
    }
};

/**
 * Format a date string or Date object to Kuala Lumpur timezone (date only)
 * @param {string|Date} date - Date string or Date object
 * @returns {string} Formatted date string in Kuala Lumpur timezone
 */
export const formatToKualaLumpurDate = (date) => {
    if (!date) return '-';
    
    try {
        const dateObj = typeof date === 'string' ? new Date(date) : date;
        
        // Check if date is valid
        if (isNaN(dateObj.getTime())) {
            return '-';
        }
        
        return new Intl.DateTimeFormat('en-MY', {
            timeZone: 'Asia/Kuala_Lumpur',
            year: 'numeric',
            month: '2-digit',
            day: '2-digit'
        }).format(dateObj);
    } catch (error) {
        console.error('Error formatting date:', error);
        return '-';
    }
};

/**
 * Format a date string or Date object to Kuala Lumpur timezone (time only)
 * @param {string|Date} date - Date string or Date object
 * @returns {string} Formatted time string in Kuala Lumpur timezone
 */
export const formatToKualaLumpurTimeOnly = (date) => {
    return formatToKualaLumpurTime(date, {
        year: undefined,
        month: undefined,
        day: undefined
    });
};

/**
 * Get current date/time in Kuala Lumpur timezone
 * @returns {Date} Current date adjusted to Kuala Lumpur timezone
 */
export const getKualaLumpurNow = () => {
    const now = new Date();
    const kualaLumpurTime = new Date(now.toLocaleString('en-US', { timeZone: 'Asia/Kuala_Lumpur' }));
    return kualaLumpurTime;
};

/**
 * Get today's date in Kuala Lumpur timezone as YYYY-MM-DD string
 * @returns {string} Today's date in YYYY-MM-DD format (Kuala Lumpur timezone)
 */
export const getKualaLumpurToday = () => {
    const now = new Date();
    const formatter = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Asia/Kuala_Lumpur',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
    });
    return formatter.format(now);
};
