import { createSlice } from "@reduxjs/toolkit";

const initialState = {
    filters: {
        dateRange: null,
        timeRange: null,
        paymentStatus: "All",
        paymentMethods: [],
        trackingNumber: "",
        customerName: "",
        orderNumber: "",
        storeId: "",
        partnerType: 1
    },
    sorting: {
        field: "created_at",
        order: "desc"
    },
    pagination: {
        page: 1,
        perPage: 20,
        total: 0
    }
};

const reportSlice = createSlice({
    name: 'report',
    initialState,
    reducers: {
        setDateRange: (state, action) => {
            state.filters.dateRange = action.payload;
        },
        setTimeRange: (state, action) => {
            state.filters.timeRange = action.payload;
        },
        setPaymentStatus: (state, action) => {
            state.filters.paymentStatus = action.payload;
        },
        setPaymentMethods: (state, action) => {
            state.filters.paymentMethods = action.payload;
        },
        setTrackingNumber: (state, action) => {
            state.filters.trackingNumber = action.payload;
        },
        setCustomerName: (state, action) => {
            state.filters.customerName = action.payload;
        },
        setOrderNumber: (state, action) => {
            console.log('Setting Order Number in Redux:', action.payload);
            state.filters.orderNumber = action.payload;
            console.log('New Redux State:', state);
        },
        setStoreId: (state, action) => {
            state.filters.storeId = action.payload;
        },
        setPartnerType: (state, action) => {
            state.partnerType = action.payload;
        },
        setSorting: (state, action) => {
            state.sorting = action.payload;
        },
        setPagination: (state, action) => {
            state.pagination = {
                ...state.pagination,
                ...action.payload
            };
        },
        resetFilters: (state) => {
            state.filters = initialState.filters;
        }
    }
});

export const {
    setDateRange,
    setTimeRange,
    setPaymentStatus,
    setPaymentMethods,
    setTrackingNumber,
    setCustomerName,
    setOrderNumber,
    setStoreId,
    setPartnerType,
    setSorting,
    setPagination,
    resetFilters
} = reportSlice.actions;

export const reportReducer = reportSlice.reducer; 