import { useSelector, useDispatch } from 'react-redux';
import { useCallback } from 'react';
import {
    // Actions
    setShowDeleted,
    setSearchQuery,
    setSelectedTaxes,
    toggleTaxSelection,
    clearSelectedTaxes,
    openAddModal,
    openEditModal,
    closeModal,
    openConfirmModal,
    closeConfirmModal,
    setFormData,
    resetFormData,
    setPagination,
    resetPagination,
    clearError,
    // Thunks
    fetchTaxes,
    fetchAvailableCountries,
    createTax,
    updateTax,
    deleteTax,
    forceDeleteTax,
    restoreTax,
    bulkDeleteTaxes,
    bulkRestoreTaxes
} from './index';

export const useTax = () => {
    const dispatch = useDispatch();
    const taxState = useSelector(state => state.tax);

    // Action creators
    const actions = {
        setShowDeleted: useCallback((show) => dispatch(setShowDeleted(show)), [dispatch]),
        setSearchQuery: useCallback((query) => dispatch(setSearchQuery(query)), [dispatch]),
        setSelectedTaxes: useCallback((taxes) => dispatch(setSelectedTaxes(taxes)), [dispatch]),
        toggleTaxSelection: useCallback((tax) => dispatch(toggleTaxSelection(tax)), [dispatch]),
        clearSelectedTaxes: useCallback(() => dispatch(clearSelectedTaxes()), [dispatch]),
        openAddModal: useCallback(() => dispatch(openAddModal()), [dispatch]),
        openEditModal: useCallback((tax) => dispatch(openEditModal(tax)), [dispatch]),
        closeModal: useCallback(() => dispatch(closeModal()), [dispatch]),
        openConfirmModal: useCallback((data) => dispatch(openConfirmModal(data)), [dispatch]),
        closeConfirmModal: useCallback(() => dispatch(closeConfirmModal()), [dispatch]),
        setFormData: useCallback((data) => dispatch(setFormData(data)), [dispatch]),
        resetFormData: useCallback(() => dispatch(resetFormData()), [dispatch]),
        setPagination: useCallback((pagination) => dispatch(setPagination(pagination)), [dispatch]),
        resetPagination: useCallback(() => dispatch(resetPagination()), [dispatch]),
        clearError: useCallback(() => dispatch(clearError()), [dispatch]),
    };

    // Async thunk creators
    const thunks = {
        fetchTaxes: useCallback((params) => dispatch(fetchTaxes(params)), [dispatch]),
        fetchAvailableCountries: useCallback(() => dispatch(fetchAvailableCountries()), [dispatch]),
        createTax: useCallback((data) => dispatch(createTax(data)), [dispatch]),
        updateTax: useCallback((params) => dispatch(updateTax(params)), [dispatch]),
        deleteTax: useCallback((id) => dispatch(deleteTax(id)), [dispatch]),
        forceDeleteTax: useCallback((id) => dispatch(forceDeleteTax(id)), [dispatch]),
        restoreTax: useCallback((id) => dispatch(restoreTax(id)), [dispatch]),
        bulkDeleteTaxes: useCallback((ids) => dispatch(bulkDeleteTaxes(ids)), [dispatch]),
        bulkRestoreTaxes: useCallback((ids) => dispatch(bulkRestoreTaxes(ids)), [dispatch]),
    };

    return {
        ...taxState,
        actions,
        thunks
    };
};
