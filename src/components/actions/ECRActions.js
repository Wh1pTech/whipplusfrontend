/**
 * ECR (Electronic Cash Register) Payment API Actions
 * Handles communication with the ECR payment terminal API
 */

const ECR_API_BASE_URL = 'http://localhost:8000';
const ECR_API_TIMEOUT = 180000; // 3 minutes in milliseconds

/**
 * Process payment through ECR terminal
 * @param {Object} payload - Payment payload
 * @param {number} payload.amount - Payment amount in currency units (e.g., 1.00 for RM 1.00)
 * @param {string|null} payload.txn_id - Optional transaction ID
 * @param {Function} cb - Callback function (response, error)
 */
export const processECRPayment = (payload, cb) => {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), ECR_API_TIMEOUT);

    fetch(`${ECR_API_BASE_URL}/process-payment`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            amount: payload.amount,
            txn_id: payload.txn_id || null,
            payment_type: payload.payment_type || 'CARD',
            wallet_key: payload.wallet_key || null
        }),
        signal: controller.signal
    })
        .then(async (response) => {
            clearTimeout(timeoutId);
            const data = await response.json();

            if (response.ok && data.status === 'success') {
                return cb(data, null);
            } else {
                const errorMessage = data.detail || data.error || 'Failed to process payment via terminal';
                return cb(null, { message: errorMessage, data });
            }
        })
        .catch((error) => {
            clearTimeout(timeoutId);

            if (error.name === 'AbortError') {
                return cb(null, {
                    message: 'Payment request timed out. Please try again.',
                    timeout: true
                });
            }

            console.error('ECR Payment Error:', error);
            return cb(null, {
                message: 'Failed to connect to payment terminal. Please check terminal connection.',
                error: error.message
            });
        });
};

/**
 * Get selected port from ECR API
 * @param {Function} cb - Callback function (response, error)
 */
export const getSelectedPort = (cb) => {
    try {
        fetch(`${ECR_API_BASE_URL}/selected-port`)
            .then(async (response) => {
                try {
                    const data = await response.json();
                    if (response.ok) {
                        try {
                            return cb(data, null);
                        } catch (cbError) {
                            console.error('Error in getSelectedPort callback:', cbError);
                        }
                    } else {
                        try {
                            return cb(null, { message: 'Failed to get selected port', data });
                        } catch (cbError) {
                            console.error('Error in getSelectedPort callback:', cbError);
                        }
                    }
                } catch (jsonError) {
                    // Response is not valid JSON
                    try {
                        return cb(null, { message: 'Failed to parse response from ECR API', error: jsonError.message });
                    } catch (cbError) {
                        console.error('Error in getSelectedPort callback:', cbError);
                    }
                }
            })
            .catch((error) => {
                console.error('Get Selected Port Error:', error);
                try {
                    return cb(null, { message: 'Failed to connect to ECR API. Please check if the ECR service is running.', error: error.message });
                } catch (cbError) {
                    console.error('Error in getSelectedPort callback:', cbError);
                }
            });
    } catch (error) {
        // Catch any synchronous errors
        console.error('Get Selected Port Synchronous Error:', error);
        try {
            return cb(null, { message: 'Failed to connect to ECR API. Please check if the ECR service is running.', error: error.message });
        } catch (cbError) {
            console.error('Error in getSelectedPort callback:', cbError);
        }
    }
};

/**
 * List available ports from ECR API
 * @param {Function} cb - Callback function (response, error)
 */
export const listECRPorts = (cb) => {
    fetch(`${ECR_API_BASE_URL}/ports`)
        .then(async (response) => {
            const data = await response.json();
            if (response.ok && data.status === 'success') {
                return cb(data, null);
            } else {
                return cb(null, { message: 'Failed to list ports', data });
            }
        })
        .catch((error) => {
            console.error('List Ports Error:', error);
            return cb(null, { message: 'Failed to connect to ECR API', error: error.message });
        });
};

/**
 * Select and test a port
 * @param {Object} payload - Port selection payload
 * @param {string} payload.port - Serial port device path
 * @param {Function} cb - Callback function (response, error)
 */
export const selectECRPort = (payload, cb) => {
    fetch(`${ECR_API_BASE_URL}/select-port`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ port: payload.port })
    })
        .then(async (response) => {
            const data = await response.json();
            if (response.ok && data.status === 'success') {
                return cb(data, null);
            } else {
                const errorMessage = data.detail || data.error || 'Failed to select port';
                return cb(null, { message: errorMessage, data });
            }
        })
        .catch((error) => {
            console.error('Select Port Error:', error);
            return cb(null, { message: 'Failed to connect to ECR API', error: error.message });
        });
};
