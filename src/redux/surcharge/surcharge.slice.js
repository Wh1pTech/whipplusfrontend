import { createSlice } from "@reduxjs/toolkit";
import {
    fetchSurcharges,
    fetchAvailableCountries,
    createSurcharge,
    updateSurcharge,
    deleteSurcharge,
    forceDeleteSurcharge,
    restoreSurcharge,
    bulkDeleteSurcharges,
    bulkRestoreSurcharges
} from './surcharge.thunks';

const initialState = {
    // Surcharge data
    surcharges: [],
    deletedSurcharges: [],
    availableCountries: [],
    
    // Pagination
    pagination: {
        currentPage: 1,
        perPage: 15,
        total: 0,
        lastPage: 1
    },
    
    // UI state
    loading: false,
    searching: false,
    showDeleted: false,
    searchQuery: '',
    selectedSurcharges: [],
    
    // Modal state
    showModal: false,
    modalMode: 'add', // 'add' or 'edit'
    editingSurcharge: null,
    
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
        country_code: '',
        surcharge: '',
        description: '',
        is_active: true
    },
    
    // Error handling
    error: null
};

const surchargeSlice = createSlice({
    name: 'surcharge',
    initialState,
    reducers: {
        // Loading states
        setLoading: (state, action) => {
            state.loading = action.payload;
        },
        
        // Surcharge data management
        setSurcharges: (state, action) => {
            state.surcharges = action.payload;
        },
        setDeletedSurcharges: (state, action) => {
            state.deletedSurcharges = action.payload;
        },
        setAvailableCountries: (state, action) => {
            state.availableCountries = action.payload;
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
        setShowDeleted: (state, action) => {
            state.showDeleted = action.payload;
        },
        setSearchQuery: (state, action) => {
            state.searchQuery = action.payload;
        },
        setSelectedSurcharges: (state, action) => {
            state.selectedSurcharges = action.payload;
        },
        toggleSurchargeSelection: (state, action) => {
            const surcharge = action.payload;
            const isSelected = state.selectedSurcharges.some(s => s.id === surcharge.id);
            if (isSelected) {
                state.selectedSurcharges = state.selectedSurcharges.filter(s => s.id !== surcharge.id);
            } else {
                state.selectedSurcharges = [...state.selectedSurcharges, surcharge];
            }
        },
        clearSelectedSurcharges: (state) => {
            state.selectedSurcharges = [];
        },
        
        // Modal management
        setShowModal: (state, action) => {
            state.showModal = action.payload;
        },
        setModalMode: (state, action) => {
            state.modalMode = action.payload;
        },
        setEditingSurcharge: (state, action) => {
            state.editingSurcharge = action.payload;
        },
        openAddModal: (state) => {
            state.showModal = true;
            state.modalMode = 'add';
            state.editingSurcharge = null;
            state.formData = { ...initialState.formData };
        },
        openEditModal: (state, action) => {
            const surcharge = action.payload;
            state.showModal = true;
            state.modalMode = 'edit';
            state.editingSurcharge = surcharge;
            state.formData = {
                country_code: surcharge.country_code,
                surcharge: surcharge.surcharge,
                description: surcharge.description || '',
                is_active: surcharge.is_active
            };
        },
        closeModal: (state) => {
            state.showModal = false;
            state.editingSurcharge = null;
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
        
        // Reset state
        resetSurchargeState: () => initialState
    },
    extraReducers: (builder) => {
        builder
            // Fetch surcharges
            .addCase(fetchSurcharges.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchSurcharges.fulfilled, (state, action) => {
                state.loading = false;
                const surcharges = action.payload.surcharges || action.payload.data || action.payload || [];
                
                // Update the appropriate array based on showDeleted state
                if (state.showDeleted) {
                    state.deletedSurcharges = surcharges;
                } else {
                    state.surcharges = surcharges;
                }
                
                state.pagination = {
                    currentPage: action.payload.current_page || action.payload.page || 1,
                    perPage: action.payload.per_page || state.pagination.perPage,
                    total: action.payload.total || 0,
                    lastPage: action.payload.last_page || action.payload.total_pages || 1
                };
            })
            .addCase(fetchSurcharges.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            
            // Fetch available countries
            .addCase(fetchAvailableCountries.fulfilled, (state, action) => {
                state.availableCountries = action.payload;
            })
            .addCase(fetchAvailableCountries.rejected, (state, action) => {
                state.error = action.payload;
            })
            
            // Create surcharge
            .addCase(createSurcharge.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(createSurcharge.fulfilled, (state, action) => {
                state.loading = false;
                state.surcharges.unshift(action.payload);
                state.pagination.total += 1;
                state.showModal = false;
                state.formData = { ...initialState.formData };
            })
            .addCase(createSurcharge.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            
            // Update surcharge
            .addCase(updateSurcharge.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(updateSurcharge.fulfilled, (state, action) => {
                state.loading = false;
                const updatedSurcharge = action.payload;
                const index = state.surcharges.findIndex(s => s.id === updatedSurcharge.id);
                if (index !== -1) {
                    state.surcharges[index] = updatedSurcharge;
                }
                state.showModal = false;
                state.editingSurcharge = null;
                state.formData = { ...initialState.formData };
            })
            .addCase(updateSurcharge.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            
            // Delete surcharge
            .addCase(deleteSurcharge.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(deleteSurcharge.fulfilled, (state, action) => {
                state.loading = false;
                const surchargeId = action.payload.id;
                state.surcharges = state.surcharges.filter(s => s.id !== surchargeId);
                state.pagination.total = Math.max(0, state.pagination.total - 1);
            })
            .addCase(deleteSurcharge.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            
            // Force delete surcharge
            .addCase(forceDeleteSurcharge.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(forceDeleteSurcharge.fulfilled, (state, action) => {
                state.loading = false;
                const surchargeId = action.payload.id;
                state.deletedSurcharges = state.deletedSurcharges.filter(s => s.id !== surchargeId);
            })
            .addCase(forceDeleteSurcharge.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            
            // Restore surcharge
            .addCase(restoreSurcharge.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(restoreSurcharge.fulfilled, (state, action) => {
                state.loading = false;
                const restoredSurcharge = action.payload;
                state.surcharges.unshift(restoredSurcharge);
                state.deletedSurcharges = state.deletedSurcharges.filter(s => s.id !== restoredSurcharge.id);
                state.pagination.total += 1;
            })
            .addCase(restoreSurcharge.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            
            // Bulk delete surcharges
            .addCase(bulkDeleteSurcharges.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(bulkDeleteSurcharges.fulfilled, (state, action) => {
                state.loading = false;
                const deletedIds = action.payload.deletedIds;
                state.surcharges = state.surcharges.filter(s => !deletedIds.includes(s.id));
                state.pagination.total = Math.max(0, state.pagination.total - deletedIds.length);
                state.selectedSurcharges = [];
            })
            .addCase(bulkDeleteSurcharges.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            
            // Bulk restore surcharges
            .addCase(bulkRestoreSurcharges.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(bulkRestoreSurcharges.fulfilled, (state, action) => {
                state.loading = false;
                const restoredIds = action.payload.restoredIds;
                const restoredSurcharges = state.deletedSurcharges.filter(s => restoredIds.includes(s.id));
                state.surcharges = [...restoredSurcharges, ...state.surcharges];
                state.deletedSurcharges = state.deletedSurcharges.filter(s => !restoredIds.includes(s.id));
                state.pagination.total += restoredSurcharges.length;
                state.selectedSurcharges = [];
            })
            .addCase(bulkRestoreSurcharges.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
    }
});

export const {
    // Loading states
    setLoading,
    
    // Surcharge data management
    setSurcharges,
    setDeletedSurcharges,
    setAvailableCountries,
    
    // Pagination management
    setPagination,
    resetPagination,
    
    // UI state management
    setShowDeleted,
    setSearchQuery,
    setSelectedSurcharges,
    toggleSurchargeSelection,
    clearSelectedSurcharges,
    
    // Modal management
    setShowModal,
    setModalMode,
    setEditingSurcharge,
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
    
    // Reset state
    resetSurchargeState
} = surchargeSlice.actions;

export const surchargeReducer = surchargeSlice.reducer;
