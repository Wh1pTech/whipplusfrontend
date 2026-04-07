import { createSlice } from "@reduxjs/toolkit";
import {
    fetchTaxes,
    fetchAvailableCountries,
    createTax,
    updateTax,
    deleteTax,
    forceDeleteTax,
    restoreTax,
    bulkDeleteTaxes,
    bulkRestoreTaxes
} from './tax.thunks';

const initialState = {
    // Tax data
    taxes: [],
    deletedTaxes: [],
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
    selectedTaxes: [],
    
    // Modal state
    showModal: false,
    modalMode: 'add', // 'add' or 'edit'
    editingTax: null,
    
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
        country_name: '',
        tax_percentage: '',
        tax_name: '',
        description: '',
        is_active: true,
        rule_type: '',
        threshold_value: '',
        custom_duties_percentage: '',
        custom_duties_threshold: ''
    },
    
    // Error handling
    error: null
};

const taxSlice = createSlice({
    name: 'tax',
    initialState,
    reducers: {
        // Loading states
        setLoading: (state, action) => {
            state.loading = action.payload;
        },
        
        // Tax data management
        setTaxes: (state, action) => {
            state.taxes = action.payload;
        },
        setDeletedTaxes: (state, action) => {
            state.deletedTaxes = action.payload;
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
        setSelectedTaxes: (state, action) => {
            state.selectedTaxes = action.payload;
        },
        toggleTaxSelection: (state, action) => {
            const tax = action.payload;
            const isSelected = state.selectedTaxes.some(t => t.id === tax.id);
            if (isSelected) {
                state.selectedTaxes = state.selectedTaxes.filter(t => t.id !== tax.id);
            } else {
                state.selectedTaxes = [...state.selectedTaxes, tax];
            }
        },
        clearSelectedTaxes: (state) => {
            state.selectedTaxes = [];
        },
        
        // Modal management
        setShowModal: (state, action) => {
            state.showModal = action.payload;
        },
        setModalMode: (state, action) => {
            state.modalMode = action.payload;
        },
        setEditingTax: (state, action) => {
            state.editingTax = action.payload;
        },
        openAddModal: (state) => {
            state.showModal = true;
            state.modalMode = 'add';
            state.editingTax = null;
            state.formData = { ...initialState.formData };
        },
        openEditModal: (state, action) => {
            const tax = action.payload;
            console.log('*******tax', tax);
            state.showModal = true;
            state.modalMode = 'edit';
            state.editingTax = tax;
            state.formData = {
                country_code: tax.country_code,
                country_name: tax.country_name,
                tax_percentage: tax.tax_percentage || '',
                tax_name: tax.tax_name || '',
                description: tax.description || '',
                is_active: tax.is_active,
                rule_type: tax.rule_type || '',
                threshold_value: tax.threshold_value || '',
                custom_duties_percentage: tax.custom_duties_percentage !== null && tax.custom_duties_percentage !== undefined ? tax.custom_duties_percentage : '',
                custom_duties_threshold: tax.custom_duties_threshold !== null && tax.custom_duties_threshold !== undefined ? tax.custom_duties_threshold : ''
            };
        },
        closeModal: (state) => {
            state.showModal = false;
            state.editingTax = null;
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
        
        // Tax operations (optimistic updates)
        addTax: (state, action) => {
            state.taxes.unshift(action.payload);
            state.pagination.total += 1;
        },
        updateTaxOptimistic: (state, action) => {
            const updatedTax = action.payload;
            const index = state.taxes.findIndex(tax => tax.id === updatedTax.id);
            if (index !== -1) {
                state.taxes[index] = updatedTax;
            }
        },
        removeTaxOptimistic: (state, action) => {
            const taxId = action.payload;
            state.taxes = state.taxes.filter(tax => tax.id !== taxId);
            state.pagination.total = Math.max(0, state.pagination.total - 1);
        },
        removeDeletedTax: (state, action) => {
            const taxId = action.payload;
            state.deletedTaxes = state.deletedTaxes.filter(tax => tax.id !== taxId);
        },
        restoreTaxOptimistic: (state, action) => {
            const restoredTax = action.payload;
            state.taxes.unshift(restoredTax);
            state.deletedTaxes = state.deletedTaxes.filter(tax => tax.id !== restoredTax.id);
            state.pagination.total += 1;
        },
        
        // Bulk operations
        bulkRemoveTaxesOptimistic: (state, action) => {
            const removedIds = action.payload;
            state.taxes = state.taxes.filter(tax => !removedIds.includes(tax.id));
            state.pagination.total = Math.max(0, state.pagination.total - removedIds.length);
            state.selectedTaxes = [];
        },
        bulkRestoreTaxesOptimistic: (state, action) => {
            const restoredTaxes = action.payload;
            state.taxes = [...restoredTaxes, ...state.taxes];
            const restoredIds = restoredTaxes.map(tax => tax.id);
            state.deletedTaxes = state.deletedTaxes.filter(tax => !restoredIds.includes(tax.id));
            state.pagination.total += restoredTaxes.length;
            state.selectedTaxes = [];
        },
        
        // Reset state
        resetTaxState: () => initialState
    },
    extraReducers: (builder) => {
        builder
            // Fetch taxes
            .addCase(fetchTaxes.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchTaxes.fulfilled, (state, action) => {
                state.loading = false;
                const taxes = action.payload.taxes || action.payload.data || action.payload || [];
                
                // Update the appropriate array based on showDeleted state
                if (state.showDeleted) {
                    state.deletedTaxes = taxes;
                } else {
                    state.taxes = taxes;
                }
                
                state.pagination = {
                    currentPage: action.payload.current_page || action.payload.page || 1,
                    perPage: action.payload.per_page || state.pagination.perPage,
                    total: action.payload.total || 0,
                    lastPage: action.payload.last_page || action.payload.total_pages || 1
                };
            })
            .addCase(fetchTaxes.rejected, (state, action) => {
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
            
            // Create tax
            .addCase(createTax.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(createTax.fulfilled, (state, action) => {
                state.loading = false;
                state.taxes.unshift(action.payload);
                state.pagination.total += 1;
                state.showModal = false;
                state.formData = { ...initialState.formData };
            })
            .addCase(createTax.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            
            // Update tax
            .addCase(updateTax.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(updateTax.fulfilled, (state, action) => {
                state.loading = false;
                const updatedTax = action.payload;
                const index = state.taxes.findIndex(tax => tax.id === updatedTax.id);
                if (index !== -1) {
                    state.taxes[index] = updatedTax;
                }
                state.showModal = false;
                state.editingTax = null;
                state.formData = { ...initialState.formData };
            })
            .addCase(updateTax.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            
            // Delete tax
            .addCase(deleteTax.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(deleteTax.fulfilled, (state, action) => {
                state.loading = false;
                const taxId = action.payload.id;
                state.taxes = state.taxes.filter(tax => tax.id !== taxId);
                state.pagination.total = Math.max(0, state.pagination.total - 1);
            })
            .addCase(deleteTax.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            
            // Force delete tax
            .addCase(forceDeleteTax.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(forceDeleteTax.fulfilled, (state, action) => {
                state.loading = false;
                const taxId = action.payload.id;
                state.deletedTaxes = state.deletedTaxes.filter(tax => tax.id !== taxId);
            })
            .addCase(forceDeleteTax.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            
            // Restore tax
            .addCase(restoreTax.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(restoreTax.fulfilled, (state, action) => {
                state.loading = false;
                const restoredTax = action.payload;
                state.taxes.unshift(restoredTax);
                state.deletedTaxes = state.deletedTaxes.filter(tax => tax.id !== restoredTax.id);
                state.pagination.total += 1;
            })
            .addCase(restoreTax.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            
            // Bulk delete taxes
            .addCase(bulkDeleteTaxes.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(bulkDeleteTaxes.fulfilled, (state, action) => {
                state.loading = false;
                const deletedIds = action.payload.deletedIds;
                state.taxes = state.taxes.filter(tax => !deletedIds.includes(tax.id));
                state.pagination.total = Math.max(0, state.pagination.total - deletedIds.length);
                state.selectedTaxes = [];
            })
            .addCase(bulkDeleteTaxes.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            
            // Bulk restore taxes
            .addCase(bulkRestoreTaxes.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(bulkRestoreTaxes.fulfilled, (state, action) => {
                state.loading = false;
                const restoredIds = action.payload.restoredIds;
                const restoredTaxes = state.deletedTaxes.filter(tax => restoredIds.includes(tax.id));
                state.taxes = [...restoredTaxes, ...state.taxes];
                state.deletedTaxes = state.deletedTaxes.filter(tax => !restoredIds.includes(tax.id));
                state.pagination.total += restoredTaxes.length;
                state.selectedTaxes = [];
            })
            .addCase(bulkRestoreTaxes.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
    }
});

export const {
    // Loading states
    setLoading,
    
    // Tax data management
    setTaxes,
    setDeletedTaxes,
    setAvailableCountries,
    
    // Pagination management
    setPagination,
    resetPagination,
    
    // UI state management
    setShowDeleted,
    setSearchQuery,
    setSelectedTaxes,
    toggleTaxSelection,
    clearSelectedTaxes,
    
    // Modal management
    setShowModal,
    setModalMode,
    setEditingTax,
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
    
    // Tax operations
    addTax,
    updateTaxOptimistic,
    removeTaxOptimistic,
    removeDeletedTax,
    restoreTaxOptimistic,
    
    // Bulk operations
    bulkRemoveTaxesOptimistic,
    bulkRestoreTaxesOptimistic,
    
    // Reset state
    resetTaxState
} = taxSlice.actions;

export const taxReducer = taxSlice.reducer;
