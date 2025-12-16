import { useSelector, useDispatch } from 'react-redux';
import { useCallback } from 'react';
import {
    // Actions
    setLoading,
    setLoadingRate,
    setRates,
    setCurrentRate,
    clearCurrentRate,
    setPagination,
    resetPagination,
    setSearchQuery,
    setSelectedRates,
    toggleRateSelection,
    clearSelectedRates,
    setShowModal,
    setModalMode,
    setEditingRate,
    openAddModal,
    openEditModal,
    closeModal,
    setShowConfirmModal,
    setConfirmModalData,
    openConfirmModal,
    closeConfirmModal,
    setFormData,
    resetFormData,
    setError,
    clearError,
    addRate,
    updateRateOptimistic,
    removeRateOptimistic,
    bulkRemoveRatesOptimistic,
    resetColdChainState,
    
    // Thunks
    fetchColdChainRates,
    fetchColdChainRateById,
    createColdChainRate,
    updateColdChainRate,
    deleteColdChainRate,
    bulkDeleteColdChainRates,
    fetchColdChainRatesByCountry,
    fetchAvailableCountries,
    calculateColdChainShipping
} from './index';

export const useColdChain = () => {
    const dispatch = useDispatch();
    const coldChainState = useSelector(state => state.coldChain);

    // Selectors
    const {
        rates,
        currentRate,
        pagination,
        loading,
        loadingRate,
        searchQuery,
        selectedRates,
        showModal,
        modalMode,
        editingRate,
        showConfirmModal,
        confirmModalData,
        formData,
        error
    } = coldChainState;

    // Data fetching
    const loadRates = useCallback((params = {}) => {
        return dispatch(fetchColdChainRates(params));
    }, [dispatch]);

    const loadRateById = useCallback((rateId) => {
        return dispatch(fetchColdChainRateById(rateId));
    }, [dispatch]);

    const loadRatesByCountry = useCallback((country) => {
        return dispatch(fetchColdChainRatesByCountry(country));
    }, [dispatch]);

    const loadAvailableCountries = useCallback(() => {
        return dispatch(fetchAvailableCountries());
    }, [dispatch]);

    // CRUD operations
    const createRate = useCallback((rateData) => {
        return dispatch(createColdChainRate(rateData));
    }, [dispatch]);

    const updateRate = useCallback((id, rateData) => {
        return dispatch(updateColdChainRate({ id, rateData }));
    }, [dispatch]);

    const deleteRate = useCallback((rateId) => {
        return dispatch(deleteColdChainRate(rateId));
    }, [dispatch]);

    const bulkDeleteRates = useCallback((rateIds) => {
        return dispatch(bulkDeleteColdChainRates(rateIds));
    }, [dispatch]);

    // Utility functions
    const calculateShipping = useCallback((data) => {
        return dispatch(calculateColdChainShipping(data));
    }, [dispatch]);

    // UI state management
    const setLoadingState = useCallback((loading) => {
        dispatch(setLoading(loading));
    }, [dispatch]);

    const setLoadingRateState = useCallback((loading) => {
        dispatch(setLoadingRate(loading));
    }, [dispatch]);

    const setCurrentRateData = useCallback((rate) => {
        dispatch(setCurrentRate(rate));
    }, [dispatch]);

    const clearCurrentRateData = useCallback(() => {
        dispatch(clearCurrentRate());
    }, [dispatch]);

    const setPaginationData = useCallback((pagination) => {
        dispatch(setPagination(pagination));
    }, [dispatch]);

    const resetPaginationData = useCallback(() => {
        dispatch(resetPagination());
    }, [dispatch]);

    const setSearchQueryData = useCallback((query) => {
        dispatch(setSearchQuery(query));
    }, [dispatch]);

    const setSelectedRatesData = useCallback((rates) => {
        dispatch(setSelectedRates(rates));
    }, [dispatch]);

    const toggleRateSelectionData = useCallback((rate) => {
        dispatch(toggleRateSelection(rate));
    }, [dispatch]);

    const clearSelectedRatesData = useCallback(() => {
        dispatch(clearSelectedRates());
    }, [dispatch]);

    // Modal management
    const openAddModalData = useCallback(() => {
        dispatch(openAddModal());
    }, [dispatch]);

    const openEditModalData = useCallback((rate) => {
        dispatch(openEditModal(rate));
    }, [dispatch]);

    const closeModalData = useCallback(() => {
        dispatch(closeModal());
    }, [dispatch]);

    const setShowModalData = useCallback((show) => {
        dispatch(setShowModal(show));
    }, [dispatch]);

    const setModalModeData = useCallback((mode) => {
        dispatch(setModalMode(mode));
    }, [dispatch]);

    // Confirmation modal management
    const openConfirmModalData = useCallback((data) => {
        dispatch(openConfirmModal(data));
    }, [dispatch]);

    const closeConfirmModalData = useCallback(() => {
        dispatch(closeConfirmModal());
    }, [dispatch]);

    const setShowConfirmModalData = useCallback((show) => {
        dispatch(setShowConfirmModal(show));
    }, [dispatch]);

    // Form management
    const setFormDataData = useCallback((data) => {
        dispatch(setFormData(data));
    }, [dispatch]);

    const resetFormDataData = useCallback(() => {
        dispatch(resetFormData());
    }, [dispatch]);

    // Error management
    const setErrorData = useCallback((error) => {
        dispatch(setError(error));
    }, [dispatch]);

    const clearErrorData = useCallback(() => {
        dispatch(clearError());
    }, [dispatch]);

    // Optimistic updates
    const addRateOptimistic = useCallback((rate) => {
        dispatch(addRate(rate));
    }, [dispatch]);

    const updateRateOptimisticData = useCallback((rate) => {
        dispatch(updateRateOptimistic(rate));
    }, [dispatch]);

    const removeRateOptimisticData = useCallback((rateId) => {
        dispatch(removeRateOptimistic(rateId));
    }, [dispatch]);

    const bulkRemoveRatesOptimisticData = useCallback((rateIds) => {
        dispatch(bulkRemoveRatesOptimistic(rateIds));
    }, [dispatch]);

    // Reset state
    const resetState = useCallback(() => {
        dispatch(resetColdChainState());
    }, [dispatch]);

    return {
        // State
        rates,
        currentRate,
        pagination,
        loading,
        loadingRate,
        searchQuery,
        selectedRates,
        showModal,
        modalMode,
        editingRate,
        showConfirmModal,
        confirmModalData,
        formData,
        error,

        // Data fetching
        loadRates,
        loadRateById,
        loadRatesByCountry,
        loadAvailableCountries,

        // CRUD operations
        createRate,
        updateRate,
        deleteRate,
        bulkDeleteRates,

        // Utility functions
        calculateShipping,

        // UI state management
        setLoadingState,
        setLoadingRateState,
        setCurrentRateData,
        clearCurrentRateData,
        setPaginationData,
        resetPaginationData,
        setSearchQueryData,
        setSelectedRatesData,
        toggleRateSelectionData,
        clearSelectedRatesData,

        // Modal management
        openAddModalData,
        openEditModalData,
        closeModalData,
        setShowModalData,
        setModalModeData,

        // Confirmation modal management
        openConfirmModalData,
        closeConfirmModalData,
        setShowConfirmModalData,

        // Form management
        setFormDataData,
        resetFormDataData,

        // Error management
        setErrorData,
        clearErrorData,

        // Optimistic updates
        addRateOptimistic,
        updateRateOptimisticData,
        removeRateOptimisticData,
        bulkRemoveRatesOptimisticData,

        // Reset state
        resetState
    };
};
