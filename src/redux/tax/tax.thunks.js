import { createAsyncThunk } from "@reduxjs/toolkit";
import axios from "../../components/api/axios";

// Fetch taxes with pagination and search
export const fetchTaxes = createAsyncThunk(
    'tax/fetchTaxes',
    async ({ page = 1, perPage = 15, search = '', showDeleted = false }, { rejectWithValue }) => {
        try {
            const endpoint = showDeleted ? '/taxes/deleted/list' : '/taxes';
            let url = `${endpoint}?page=${page}&per_page=${perPage}`;
            
            if (search.trim()) {
                url += `&search=${encodeURIComponent(search.trim())}`;
            }
            
            const response = await axios.get(url);
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || 'Failed to fetch taxes');
        }
    }
);


// Fetch available countries
export const fetchAvailableCountries = createAsyncThunk(
    'tax/fetchAvailableCountries',
    async (_, { rejectWithValue }) => {
        try {
            const response = await axios.get('/taxes/available-countries');
            return response.data.data || [];
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || 'Failed to fetch available countries');
        }
    }
);

// Create new tax
export const createTax = createAsyncThunk(
    'tax/createTax',
    async (taxData, { rejectWithValue }) => {
        try {
            const response = await axios.post('/taxes', taxData);
            return response.data.data || response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || 'Failed to create tax');
        }
    }
);

// Update existing tax
export const updateTax = createAsyncThunk(
    'tax/updateTax',
    async ({ id, taxData }, { rejectWithValue }) => {
        try {
            const response = await axios.put(`/taxes/${id}`, taxData);
            return response.data.data || response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || 'Failed to update tax');
        }
    }
);

// Delete tax (soft delete)
export const deleteTax = createAsyncThunk(
    'tax/deleteTax',
    async (taxId, { rejectWithValue }) => {
        try {
            const response = await axios.delete(`/taxes/${taxId}`);
            return { id: taxId, response: response.data };
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || 'Failed to delete tax');
        }
    }
);

// Force delete tax (permanent delete)
export const forceDeleteTax = createAsyncThunk(
    'tax/forceDeleteTax',
    async (taxId, { rejectWithValue }) => {
        try {
            const response = await axios.delete(`/taxes/${taxId}/force`);
            return { id: taxId, response: response.data };
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || 'Failed to permanently delete tax');
        }
    }
);

// Restore deleted tax
export const restoreTax = createAsyncThunk(
    'tax/restoreTax',
    async (taxId, { rejectWithValue }) => {
        try {
            const response = await axios.post(`/taxes/${taxId}/restore`);
            return response.data.data || response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || 'Failed to restore tax');
        }
    }
);

// Bulk delete taxes
export const bulkDeleteTaxes = createAsyncThunk(
    'tax/bulkDeleteTaxes',
    async (taxIds, { rejectWithValue }) => {
        try {
            const response = await axios.post('/taxes/bulk-delete', { ids: taxIds });
            return { deletedIds: taxIds, response: response.data };
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || 'Failed to delete taxes');
        }
    }
);

// Bulk restore taxes
export const bulkRestoreTaxes = createAsyncThunk(
    'tax/bulkRestoreTaxes',
    async (taxIds, { rejectWithValue }) => {
        try {
            const response = await axios.post('/taxes/bulk-restore', { ids: taxIds });
            return { restoredIds: taxIds, response: response.data };
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || 'Failed to restore taxes');
        }
    }
);

// Get tax by ID
export const fetchTaxById = createAsyncThunk(
    'tax/fetchTaxById',
    async (taxId, { rejectWithValue }) => {
        try {
            const response = await axios.get(`/taxes/${taxId}`);
            return response.data.data || response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || 'Failed to fetch tax');
        }
    }
);

// Get tax by country code
export const fetchTaxByCountryCode = createAsyncThunk(
    'tax/fetchTaxByCountryCode',
    async (countryCode, { rejectWithValue }) => {
        try {
            const response = await axios.get(`/taxes/country/${countryCode}`);
            return response.data.data || response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || 'Failed to fetch tax by country code');
        }
    }
);

// Get tax by alpha2 country code
export const fetchTaxByAlpha2CountryCode = createAsyncThunk(
    'tax/fetchTaxByAlpha2CountryCode',
    async (alpha2Code, { rejectWithValue }) => {
        try {
            const response = await axios.get(`/taxes/country-alpha2/${alpha2Code}`);
            return response.data.data || response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || 'Failed to fetch tax by alpha2 country code');
        }
    }
);

// Get active taxes list
export const fetchActiveTaxes = createAsyncThunk(
    'tax/fetchActiveTaxes',
    async (_, { rejectWithValue }) => {
        try {
            const response = await axios.get('/taxes/active/list');
            return response.data.data || response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || 'Failed to fetch active taxes');
        }
    }
);


// Calculate tax
export const calculateTax = createAsyncThunk(
    'tax/calculateTax',
    async (data, { rejectWithValue }) => {
        try {
            const response = await axios.post('/taxes/calculate', data);
            return response.data.data || response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || 'Failed to calculate tax');
        }
    }
);

// Calculate tax with rules
export const calculateTaxWithRules = createAsyncThunk(
    'tax/calculateTaxWithRules',
    async (data, { rejectWithValue }) => {
        try {
            const response = await axios.post('/taxes/calculate-with-rules', data);
            return response.data.data || response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || 'Failed to calculate tax with rules');
        }
    }
);
