/**
 * Device ID Utility
 * Manages admin-set device_id and generates unique device fingerprint
 */

/**
 * Generate a unique device fingerprint based on browser/device characteristics
 * This is used to identify unique physical devices
 * @returns {string} Device fingerprint
 */
function generateDeviceFingerprint() {
    // Use existing fingerprint if available
    let fingerprint = localStorage.getItem('device_fingerprint');
    
    if (!fingerprint) {
        // Generate fingerprint from browser/device characteristics
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        ctx.textBaseline = 'top';
        ctx.font = '14px Arial';
        ctx.fillText('Device fingerprint', 2, 2);
        
        const fingerprintData = [
            navigator.userAgent,
            navigator.language,
            screen.width + 'x' + screen.height,
            new Date().getTimezoneOffset(),
            canvas.toDataURL(),
            navigator.hardwareConcurrency || 'unknown',
            navigator.platform
        ].join('|');
        
        // Create hash-like fingerprint
        fingerprint = btoa(fingerprintData).substring(0, 64);
        localStorage.setItem('device_fingerprint', fingerprint);
    }
    
    return fingerprint;
}

/**
 * Get device fingerprint (unique per physical device)
 * @returns {string} Device fingerprint
 */
export function getDeviceFingerprint() {
    return generateDeviceFingerprint();
}

/**
 * Get admin-set device ID from localStorage
 * This is set by backend after successful login (if device was registered)
 * @returns {string|null} Device ID or null if not set
 */
export function getDeviceId() {
    return localStorage.getItem('device_id');
}

/**
 * Set device ID (called by backend after login if device was registered)
 * @param {string} deviceId - Admin-set device ID
 */
export function setDeviceId(deviceId) {
    if (deviceId) {
        localStorage.setItem('device_id', deviceId);
    } else {
        // If null, remove device_id (device limit reached)
        localStorage.removeItem('device_id');
    }
}

/**
 * Clear device ID from localStorage
 */
export function clearDeviceId() {
    localStorage.removeItem('device_id');
}

/**
 * Check if device ID is set (for attendance validation)
 * @returns {boolean} True if device ID is set
 */
export function hasDeviceId() {
    return !!localStorage.getItem('device_id');
}

