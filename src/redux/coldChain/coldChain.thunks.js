import { createAsyncThunk } from "@reduxjs/toolkit";
import axios from "../../components/api/axios";

// Fetch cold chain rates with pagination and search
export const fetchColdChainRates = createAsyncThunk(
    'coldChain/fetchColdChainRates',
    async ({ page = 1, perPage = 15, search = '' }, { rejectWithValue }) => {
        try {
            let url = `/cold-chain-rates?page=${page}&per_page=${perPage}`;
            
            if (search.trim()) {
                url += `&search=${encodeURIComponent(search.trim())}`;
            }
            
            const response = await axios.get(url);
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || 'Failed to fetch cold chain rates');
        }
    }
);

// Fetch cold chain rate by ID
export const fetchColdChainRateById = createAsyncThunk(
    'coldChain/fetchColdChainRateById',
    async (rateId, { rejectWithValue }) => {
        try {
            const response = await axios.get(`/cold-chain-rates/${rateId}`);
            return response.data || response;
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || 'Failed to fetch cold chain rate');
        }
    }
);

// Create new cold chain rate
export const createColdChainRate = createAsyncThunk(
    'coldChain/createColdChainRate',
    async (rateData, { rejectWithValue }) => {
        try {
            const response = await axios.post('/cold-chain-rates', rateData);
            return response.data.rate || response.rate;
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || 'Failed to create cold chain rate');
        }
    }
);

// Update existing cold chain rate
export const updateColdChainRate = createAsyncThunk(
    'coldChain/updateColdChainRate',
    async ({ id, rateData }, { rejectWithValue }) => {
        try {
            const response = await axios.put(`/cold-chain-rates/${id}`, rateData);
            return response.data.rate || response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || 'Failed to update cold chain rate');
        }
    }
);

// Delete cold chain rate
export const deleteColdChainRate = createAsyncThunk(
    'coldChain/deleteColdChainRate',
    async (rateId, { rejectWithValue }) => {
        try {
            const response = await axios.delete(`/cold-chain-rates/${rateId}`);
            return { id: rateId, response: response.data };
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || 'Failed to delete cold chain rate');
        }
    }
);

// Bulk delete cold chain rates
export const bulkDeleteColdChainRates = createAsyncThunk(
    'coldChain/bulkDeleteColdChainRates',
    async (rateIds, { rejectWithValue }) => {
        try {
            const response = await axios.post('/cold-chain-rates/bulk-delete', { ids: rateIds });
            return { deletedIds: rateIds, response: response.data };
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || 'Failed to delete cold chain rates');
        }
    }
);

// Get cold chain rates by country
export const fetchColdChainRatesByCountry = createAsyncThunk(
    'coldChain/fetchColdChainRatesByCountry',
    async (country, { rejectWithValue }) => {
        try {
            const response = await axios.get(`/cold-chain-rates/country/${country}`);
            return response.data.data || response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || 'Failed to fetch cold chain rates by country');
        }
    }
);

// Get available countries for cold chain rates
export const fetchAvailableCountries = createAsyncThunk(
    'coldChain/fetchAvailableCountries',
    async (_, { rejectWithValue }) => {
        try {
            const response = await axios.get('/cold-chain-rates/available-countries');
            return response.data.data || [];
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || 'Failed to fetch available countries');
        }
    }
);

// Calculate cold chain shipping cost
export const calculateColdChainShipping = createAsyncThunk(
    'coldChain/calculateColdChainShipping',
    async (data, { rejectWithValue }) => {
        try {
            const response = await axios.post('/cold-chain-rates/calculate', data);
            return response.data.data || response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || 'Failed to calculate cold chain shipping cost');
        }
    }
);
