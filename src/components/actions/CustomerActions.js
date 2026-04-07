import axios from "../api/axios";
import { toast } from "react-toastify";

/**
 * Helper to handle all API requests consistently.
 * This removes the need for repetitive .then().catch() blocks.
 */
const apiRequest = async (method, url, data = null, options = {}, cb) => {
    try {
        const response = await axios({ method, url, ...data, ...options });

        // Handle success toasts if the backend provides a message
        if (response.data?.message && options.showToast !== false) {
            toast.success(response.data.message);
        }

        return cb ? cb(response.data) : response.data;
    } catch (err) {
        console.error(`Error in API ${url}:`, err);
        return cb ? cb(null, err) : Promise.reject(err);
    }
};

// --- Actions ---

export const createCustomerAction = (payload, cb) =>
    apiRequest('post', '/check-or-create-customer', { data: payload }, {}, cb);

export const deleteCustomerAction = (id, cb) =>
    apiRequest('delete', `/customers/${id}`, {}, { showToast: true }, cb);

export const getCustomerAddressByPhoneAction = (payload, cb) =>
    apiRequest('get', '/customer-addresses-by-phone', { params: payload }, {}, cb);

export const customerProfileAction = (id, cb) =>
    apiRequest('get', `/customers/${id}`, {}, {}, cb);

export const customerAddressSummaryAction = (cb) =>
    apiRequest('get', '/customer-addresses-pending', {}, {}, cb);

export const createCustomerAddressAction = (payload, cb) => {
    if (payload.address_type === "shipping") {
        const formData = new FormData();
        const activeUserId = localStorage.getItem('active_user_id') || "";

        Object.keys(payload).forEach(key => {
            formData.append(key, key === "items" ? JSON.stringify(payload[key]) : payload[key]);
        });

        return apiRequest('post', '/customer-addresses', { data: formData }, {
            headers: { 'Content-Type': 'multipart/form-data', 'X-Branch-Id': activeUserId }
        }, cb);
    }
    return apiRequest('post', '/customer-addresses', { data: payload }, {}, cb);
};

// Invoice Actions
export const sendCustomerInvoiceAction = (payload, cb) =>
    apiRequest('post', '/send-invoice', { data: payload }, { showToast: true }, cb);

export const printOrderInvoiceAction = (payload, cb) =>
    apiRequest('post', '/invoice-html', { data: payload }, { showToast: true }, cb);

export const printOrderThermalInvoiceAction = (payload, cb) =>
    apiRequest('post', '/send-thermal-invoice', { data: payload }, {}, cb);

export const printOrderThermalInvoiceMultiAction = (payload, cb) =>
    apiRequest('post', '/thermal-invoice-multi', { data: payload }, {}, cb);

export const printOrderAirwayInvoiceMultiAction = (payload, cb) =>
    apiRequest('post', '/airway-bill-multi', { data: payload }, {}, cb);

export const printAirwayInvoiceAction = (payload, cb) =>
    apiRequest('post', '/airway-bill-html', { data: payload }, { showToast: true }, cb);

// Logistics & Updates
export const ViewLogisticsCustomersAction = (payload, cb) =>
    apiRequest('get', '/customers', { params: payload }, {}, cb);

export const ViewLogisticsCustomerAction = (id, cb) =>
    apiRequest('get', `/customers/${id}`, {}, {}, cb);

export const updateCustomerTransactionAddressAction = (id, payload, cb) =>
    apiRequest('put', `/customer-addresses/${id}`, { data: payload }, {}, cb);

export const createEinvoiceAction = (payload, cb) =>
    apiRequest('post', '/create-einvoice', { data: payload }, { showToast: true }, cb);