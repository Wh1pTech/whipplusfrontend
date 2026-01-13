import { createAsyncThunk } from "@reduxjs/toolkit";
import axios from "../../components/api/axios";

// Fetch surcharges with pagination and search
export const fetchSurcharges = createAsyncThunk(
    'surcharge/fetchSurcharges',
    async ({ page = 1, perPage = 15, search = '', showDeleted = false }, { rejectWithValue }) => {
        try {
            let url = `/country-surcharges?page=${page}&per_page=${perPage}`;
            
            if (search.trim()) {
                url += `&search=${encodeURIComponent(search.trim())}`;
            }
            
            const response = await axios.get(url);
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || 'Failed to fetch surcharges');
        }
    }
);

// Fetch available countries (reuse from tax module)
export const fetchAvailableCountries = createAsyncThunk(
    'surcharge/fetchAvailableCountries',
    async (_, { rejectWithValue }) => {
        try {
            const response = await axios.get('/taxes/available-countries');
            return response.data.data || [];
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || 'Failed to fetch available countries');
        }
    }
);

// Create new surcharge
export const createSurcharge = createAsyncThunk(
    'surcharge/createSurcharge',
    async (surchargeData, { rejectWithValue }) => {
        try {
            const response = await axios.post('/country-surcharges', surchargeData);
            return response.data.data || response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || 'Failed to create surcharge');
        }
    }
);

// Update existing surcharge
export const updateSurcharge = createAsyncThunk(
    'surcharge/updateSurcharge',
    async ({ id, surchargeData }, { rejectWithValue }) => {
        try {
            const response = await axios.put(`/country-surcharges/${id}`, surchargeData);
            return response.data.data || response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || 'Failed to update surcharge');
        }
    }
);

// Delete surcharge (soft delete)
export const deleteSurcharge = createAsyncThunk(
    'surcharge/deleteSurcharge',
    async (surchargeId, { rejectWithValue }) => {
        try {
            const response = await axios.delete(`/country-surcharges/${surchargeId}`);
            return { id: surchargeId, response: response.data };
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || 'Failed to delete surcharge');
        }
    }
);

// Force delete surcharge (permanent delete) - Note: backend may not have this endpoint
export const forceDeleteSurcharge = createAsyncThunk(
    'surcharge/forceDeleteSurcharge',
    async (surchargeId, { rejectWithValue }) => {
        try {
            const response = await axios.delete(`/country-surcharges/${surchargeId}/force`);
            return { id: surchargeId, response: response.data };
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || 'Failed to permanently delete surcharge');
        }
    }
);

// Restore deleted surcharge - Note: backend may not have this endpoint
export const restoreSurcharge = createAsyncThunk(
    'surcharge/restoreSurcharge',
    async (surchargeId, { rejectWithValue }) => {
        try {
            const response = await axios.post(`/country-surcharges/${surchargeId}/restore`);
            return response.data.data || response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || 'Failed to restore surcharge');
        }
    }
);

// Bulk delete surcharges - Note: backend may not have this endpoint
export const bulkDeleteSurcharges = createAsyncThunk(
    'surcharge/bulkDeleteSurcharges',
    async (surchargeIds, { rejectWithValue }) => {
        try {
            const response = await axios.post('/country-surcharges/bulk-delete', { ids: surchargeIds });
            return { deletedIds: surchargeIds, response: response.data };
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || 'Failed to delete surcharges');
        }
    }
);

// Bulk restore surcharges - Note: backend may not have this endpoint
export const bulkRestoreSurcharges = createAsyncThunk(
    'surcharge/bulkRestoreSurcharges',
    async (surchargeIds, { rejectWithValue }) => {
        try {
            const response = await axios.post('/country-surcharges/bulk-restore', { ids: surchargeIds });
            return { restoredIds: surchargeIds, response: response.data };
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || 'Failed to restore surcharges');
        }
    }
);

// Get surcharge by ID
export const fetchSurchargeById = createAsyncThunk(
    'surcharge/fetchSurchargeById',
    async (surchargeId, { rejectWithValue }) => {
        try {
            const response = await axios.get(`/country-surcharges/${surchargeId}`);
            return response.data.data || response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || 'Failed to fetch surcharge');
        }
    }
);

// Get surcharge by country code
export const fetchSurchargeByCountryCode = createAsyncThunk(
    'surcharge/fetchSurchargeByCountryCode',
    async (countryCode, { rejectWithValue }) => {
        try {
            const response = await axios.get(`/country-surcharges/country/${countryCode}`);
            return response.data.data || response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || 'Failed to fetch surcharge by country code');
        }
    }
);

// Get active surcharges list
export const fetchActiveSurcharges = createAsyncThunk(
    'surcharge/fetchActiveSurcharges',
    async (_, { rejectWithValue }) => {
        try {
            const response = await axios.get('/country-surcharges/active/list');
            return response.data.data || response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || 'Failed to fetch active surcharges');
        }
    }
);
