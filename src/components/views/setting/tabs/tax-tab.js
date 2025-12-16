import React, { useEffect, useCallback, useRef } from "react";
import { useFormik } from "formik";
import * as yup from "yup";
import Select from "react-select";
import { toast } from "react-toastify";
import { useDispatch, useSelector } from "react-redux";
import BootstrapTable from 'react-bootstrap-table-next';
import paginationFactory from 'react-bootstrap-table2-paginator';
import overlayFactory from 'react-bootstrap-table2-overlay';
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
} from "@/redux/tax";

const customStyles = {
    control: (styles) => ({
        ...styles,
        minHeight: '42px',
    }),
};

const schema = yup.object().shape({
    country_code: yup.string().required('Country code is required'),
    country_name: yup.string().required('Country name is required'),
    tax_percentage: yup.number()
        .required('Tax percentage is required')
        .min(0, 'Tax percentage must be at least 0')
        .max(100, 'Tax percentage must not exceed 100'),
    tax_name: yup.string().max(100, 'Tax name must not exceed 100 characters'),
    description: yup.string().max(1000, 'Description must not exceed 1000 characters'),
    is_active: yup.boolean()
});

function TaxTab() {
    const dispatch = useDispatch();
    
    // Redux selectors
    const {
        taxes,
        deletedTaxes,
        availableCountries,
        loading,
        searching,
        showDeleted,
        selectedTaxes,
        searchQuery,
        showModal,
        modalMode,
        editingTax,
        showConfirmModal,
        confirmModalData,
        formData,
        pagination,
        error
    } = useSelector(state => state.tax);

    // Table state for react-bootstrap-table
    const [tableState, setTableState] = React.useState(null);

    useEffect(() => {
        dispatch(fetchTaxes({ page: 1, perPage: 15, showDeleted: showDeleted }));
        dispatch(fetchAvailableCountries());
    }, [dispatch, showDeleted]);

    // Handle error display
    useEffect(() => {
        if (error) {
            toast.error(error);
            dispatch(clearError());
        }
    }, [error, dispatch]);

    // Debounced search functionality
    const searchTimeoutRef = useRef(null);
    
    const debouncedSearch = useCallback((searchText) => {
        // Clear existing timeout
        if (searchTimeoutRef.current) {
            clearTimeout(searchTimeoutRef.current);
        }
        
        // Set new timeout
        searchTimeoutRef.current = setTimeout(() => {
            dispatch(fetchTaxes({ 
                page: 1, 
                perPage: pagination.perPage, 
                search: searchText,
                showDeleted: showDeleted 
            }));
        }, 500); // 500ms debounce delay
    }, [dispatch, pagination.perPage, showDeleted]);

    // Bootstrap Table search functionality
    const handleTableChange = (type, newState) => {
        if (type === 'search') {
            // Handle search
            const searchText = newState.searchText || '';
            // Update Redux search query state
            dispatch(setSearchQuery(searchText));
            // Trigger debounced search
            debouncedSearch(searchText);
        } else if (type === 'pagination') {
            // Handle pagination
            if (Number(newState.page) === 0) {
                newState.page = Number(newState.page) + 1;
            }
            
            dispatch(fetchTaxes({ 
                page: newState.page, 
                perPage: newState.sizePerPage,
                search: searchQuery,
                showDeleted: showDeleted 
            }));
        }
        
        setTableState(newState);
    };

    // Cleanup timeout on unmount
    useEffect(() => {
        return () => {
            if (searchTimeoutRef.current) {
                clearTimeout(searchTimeoutRef.current);
            }
        };
    }, []);

    // Redux action handlers
    const handleLoadTaxes = (page = pagination.currentPage) => {
        dispatch(fetchTaxes({ 
            page, 
            perPage: pagination.perPage, 
            search: searchQuery,
            showDeleted: showDeleted 
        }));
    };

    const formik = useFormik({
        initialValues: formData,
        enableReinitialize: true,
        validationSchema: schema,
        onSubmit: async (values, actions) => {
            actions.setSubmitting(true);
            
            try {
                if (editingTax) {
                    await dispatch(updateTax({ id: editingTax.id, taxData: values })).unwrap();
                    toast.success('Tax updated successfully');
                    
                    // Preserve current state after update
                    dispatch(fetchTaxes({ 
                        page: pagination.currentPage, 
                        perPage: pagination.perPage,
                        search: searchQuery,
                        showDeleted: showDeleted 
                    }));
                } else {
                    await dispatch(createTax(values)).unwrap();
                    toast.success('Tax created successfully');
                    
                    // For new tax creation, reset to page 1
                    dispatch(resetPagination());
                    dispatch(fetchTaxes({ 
                        page: 1, 
                        perPage: pagination.perPage,
                        search: searchQuery,
                        showDeleted: showDeleted 
                    }));
                }
                actions.setSubmitting(false);
            } catch (error) {
                actions.setSubmitting(false);
                toast.error(error || 'Operation failed');
            }
        }
    });

    // Sync formik values with Redux state
    React.useEffect(() => {
        if (formik.values !== formData) {
            formik.setValues(formData);
        }
    }, [formData]);

    // Table columns definition
    const columns = [
        {
            dataField: 'id',
            text: '#',
            sort: true,
            headerStyle: { width: '50px' }
        },
        {
            dataField: 'country_name',
            text: 'Country',
            sort: true,
            formatter: (cell, row) => (
                <div>
                    <strong>{row.country_name}</strong>
                    <br />
                    <small className="text-muted">{row.country_code}</small>
                </div>
            )
        },
        {
            dataField: 'tax_percentage',
            text: 'Tax Rate',
            sort: true,
            formatter: (cell) => (
                <span className="badge bg-primary">
                    {cell}%
                </span>
            )
        },
        {
            dataField: 'tax_name',
            text: 'Tax Name',
            sort: true,
            formatter: (cell) => cell || '-'
        },
        {
            dataField: 'is_active',
            text: 'Status',
            sort: true,
            formatter: (cell) => (
                <span className={`badge ${cell ? 'bg-success' : 'bg-secondary'}`}>
                    {cell ? 'Active' : 'Inactive'}
                </span>
            )
        },
        {
            dataField: 'actions',
            text: 'Actions',
            isDummyField: true,
            csvExport: false,
            formatter: (cell, row) => (
                <div className="btn-group btn-group-sm">
                    {showDeleted ? (
                        <>
                            <button 
                                onClick={() => handleRestore(row)} 
                                className="btn btn-outline-success btn-sm"
                                title="Restore"
                            >
                                <i className="bi bi-arrow-clockwise"></i>
                            </button>
                            <button 
                                onClick={() => handleForceDelete(row)} 
                                className="btn btn-outline-danger btn-sm"
                                title="Delete Permanently"
                            >
                                <i className="bi bi-trash3"></i>
                            </button>
                        </>
                    ) : (
                        <>
                            <button 
                                onClick={() => handleEdit(row)} 
                                className="btn btn-outline-primary btn-sm"
                                title="Edit"
                            >
                                <i className="bi bi-pencil"></i>
                            </button>
                            <button 
                                onClick={() => handleDelete(row)} 
                                className="btn btn-outline-danger btn-sm"
                                title="Delete"
                            >
                                <i className="bi bi-trash"></i>
                            </button>
                        </>
                    )}
                </div>
            )
        }
    ];


    // Custom pagination renderer (matching user table style)
    const pageListRenderer = ({ pages, onPageChange }) => {
        let pageWithoutIndication = pages.filter(p => typeof p.page !== 'string');
        const currentPage = pages.find(p => p?.active)?.page;
        const totalPages = Math.ceil(pagination.total / pagination.perPage);

        const renderPages = () => {
            if (totalPages > 3) {
                pageWithoutIndication.splice(Math.floor(pageWithoutIndication.length / 2), 0, {
                    page: null, active: false, disabled: true, title: '...'
                });
            }

            return pageWithoutIndication.map((p, index) => (
                <button
                    key={index}
                    style={{
                        backgroundColor: p?.active ? '#FFD6DF' : '',
                    }}
                    className={`btn ${p?.active ? 'text-danger' : 'btn-outline-danger border border-white text-black'}`}
                    onClick={() => onPageChange(p.page)}
                    disabled={p.disabled}
                >
                    {p.title}
                </button>
            ));
        };

        return (
            <table className=''>
                <tbody>
                    <tr className="d-flex justify-content-between p-2 align-items-center">
                        <td>
                            <button
                                className="btn btn-white d-flex justify-content-center align-items-center gap-3 border"
                                onClick={() => {
                                    let num = pages.find(p => p?.active).page;
                                    if (num > 1) onPageChange(num - 1);
                                }}
                                disabled={currentPage === 1}
                            >
                                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M12.8332 6.99935H1.1665M1.1665 6.99935L6.99984 12.8327M1.1665 6.99935L6.99984 1.16602" stroke="#344054" strokeWidth="1.67" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                                Previous
                            </button>
                        </td>
                        <td>
                            <div className="mx-3">
                                {renderPages()}
                            </div>
                        </td>
                        <td>
                            <button
                                className="btn btn-white d-flex justify-content-center align-items-center gap-3 border"
                                onClick={() => {
                                    let num = pages.find(p => p.active).page;
                                    if (num < totalPages) onPageChange(num + 1);
                                }}
                                disabled={currentPage === totalPages}
                            >
                                Next
                                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M1.16699 6.99935H12.8337M12.8337 6.99935L7.00033 1.16602M12.8337 6.99935L7.00033 12.8327" stroke="#344054" strokeWidth="1.67" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                            </button>
                        </td>
                    </tr>
                </tbody>
            </table>
        );
    };

    const handleEdit = (tax) => {
        dispatch(openEditModal(tax));
    };

    const handleAddNew = () => {
        dispatch(openAddModal());
    };

    const handleCloseModal = () => {
        dispatch(closeModal());
    };

    const showConfirmationModal = (title, message, onConfirm, type = 'danger', confirmText = 'Confirm', cancelText = 'Cancel') => {
        dispatch(openConfirmModal({
            title,
            message,
            confirmText,
            cancelText,
            onConfirm,
            type
        }));
    };

    const handleConfirmModalConfirm = () => {
        if (confirmModalData.onConfirm) {
            confirmModalData.onConfirm();
        }
        dispatch(closeConfirmModal());
    };

    const handleConfirmModalCancel = () => {
        dispatch(closeConfirmModal());
    };

    const handleDelete = (tax) => {
        showConfirmationModal(
            'Delete Tax',
            `Are you sure you want to delete the tax for ${tax.country_name}?`,
            async () => {
                try {
                    await dispatch(deleteTax(tax.id)).unwrap();
                    toast.success('Tax deleted successfully');
                    
                    // Preserve current state after delete
                    dispatch(fetchTaxes({ 
                        page: pagination.currentPage, 
                        perPage: pagination.perPage,
                        search: searchQuery,
                        showDeleted: showDeleted 
                    }));
                } catch (error) {
                    toast.error('Failed to delete tax');
                }
            },
            'danger',
            'Delete',
            'Cancel'
        );
    };

    const handleForceDelete = (tax) => {
        showConfirmationModal(
            'Permanent Delete',
            `Are you sure you want to permanently delete the tax for ${tax.country_name}? This action cannot be undone.`,
            async () => {
                try {
                    await dispatch(forceDeleteTax(tax.id)).unwrap();
                    toast.success('Tax permanently deleted');
                    
                    // Preserve current state after force delete
                    dispatch(fetchTaxes({ 
                        page: pagination.currentPage, 
                        perPage: pagination.perPage,
                        search: searchQuery,
                        showDeleted: true 
                    }));
                } catch (error) {
                    toast.error('Failed to permanently delete tax');
                }
            },
            'danger',
            'Delete Permanently',
            'Cancel'
        );
    };

    const handleRestore = async (tax) => {
        try {
            await dispatch(restoreTax(tax.id)).unwrap();
            toast.success('Tax restored successfully');
            
            // Preserve current state after restore
            dispatch(fetchTaxes({ 
                page: pagination.currentPage, 
                perPage: pagination.perPage,
                search: searchQuery,
                showDeleted: showDeleted 
            }));
        } catch (error) {
            toast.error('Failed to restore tax');
        }
    };

    const handleBulkDelete = () => {
        if (selectedTaxes.length === 0) {
            toast.warning('Please select taxes to delete');
            return;
        }

        showConfirmationModal(
            'Bulk Delete',
            `Are you sure you want to delete ${selectedTaxes.length} tax(es)?`,
            async () => {
                try {
                    const ids = selectedTaxes.map(tax => tax.id);
                    const result = await dispatch(bulkDeleteTaxes(ids)).unwrap();
                    toast.success(`Successfully deleted ${result.response.data?.deleted_count || ids.length} tax(es)`);
                    dispatch(clearSelectedTaxes());
                    
                    // Preserve current state after bulk delete
                    dispatch(fetchTaxes({ 
                        page: pagination.currentPage, 
                        perPage: pagination.perPage,
                        search: searchQuery,
                        showDeleted: showDeleted 
                    }));
                } catch (error) {
                    toast.error('Failed to delete taxes');
                }
            },
            'danger',
            'Delete All',
            'Cancel'
        );
    };

    const handleBulkRestore = async () => {
        if (selectedTaxes.length === 0) {
            toast.warning('Please select taxes to restore');
            return;
        }

        try {
            const ids = selectedTaxes.map(tax => tax.id);
            const result = await dispatch(bulkRestoreTaxes(ids)).unwrap();
            toast.success(`Successfully restored ${result.response.data?.restored_count || ids.length} tax(es)`);
            dispatch(clearSelectedTaxes());
            
            // Preserve current state after bulk restore
            dispatch(fetchTaxes({ 
                page: pagination.currentPage, 
                perPage: pagination.perPage,
                search: searchQuery,
                showDeleted: showDeleted 
            }));
        } catch (error) {
            toast.error('Failed to restore taxes');
        }
    };

    const handleCountryChange = (selectedOption) => {
        if (selectedOption) {
            dispatch(setFormData({
                country_code: selectedOption.alpha3_code,
                country_name: selectedOption.label
            }));
        }
    };

    const handleToggleTaxSelection = (tax) => {
        dispatch(toggleTaxSelection(tax));
    };

    // Pagination handler functions
    const handlePageChange = (page) => {
        dispatch(fetchTaxes({ 
            page, 
            perPage: pagination.perPage,
            search: searchQuery,
            showDeleted: showDeleted 
        }));
    };

    const handlePerPageChange = (perPage) => {
        dispatch(setPagination({ perPage, currentPage: 1 }));
        dispatch(fetchTaxes({ 
            page: 1, 
            perPage,
            search: searchQuery,
            showDeleted: showDeleted 
        }));
    };

    // Reset pagination when switching between active and deleted taxes
    const handleToggleDeleted = () => {
        dispatch(resetPagination());
        dispatch(setShowDeleted(!showDeleted));
        dispatch(fetchTaxes({ 
            page: 1, 
            perPage: pagination.perPage,
            search: searchQuery,
            showDeleted: !showDeleted 
        }));
    };

    // Determine which taxes to display based on current state
    const currentTaxes = showDeleted ? deletedTaxes : taxes;

    return (
        <div>
            <div className="d-flex flex-row align-items-center mb-4">
                <div>
                    <h3 className="fs-18">Tax Management</h3>
                    <p className="fs-14 text-lightgray mb-0">Manage tax rates for different countries.</p>
                </div>
                {/* <div className="ms-auto">
                    <button 
                        className="btn btn-success me-2"
                        onClick={handleAddNew}
                    >
                        <i className="bi bi-plus-circle me-1"></i>
                        Add New Tax
                    </button>
                    <button 
                        className={`btn ${showDeleted ? 'btn-outline-primary' : 'btn-primary'}`}
                        onClick={handleToggleDeleted}
                    >
                        {showDeleted ? 'Show Active' : 'Show Deleted'}
                    </button>
                </div> */}
            </div>

            <hr className="py-2" />

            {/* Bulk Actions */}
            <div className="row mb-4">
                <div className="col-md-12 text-end">
                    {selectedTaxes.length > 0 && (
                        <div className="btn-group me-2">
                            {showDeleted ? (
                                <button className="btn btn-success" onClick={handleBulkRestore}>
                                    <i className="bi bi-arrow-clockwise me-1"></i>
                                    Restore Selected ({selectedTaxes.length})
                                </button>
                            ) : (
                                <button className="btn btn-danger" onClick={handleBulkDelete}>
                                    <i className="bi bi-trash me-1"></i>
                                    Delete Selected ({selectedTaxes.length})
                                </button>
                            )}
                        </div>
                    )}
                </div>
            </div>

            {/* Tax Modal */}
            {showModal && (
                <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
                    <div className="modal-dialog modal-lg">
                        <div className="modal-content">
                            <div className="modal-header">
                                <h5 className="modal-title">
                                    {modalMode === 'edit' ? 'Edit Tax' : 'Add New Tax'}
                                </h5>
                                <button
                                    type="button"
                                    className="btn-close"
                                    onClick={handleCloseModal}
                                ></button>
                            </div>
                            <div className="modal-body">
                                <form onSubmit={formik.handleSubmit}>
                                    <div className="row">
                                        <div className="col-md-6 mb-3">
                                            <label className="form-label">Country</label>
                                            <Select
                                                styles={customStyles}
                                                options={availableCountries}
                                                value={availableCountries.find(country => 
                                                    country.alpha3_code === formData.country_code
                                                )}
                                                onChange={handleCountryChange}
                                                getOptionLabel={(option) => option.label}
                                                getOptionValue={(option) => option.alpha3_code}
                                                placeholder="Select Country"
                                                isDisabled={!!editingTax}
                                            />
                                            {formik.errors.country_code && formik.touched.country_code && (
                                                <div className="text-danger">{formik.errors.country_code}</div>
                                            )}
                                        </div>
                                        <div className="col-md-6 mb-3">
                                            <label className="form-label">Tax Percentage</label>
                                            <input
                                                type="number"
                                                onWheel={(e) => e.preventDefault()} // scroll disable
                                                onKeyDown={(e) => {
                                                    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
                                                        e.preventDefault();
                                                    }
                                                }} // prevent arrow key changes
                                                step="0.01"
                                                min="0"
                                                max="100"
                                                className={`form-control ${formik.errors.tax_percentage && formik.touched.tax_percentage ? 'is-invalid' : ''}`}
                                                value={formData.tax_percentage}
                                                onChange={(e) => dispatch(setFormData({ tax_percentage: e.target.value }))}
                                            />
                                            {formik.errors.tax_percentage && formik.touched.tax_percentage && (
                                                <div className="text-danger">{formik.errors.tax_percentage}</div>
                                            )}
                                        </div>
                                    </div>
                                    <div className="row">
                                        <div className="col-md-6 mb-3">
                                            <label className="form-label">Tax Name</label>
                                            <input
                                                type="text"
                                                className={`form-control ${formik.errors.tax_name && formik.touched.tax_name ? 'is-invalid' : ''}`}
                                                placeholder="e.g., VAT, GST, Sales Tax"
                                                value={formData.tax_name}
                                                onChange={(e) => dispatch(setFormData({ tax_name: e.target.value }))}
                                            />
                                            {formik.errors.tax_name && formik.touched.tax_name && (
                                                <div className="text-danger">{formik.errors.tax_name}</div>
                                            )}
                                        </div>
                                        <div className="col-md-6 mb-3">
                                            <label className="form-label">Status</label>
                                            <select
                                                className="form-control"
                                                value={formData.is_active}
                                                onChange={(e) => dispatch(setFormData({ is_active: e.target.value === 'true' }))}
                                            >
                                                <option value={true}>Active</option>
                                                <option value={false}>Inactive</option>
                                            </select>
                                        </div>
                                    </div>
                                    <div className="mb-3">
                                        <label className="form-label">Description</label>
                                        <textarea
                                            className={`form-control ${formik.errors.description && formik.touched.description ? 'is-invalid' : ''}`}
                                            rows="3"
                                            placeholder="Optional description"
                                            value={formData.description}
                                            onChange={(e) => dispatch(setFormData({ description: e.target.value }))}
                                        />
                                        {formik.errors.description && formik.touched.description && (
                                            <div className="text-danger">{formik.errors.description}</div>
                                        )}
                                    </div>
                                </form>
                            </div>
                            <div className="modal-footer">
                                <button
                                    type="button"
                                    className="btn btn-secondary"
                                    onClick={handleCloseModal}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="button"
                                    disabled={formik.isSubmitting}
                                    className="btn btn-primary"
                                    onClick={formik.handleSubmit}
                                >
                                    {formik.isSubmitting ? 'Saving...' : (modalMode === 'edit' ? 'Update Tax' : 'Add Tax')}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Confirmation Modal */}
            {showConfirmModal && (
                <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
                    <div className="modal-dialog">
                        <div className="modal-content">
                            <div className="modal-header">
                                <h5 className="modal-title">
                                    <i className={`bi bi-exclamation-triangle-fill me-2 text-${confirmModalData.type}`}></i>
                                    {confirmModalData.title}
                                </h5>
                                <button
                                    type="button"
                                    className="btn-close"
                                    onClick={handleConfirmModalCancel}
                                ></button>
                            </div>
                            <div className="modal-body">
                                <p className="mb-0">{confirmModalData.message}</p>
                            </div>
                            <div className="modal-footer">
                                <button
                                    type="button"
                                    className="btn btn-secondary"
                                    onClick={handleConfirmModalCancel}
                                >
                                    {confirmModalData.cancelText}
                                </button>
                                <button
                                    type="button"
                                    className={`btn btn-${confirmModalData.type}`}
                                    onClick={handleConfirmModalConfirm}
                                >
                                    {confirmModalData.confirmText}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Tax List */}
            <div className="card">
                <div className="card-header">
                    <h5 className="mb-0">
                        {searchQuery ? (
                            <>
                                Search Results for "{searchQuery}"
                                <small className="text-muted ms-2">({currentTaxes.length} result{currentTaxes.length !== 1 ? 's' : ''})</small>
                            </>
                        ) : (
                            showDeleted ? 'Deleted Taxes' : 'Active Taxes'
                        )}
                    </h5>
                </div>
                <div className="card-body">
                    <div className="body table-responsive user-table p-2" style={{ overflowX: 'unset' }}>
                        <BootstrapTable 
                            bootstrap4={true}
                            keyField='id'
                            loading={loading}
                            data={currentTaxes}
                            columns={columns}
                            headerWrapperClasses="thead-light"
                            pagination={paginationFactory({
                                pageListRenderer,
                                page: pagination.currentPage,
                                sizePerPage: pagination.perPage,
                                totalSize: pagination.total,
                                withFirstAndLast: true,
                                alwaysShowAllBtns: true
                            })}
                            search={true}
                            searchText={searchQuery}
                            searchPlaceholder="Search taxes..."
                            noDataIndication={() => (
                                <p className="fw-bold fs-22 mb-0">
                                    {searchQuery ? `No taxes found matching "${searchQuery}".` : `No ${showDeleted ? 'deleted' : 'active'} taxes found.`}
                                </p>
                            )}
                            defaultSorted={[{ dataField: 'id', order: 'desc' }]}
                            overlay={overlayFactory()}
                            onTableChange={handleTableChange}
                            remote={{
                                pagination: true,
                                sort: true,
                                search: true,
                                cellEdit: false
                            }}
                        />
                    </div>
                </div>
            </div>

        </div>
    );
}

export default TaxTab;

