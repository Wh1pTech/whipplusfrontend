import { createSlice } from "@reduxjs/toolkit";
import {
    fetchColdChainRates,
    fetchColdChainRateById,
    createColdChainRate,
    updateColdChainRate,
    deleteColdChainRate,
    bulkDeleteColdChainRates
} from './coldChain.thunks';

const initialState = {
    // Cold chain rate data
    rates: [],
    currentRate: null,
    
    // Pagination
    pagination: {
        currentPage: 1,
        perPage: 15,
        total: 0,
        lastPage: 1
    },
    
    // UI state
    loading: false,
    loadingRate: false,
    searching: false,
    searchQuery: '',
    selectedRates: [],
    
    // Modal state
    showModal: false,
    modalMode: 'add', // 'add' or 'edit'
    editingRate: null,
    
    // Confirmation modal state
    showConfirmModal: false,
    confirmModalData: {
        title: '',
        message: '',
        confirmText: 'Confirm',
        cancelText: 'Cancel',
        onConfirm: null,
        type: 'danger'
    },
    
    // Form state
    formData: {
        country: '',
        max_weight: '',
        rate_kv: '',
        rate_nkv: ''
    },
    
    // Error handling
    error: null
};

const coldChainSlice = createSlice({
    name: 'coldChain',
    initialState,
    reducers: {
        // Loading states
        setLoading: (state, action) => {
            state.loading = action.payload;
        },
        setLoadingRate: (state, action) => {
            state.loadingRate = action.payload;
        },
        
        // Rate data management
        setRates: (state, action) => {
            state.rates = action.payload;
        },
        setCurrentRate: (state, action) => {
            state.currentRate = action.payload;
        },
        clearCurrentRate: (state) => {
            state.currentRate = null;
        },
        
        // Pagination management
        setPagination: (state, action) => {
            state.pagination = {
                ...state.pagination,
                ...action.payload
            };
        },
        resetPagination: (state) => {
            state.pagination = {
                ...initialState.pagination,
                perPage: state.pagination.perPage // Keep current perPage setting
            };
        },
        
        // UI state management
        setSearchQuery: (state, action) => {
            state.searchQuery = action.payload;
        },
        setSelectedRates: (state, action) => {
            state.selectedRates = action.payload;
        },
        toggleRateSelection: (state, action) => {
            const rate = action.payload;
            const isSelected = state.selectedRates.some(r => r.id === rate.id);
            if (isSelected) {
                state.selectedRates = state.selectedRates.filter(r => r.id !== rate.id);
            } else {
                state.selectedRates = [...state.selectedRates, rate];
            }
        },
        clearSelectedRates: (state) => {
            state.selectedRates = [];
        },
        
        // Modal management
        setShowModal: (state, action) => {
            state.showModal = action.payload;
        },
        setModalMode: (state, action) => {
            state.modalMode = action.payload;
        },
        setEditingRate: (state, action) => {
            state.editingRate = action.payload;
        },
        openAddModal: (state) => {
            state.showModal = true;
            state.modalMode = 'add';
            state.editingRate = null;
            state.formData = { ...initialState.formData };
        },
        openEditModal: (state, action) => {
            const rate = action.payload;
            state.showModal = true;
            state.modalMode = 'edit';
            state.editingRate = rate;
            state.formData = {
                country: rate.country || '',
                max_weight: rate.max_weight || '',
                rate_kv: rate.rate_kv || '',
                rate_nkv: rate.rate_nkv || ''
            };
        },
        closeModal: (state) => {
            state.showModal = false;
            state.editingRate = null;
            state.formData = { ...initialState.formData };
        },
        
        // Confirmation modal management
        setShowConfirmModal: (state, action) => {
            state.showConfirmModal = action.payload;
        },
        setConfirmModalData: (state, action) => {
            state.confirmModalData = {
                ...state.confirmModalData,
                ...action.payload
            };
        },
        openConfirmModal: (state, action) => {
            const { title, message, onConfirm, type = 'danger', confirmText = 'Confirm', cancelText = 'Cancel' } = action.payload;
            state.showConfirmModal = true;
            state.confirmModalData = {
                title,
                message,
                confirmText,
                cancelText,
                onConfirm,
                type
            };
        },
        closeConfirmModal: (state) => {
            state.showConfirmModal = false;
            state.confirmModalData = { ...initialState.confirmModalData };
        },
        
        // Form data management
        setFormData: (state, action) => {
            state.formData = {
                ...state.formData,
                ...action.payload
            };
        },
        resetFormData: (state) => {
            state.formData = { ...initialState.formData };
        },
        
        // Error management
        setError: (state, action) => {
            state.error = action.payload;
        },
        clearError: (state) => {
            state.error = null;
        },
        
        // Rate operations (optimistic updates)
        addRate: (state, action) => {
            state.rates.unshift(action.payload);
            state.pagination.total += 1;
        },
        updateRateOptimistic: (state, action) => {
            const updatedRate = action.payload;
            const index = state.rates.findIndex(rate => rate.id === updatedRate.id);
            if (index !== -1) {
                state.rates[index] = updatedRate;
            }
        },
        removeRateOptimistic: (state, action) => {
            const rateId = action.payload;
            state.rates = state.rates.filter(rate => rate.id !== rateId);
            state.pagination.total = Math.max(0, state.pagination.total - 1);
        },
        
        // Bulk operations
        bulkRemoveRatesOptimistic: (state, action) => {
            const removedIds = action.payload;
            state.rates = state.rates.filter(rate => !removedIds.includes(rate.id));
            state.pagination.total = Math.max(0, state.pagination.total - removedIds.length);
            state.selectedRates = [];
        },
        
        // Reset state
        resetColdChainState: () => initialState
    },
    extraReducers: (builder) => {
        builder
            // Fetch cold chain rates
            .addCase(fetchColdChainRates.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchColdChainRates.fulfilled, (state, action) => {
                state.loading = false;
                const rates = action.payload.rates || action.payload.data || action.payload || [];
                state.rates = rates;
                
                state.pagination = {
                    currentPage: action.payload.current_page || action.payload.page || 1,
                    perPage: action.payload.per_page || state.pagination.perPage,
                    total: action.payload.total || 0,
                    lastPage: action.payload.last_page || action.payload.total_pages || 1
                };
            })
            .addCase(fetchColdChainRates.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            
            // Fetch cold chain rate by ID
            .addCase(fetchColdChainRateById.pending, (state) => {
                state.loadingRate = true;
                state.error = null;
            })
            .addCase(fetchColdChainRateById.fulfilled, (state, action) => {
                state.loadingRate = false;
                state.currentRate = action.payload;
            })
            .addCase(fetchColdChainRateById.rejected, (state, action) => {
                state.loadingRate = false;
                state.error = action.payload;
            })
            
            // Create cold chain rate
            .addCase(createColdChainRate.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(createColdChainRate.fulfilled, (state, action) => {
                state.loading = false;
                state.rates.unshift(action.payload);
                state.pagination.total += 1;
                state.showModal = false;
                state.formData = { ...initialState.formData };
            })
            .addCase(createColdChainRate.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            
            // Update cold chain rate
            .addCase(updateColdChainRate.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(updateColdChainRate.fulfilled, (state, action) => {
                state.loading = false;
                const updatedRate = action.payload;
                const index = state.rates.findIndex(rate => rate.id === updatedRate.id);
                if (index !== -1) {
                    state.rates[index] = updatedRate;
                }
                // Update current rate if it's the same one
                if (state.currentRate && state.currentRate.id === updatedRate.id) {
                    state.currentRate = updatedRate;
                }
                state.showModal = false;
                state.editingRate = null;
                state.formData = { ...initialState.formData };
            })
            .addCase(updateColdChainRate.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            
            // Delete cold chain rate
            .addCase(deleteColdChainRate.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(deleteColdChainRate.fulfilled, (state, action) => {
                state.loading = false;
                const rateId = action.payload.id;
                state.rates = state.rates.filter(rate => rate.id !== rateId);
                state.pagination.total = Math.max(0, state.pagination.total - 1);
                // Clear current rate if it's the deleted one
                if (state.currentRate && state.currentRate.id === rateId) {
                    state.currentRate = null;
                }
            })
            .addCase(deleteColdChainRate.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            
            // Bulk delete cold chain rates
            .addCase(bulkDeleteColdChainRates.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(bulkDeleteColdChainRates.fulfilled, (state, action) => {
                state.loading = false;
                const deletedIds = action.payload.deletedIds;
                state.rates = state.rates.filter(rate => !deletedIds.includes(rate.id));
                state.pagination.total = Math.max(0, state.pagination.total - deletedIds.length);
                state.selectedRates = [];
                // Clear current rate if it's in the deleted ones
                if (state.currentRate && deletedIds.includes(state.currentRate.id)) {
                    state.currentRate = null;
                }
            })
            .addCase(bulkDeleteColdChainRates.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
    }
});

export const {
    // Loading states
    setLoading,
    setLoadingRate,
    
    // Rate data management
    setRates,
    setCurrentRate,
    clearCurrentRate,
    
    // Pagination management
    setPagination,
    resetPagination,
    
    // UI state management
    setSearchQuery,
    setSelectedRates,
    toggleRateSelection,
    clearSelectedRates,
    
    // Modal management
    setShowModal,
    setModalMode,
    setEditingRate,
    openAddModal,
    openEditModal,
    closeModal,
    
    // Confirmation modal management
    setShowConfirmModal,
    setConfirmModalData,
    openConfirmModal,
    closeConfirmModal,
    
    // Form data management
    setFormData,
    resetFormData,
    
    // Error management
    setError,
    clearError,
    
    // Rate operations
    addRate,
    updateRateOptimistic,
    removeRateOptimistic,
    
    // Bulk operations
    bulkRemoveRatesOptimistic,
    
    // Reset state
    resetColdChainState
} = coldChainSlice.actions;

export const coldChainReducer = coldChainSlice.reducer;
