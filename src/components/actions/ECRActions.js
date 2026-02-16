/**
 * ECR (Electronic Cash Register) Payment API Actions
 * Handles communication with the ECR payment terminal API via local middleware
 */

const ECR_API_BASE_URL = 'http://localhost:8000';
const DEFAULT_TIMEOUT = process.env.ECR_TIMEOUT || 180000; // 3 minutes

/**
 * Core utility to handle Fetch with timeout and standardized error handling.
 */
const ecrRequest = async (endpoint, options = {}, cb) => {
    const { timeout = DEFAULT_TIMEOUT, ...fetchOptions } = options;

    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), timeout);

    try {
        const response = await fetch(`${ECR_API_BASE_URL}${endpoint}`, {
            ...fetchOptions,
            headers: { 'Content-Type': 'application/json', ...fetchOptions.headers },
            signal: controller.signal,
        });

        clearTimeout(id);
        const data = await response.json();

        if (!response.ok || data.status === 'error') {
            const errorMsg = data.detail || data.error || `ECR Error: ${response.statusText}`;
            return cb(null, { message: errorMsg, data });
        }

        return cb(data, null);
    } catch (err) {
        clearTimeout(id);
        const isTimeout = err.name === 'AbortError';

        const errorResponse = {
            message: isTimeout ? 'Terminal request timed out.' : 'Cannot connect to ECR service.',
            error: err.message,
            timeout: isTimeout
        };

        console.error(`ECR API Error [${endpoint}]:`, err);
        return cb(null, errorResponse);
    }
};

// --- Exported Actions ---

export const processECRPayment = (payload, cb) => {
    const body = JSON.stringify({
        amount: payload.amount,
        txn_id: payload.txn_id || null,
        payment_type: payload.payment_type || 'CARD',
        wallet_key: payload.wallet_key || null
    });

    ecrRequest('/process-payment', { method: 'POST', body }, cb);
};

export const getSelectedPort = (cb) =>
    ecrRequest('/selected-port', { method: 'GET' }, cb);

export const listECRPorts = (cb) =>
    ecrRequest('/ports', { method: 'GET' }, cb);

export const selectECRPort = (payload, cb) =>
    ecrRequest('/select-port', {
        method: 'POST',
        body: JSON.stringify({ port: payload.port })
    }, cb);