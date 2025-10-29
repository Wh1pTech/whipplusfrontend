import { createSlice } from "@reduxjs/toolkit";

const initialState = {
    products: [],
    loading: false,
    error: null,
    pagination: {
        currentPage: 1,
        totalPages: 1,
        totalItems: 0,
        perPage: 10
    },
    filters: {
        search: '',
        category: '',
        status: '',
        sortBy: 'id',
        sortOrder: 'desc'
    }
};

const productsSlice = createSlice({
    name: 'products',
    initialState,
    reducers: {
        // Loading states
        setLoading: (state, action) => {
            console.log('🔄 setLoading reducer called:', { 
                payload: action.payload, 
                currentLoading: state.loading 
            });
            state.loading = action.payload;
        },
        
        // Products data
        setProducts: (state, action) => {
            console.log('📦 setProducts reducer called:', {
                payload: action.payload,
                productsCount: action.payload.data?.length || 0,
                meta: action.payload.meta,
                currentProductsCount: state.products.length
            });
            
            state.products = action.payload.data || [];
            state.pagination = {
                currentPage: action.payload.meta?.current_page || 1,
                totalPages: action.payload.meta?.last_page || 1,
                totalItems: action.payload.meta?.total || 0,
                perPage: action.payload.meta?.per_page || 10
            };
            state.loading = false;
            state.error = null;
            
            console.log('📦 setProducts state updated:', {
                productsCount: state.products.length,
                pagination: state.pagination,
                loading: state.loading
            });
        },
        
        // Error handling
        setError: (state, action) => {
            console.log('❌ setError reducer called:', {
                payload: action.payload,
                currentError: state.error
            });
            state.error = action.payload;
            state.loading = false;
        },
        
        // Clear error
        clearError: (state) => {
            state.error = null;
        },
        
        // Filters
        setFilters: (state, action) => {
            state.filters = { ...state.filters, ...action.payload };
        },
        
        // Reset filters
        resetFilters: (state) => {
            state.filters = initialState.filters;
        },
        
        // Pagination
        setPagination: (state, action) => {
            state.pagination = { ...state.pagination, ...action.payload };
        },
        
        // Add new product
        addProduct: (state, action) => {
            state.products.unshift(action.payload);
        },
        
        // Update product
        updateProduct: (state, action) => {
            const index = state.products.findIndex(product => product.id === action.payload.id);
            if (index !== -1) {
                state.products[index] = action.payload;
            }
        },
        
        // Delete product
        deleteProduct: (state, action) => {
            state.products = state.products.filter(product => product.id !== action.payload);
        },
        
        // Reset state
        resetProducts: (state) => {
            return initialState;
        }
    }
});

export const {
    setLoading,
    setProducts,
    setError,
    clearError,
    setFilters,
    resetFilters,
    setPagination,
    addProduct,
    updateProduct,
    deleteProduct,
    resetProducts
} = productsSlice.actions;

export default productsSlice.reducer;
