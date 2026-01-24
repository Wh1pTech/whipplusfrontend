import React, { useEffect, useCallback, useMemo, useRef } from "react";
import { useFormik } from "formik";
import * as yup from "yup";
import Select from "react-select";
import { toast } from "react-toastify";
import { useDispatch, useSelector } from "react-redux";
import BootstrapTable from 'react-bootstrap-table-next';
import paginationFactory from 'react-bootstrap-table2-paginator';
import overlayFactory from 'react-bootstrap-table2-overlay';
import {
    setShowDeleted,
    setSearchQuery,
    toggleTaxSelection,
    clearSelectedTaxes,
    openEditModal,
    closeModal,
    openConfirmModal,
    closeConfirmModal,
    setFormData,
    resetPagination,
    clearError,
    fetchTaxes,
    fetchAvailableCountries,
    createTax,
    updateTax,
    deleteTax,
    forceDeleteTax,
    restoreTax,
    bulkDeleteTaxes,
    bulkRestoreTaxes,
    setPagination
} from "@/redux/tax";

// --- Constants & Schemas (Defined outside component to prevent recreation) ---

const CUSTOM_SELECT_STYLES = {
    control: (styles) => ({ ...styles, minHeight: '42px' }),
};

const TAX_SCHEMA = yup.object().shape({
    country_code: yup.string().required('Country code is required'),
    country_name: yup.string().required('Country name is required'),
    tax_percentage: yup.number()
        .required('Tax percentage is required')
        .min(0, 'Tax percentage must be at least 0')
        .max(100, 'Tax percentage must not exceed 100'),
    tax_name: yup.string().max(100, 'Tax name must not exceed 100 characters'),
    description: yup.string().max(1000, 'Description must not exceed 1000 characters'),
    rule_type: yup.string().required('Rule type is required'),
    threshold_value: yup.number().when('rule_type', {
        is: 'amount_threshold',
        then: () => yup.number().required('Threshold value is required'),
        otherwise: () => yup.number().notRequired()
    }),
    custom_duties_percentage: yup.number().optional().min(0, 'Custom duties percentage must be at least 0').max(100, 'Custom duties percentage must not exceed 100'),
    custom_duties_threshold: yup.number().optional(),
});

// --- Sub-Components ---

// Extracted for performance and readability
const CustomPagination = React.memo(({ pages, onPageChange, currentPage, totalPages }) => {
    const pageWithoutIndication = pages.filter(p => typeof p.page !== 'string');

    // Add ellipsis if needed
    if (totalPages > 3 && !pageWithoutIndication.some(p => p.title === '...')) {
        pageWithoutIndication.splice(Math.floor(pageWithoutIndication.length / 2), 0, {
            page: null, active: false, disabled: true, title: '...'
        });
    }

    return (
        <table>
            <tbody>
                <tr className="d-flex justify-content-between p-2 align-items-center">
                    <td>
                        <button
                            className="btn btn-white d-flex justify-content-center align-items-center gap-3 border"
                            onClick={() => onPageChange(currentPage - 1)}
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
                            {pageWithoutIndication.map((p, index) => (
                                <button
                                    key={index}
                                    style={{ backgroundColor: p?.active ? '#FFD6DF' : '' }}
                                    className={`btn ${p?.active ? 'text-danger' : 'btn-outline-danger border border-white text-black'}`}
                                    onClick={() => p.page && onPageChange(p.page)}
                                    disabled={p.disabled}
                                >
                                    {p.title}
                                </button>
                            ))}
                        </div>
                    </td>
                    <td>
                        <button
                            className="btn btn-white d-flex justify-content-center align-items-center gap-3 border"
                            onClick={() => onPageChange(currentPage + 1)}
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
});

// --- Main Component ---

function TaxTab() {
    const dispatch = useDispatch();
    const searchTimeoutRef = useRef(null);
    
    // Destructuring state to avoid multiple lines, but be careful of re-renders if unrelated state updates
    const {
        taxes, deletedTaxes, availableCountries, loading, showDeleted, 
        selectedTaxes, searchQuery, showModal, modalMode, editingTax, 
        showConfirmModal, confirmModalData, formData, pagination, error
    } = useSelector(state => state.tax);

    // --- Effects ---

    useEffect(() => {
        dispatch(fetchTaxes({ page: 1, perPage: 15, showDeleted }));
        dispatch(fetchAvailableCountries());
        // Clean up timeout on unmount
        return () => {
            if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
        };
    }, [dispatch, showDeleted]);

    useEffect(() => {
        if (error) {
            toast.error(error);
            dispatch(clearError());
        }
    }, [error, dispatch]);

    // --- Search & Pagination Logic ---

    const executeSearch = useCallback((searchText, page = 1, sizePerPage = pagination.perPage) => {
        dispatch(fetchTaxes({ 
            page, 
            perPage: sizePerPage, 
            search: searchText,
            showDeleted 
        }));
    }, [dispatch, pagination.perPage, showDeleted]);

    const debouncedSearch = useCallback((searchText) => {
        if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
        searchTimeoutRef.current = setTimeout(() => {
            executeSearch(searchText);
        }, 500);
    }, [executeSearch]);

    const handleTableChange = useCallback((type, newState) => {
        if (type === 'search') {
            dispatch(setSearchQuery(newState.searchText || ''));
            debouncedSearch(newState.searchText || '');
        } else if (type === 'pagination') {
            const newPage = newState.page === 0 ? 1 : newState.page;
            executeSearch(searchQuery, newPage, newState.sizePerPage);
        }
    }, [dispatch, debouncedSearch, executeSearch, searchQuery]);

    // --- Modal & Action Handlers ---

    const handleAction = useCallback((action, tax) => {
        if (action === 'edit') {
            dispatch(openEditModal(tax));
            return;
        }

        const config = {
            delete: {
                title: 'Delete Tax',
                msg: `Are you sure you want to delete the tax for ${tax.country_name}?`,
                thunk: deleteTax,
                btn: 'Delete',
                success: 'Tax deleted successfully'
            },
            forceDelete: {
                title: 'Permanent Delete',
                msg: `Permanently delete tax for ${tax.country_name}? This cannot be undone.`,
                thunk: forceDeleteTax,
                btn: 'Delete Permanently',
                success: 'Tax permanently deleted'
            },
            restore: {
                // Restore usually doesn't need confirmation, but if we want uniformity:
                thunk: restoreTax,
                success: 'Tax restored successfully',
                immediate: true // Flag to skip modal
            }
        }[action];

        if (config.immediate) {
            dispatch(config.thunk(tax.id)).unwrap()
                .then(() => {
                    toast.success(config.success);
                    executeSearch(searchQuery, pagination.currentPage);
                })
                .catch(() => toast.error('Operation failed'));
            return;
        }

        dispatch(openConfirmModal({
            title: config.title,
            message: config.msg,
            confirmText: config.btn,
            cancelText: 'Cancel',
            type: 'danger',
            onConfirm: async () => {
                try {
                    await dispatch(config.thunk(tax.id)).unwrap();
                    toast.success(config.success);
                    executeSearch(searchQuery, pagination.currentPage);
                } catch {
                    toast.error('Operation failed');
                }
                dispatch(closeConfirmModal());
            }
        }));
    }, [dispatch, executeSearch, searchQuery, pagination.currentPage]);

    const handleBulkAction = useCallback((action) => {
        if (selectedTaxes.length === 0) {
            toast.warning('Please select taxes first');
            return;
        }

        const isDelete = action === 'delete';
        const thunk = isDelete ? bulkDeleteTaxes : bulkRestoreTaxes;
        const ids = selectedTaxes.map(t => t.id);

        dispatch(openConfirmModal({
            title: isDelete ? 'Bulk Delete' : 'Bulk Restore',
            message: `Are you sure you want to ${action} ${selectedTaxes.length} tax(es)?`,
            confirmText: isDelete ? 'Delete All' : 'Restore All',
            cancelText: 'Cancel',
            type: isDelete ? 'danger' : 'success',
            onConfirm: async () => {
                try {
                    const result = await dispatch(thunk(ids)).unwrap();
                    const count = result.response.data?.deleted_count || result.response.data?.restored_count || ids.length;
                    toast.success(`Successfully ${isDelete ? 'deleted' : 'restored'} ${count} tax(es)`);
                    dispatch(clearSelectedTaxes());
                    executeSearch(searchQuery, pagination.currentPage);
                } catch {
                    toast.error('Operation failed');
                }
                dispatch(closeConfirmModal());
            }
        }));
    }, [selectedTaxes, dispatch, executeSearch, searchQuery, pagination.currentPage]);

    // --- Formik ---

    const formik = useFormik({
        initialValues: formData,
        enableReinitialize: true,
        validationSchema: TAX_SCHEMA,
        onSubmit: async (values, actions) => {
            actions.setSubmitting(true);
            try {
                if (editingTax) {
                    await dispatch(updateTax({ id: editingTax.id, taxData: values })).unwrap();
                    toast.success('Tax updated successfully');
                    executeSearch(searchQuery, pagination.currentPage);
                } else {
                    await dispatch(createTax(values)).unwrap();
                    toast.success('Tax created successfully');
                    dispatch(resetPagination());
                    executeSearch(searchQuery, 1);
                }
            } catch (err) {
                toast.error(err || 'Operation failed');
            } finally {
                actions.setSubmitting(false);
            }
        }
    });

    // --- Table Configuration ---

    const columns = useMemo(() => [
        { dataField: 'id', text: '#', sort: true, headerStyle: { width: '50px' } },
        { 
            dataField: 'country_name', text: 'Country', sort: true,
            formatter: (cell, row) => (
                <div><strong>{row.country_name}</strong><br /><small className="text-muted">{row.country_code}</small></div>
            )
        },
        { 
            dataField: 'tax_percentage', text: 'Tax Rate', sort: true,
            formatter: (cell) => <span className="badge bg-primary">{cell}%</span>
        },
        { dataField: 'tax_name', text: 'Tax Name', sort: true, formatter: cell => cell || '-' },
        { dataField: 'rule_type', text: 'Rule Type', sort: true, formatter: cell => cell || '-' },
        { 
            dataField: 'is_active', text: 'Status', sort: true,
            formatter: (cell) => <span className={`badge ${cell ? 'bg-success' : 'bg-secondary'}`}>{cell ? 'Active' : 'Inactive'}</span>
        },
        {
            dataField: 'actions', text: 'Actions', isDummyField: true, csvExport: false,
            formatter: (cell, row) => (
                <div className="btn-group btn-group-sm">
                    {showDeleted ? (
                        <>
                            <button onClick={() => handleAction('restore', row)} className="btn btn-outline-success btn-sm" title="Restore"><i className="bi bi-arrow-clockwise"></i></button>
                            <button onClick={() => handleAction('forceDelete', row)} className="btn btn-outline-danger btn-sm" title="Delete Permanently"><i className="bi bi-trash3"></i></button>
                        </>
                    ) : (
                        <>
                            <button onClick={() => handleAction('edit', row)} className="btn btn-outline-primary btn-sm" title="Edit"><i className="bi bi-pencil"></i></button>
                            <button onClick={() => handleAction('delete', row)} className="btn btn-outline-danger btn-sm" title="Delete"><i className="bi bi-trash"></i></button>
                        </>
                    )}
                </div>
            )
        }
    ], [showDeleted, handleAction]);

    const pageListRenderer = useCallback((props) => (
        <CustomPagination 
            {...props} 
            currentPage={pagination.currentPage} 
            totalPages={Math.ceil(pagination.total / pagination.perPage)} 
        />
    ), [pagination.currentPage, pagination.total, pagination.perPage]);

    const currentTaxes = showDeleted ? deletedTaxes : taxes;

    return (
        <div>
            {/* Header Section */}
            <div className="d-flex flex-row align-items-center mb-4">
                <div>
                    <h3 className="fs-18">Tax Management</h3>
                    <p className="fs-14 text-lightgray mb-0">Manage tax rates for different countries.</p>
                </div>
            </div>
            <hr className="py-2" />

            {/* Bulk Actions */}
            <div className="row mb-4">
                <div className="col-md-12 text-end">
                    {selectedTaxes.length > 0 && (
                        <div className="btn-group me-2">
                            <button 
                                className={`btn btn-${showDeleted ? 'success' : 'danger'}`} 
                                onClick={() => handleBulkAction(showDeleted ? 'restore' : 'delete')}
                            >
                                <i className={`bi bi-${showDeleted ? 'arrow-clockwise' : 'trash'} me-1`}></i>
                                {showDeleted ? 'Restore' : 'Delete'} Selected ({selectedTaxes.length})
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {/* Form Modal */}
            {showModal && (
                <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
                    <div className="modal-dialog modal-lg">
                        <div className="modal-content">
                            <div className="modal-header">
                                <h5 className="modal-title">{modalMode === 'edit' ? 'Edit Tax' : 'Add New Tax'}</h5>
                                <button type="button" className="btn-close" onClick={() => dispatch(closeModal())}></button>
                            </div>
                            <div className="modal-body">
                                <form onSubmit={formik.handleSubmit}>
                                    <div className="row">
                                        <div className="col-md-6 mb-3">
                                            <label className="form-label">Country</label>
                                            <Select
                                                styles={CUSTOM_SELECT_STYLES}
                                                options={availableCountries}
                                                value={availableCountries.find(c => c.alpha3_code === formik.values.country_code)}
                                                onChange={(opt) => {
                                                    formik.setFieldValue('country_code', opt.alpha3_code);
                                                    formik.setFieldValue('country_name', opt.label);
                                                }}
                                                getOptionLabel={opt => opt.label}
                                                getOptionValue={opt => opt.alpha3_code}
                                                isDisabled={!!editingTax}
                                            />
                                            {formik.touched.country_code && formik.errors.country_code && <div className="text-danger">{formik.errors.country_code}</div>}
                                        </div>
                                        <div className="col-md-6 mb-3">
                                            <label className="form-label">Tax Percentage</label>
                                            <input
                                                type="number"
                                                {...formik.getFieldProps('tax_percentage')}
                                                onWheel={e => e.preventDefault()}
                                                step="0.01" min="0" max="100"
                                                className={`form-control ${formik.touched.tax_percentage && formik.errors.tax_percentage ? 'is-invalid' : ''}`}
                                            />
                                            {formik.touched.tax_percentage && formik.errors.tax_percentage && <div className="text-danger">{formik.errors.tax_percentage}</div>}
                                        </div>
                                    </div>
                                    {/* ... Other form fields mapped similarly using formik.getFieldProps ... */}
                                    <div className="row">
                                        <div className="col-md-6 mb-3">
                                            <label className="form-label">Tax Name</label>
                                            <input type="text" {...formik.getFieldProps('tax_name')} className="form-control" />
                                        </div>
                                        <div className="col-md-6 mb-3">
                                            <label className="form-label">Status</label>
                                            <select 
                                                className="form-control" 
                                                {...formik.getFieldProps('is_active')}
                                                value={formik.values.is_active} // Force boolean handling
                                                onChange={e => formik.setFieldValue('is_active', e.target.value === 'true')}
                                            >
                                                <option value={true}>Active</option>
                                                <option value={false}>Inactive</option>
                                            </select>
                                        </div>
                                    </div>
                                    <div className="row">
                                        <div className="col-md-12 mb-3">
                                            <label className="form-label">Description</label>
                                            <textarea {...formik.getFieldProps('description')} rows="3" className="form-control" />
                                        </div>
                                    </div>
                                    {formik.values.rule_type === 'amount_threshold' && (
                                        <>
                                        <div className="row">
                                            <div className="col-md-6 mb-3">
                                                <label className="form-label">Threshold Value</label>
                                                <input type="number" step="0.01" {...formik.getFieldProps('threshold_value')} className="form-control" />
                                            </div>
                                        </div>
                                  </>)}
                                   {formik.values.rule_type !== 'amount_threshold' && (
                                  <div className="row">
                                        <div className="col-md-6 mb-3">
                                            <label className="form-label">Custom Duties Percentage</label>
                                            <input 
                                                type="number" 
                                                step="0.01" 
                                                min="0" 
                                                max="100" 
                                                value={formik.values.custom_duties_percentage || ''}
                                                onChange={(e) => formik.setFieldValue('custom_duties_percentage', e.target.value === '' ? '' : parseFloat(e.target.value) || '')}
                                                onBlur={formik.handleBlur}
                                                className="form-control" 
                                            />
                                            {formik.touched.custom_duties_percentage && formik.errors.custom_duties_percentage && (
                                                <div className="text-danger">{formik.errors.custom_duties_percentage}</div>
                                            )}
                                        </div>
                                        <div className="col-md-6 mb-3">
                                            <label className="form-label">Custom Duties Threshold</label>
                                            <input 
                                                type="number" 
                                                step="0.01" 
                                                min="0" 
                                                value={formik.values.custom_duties_threshold || ''}
                                                onChange={(e) => formik.setFieldValue('custom_duties_threshold', e.target.value === '' ? '' : parseFloat(e.target.value) || '')}
                                                onBlur={formik.handleBlur}
                                                className="form-control" 
                                            />
                                            {formik.touched.custom_duties_threshold && formik.errors.custom_duties_threshold && (
                                                <div className="text-danger">{formik.errors.custom_duties_threshold}</div>
                                            )}
                                        </div>
                                    </div> 
                                    )}
                                </form>
                            </div>
                            <div className="modal-footer">
                                <button type="button" className="btn btn-secondary" onClick={() => dispatch(closeModal())}>Cancel</button>
                                <button type="button" disabled={formik.isSubmitting} className="btn btn-primary" onClick={formik.handleSubmit}>
                                    {formik.isSubmitting ? 'Saving...' : (modalMode === 'edit' ? 'Update' : 'Add')}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Confirmation Modal */}
            {showConfirmModal && (
                <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
                    <div className="modal-dialog">
                        <div className="modal-content">
                            <div className="modal-header">
                                <h5 className="modal-title text-capitalize">
                                    <i className={`bi bi-exclamation-triangle-fill me-2 text-${confirmModalData.type}`}></i>
                                    {confirmModalData.title}
                                </h5>
                                <button type="button" className="btn-close" onClick={() => dispatch(closeConfirmModal())}></button>
                            </div>
                            <div className="modal-body"><p className="mb-0">{confirmModalData.message}</p></div>
                            <div className="modal-footer">
                                <button type="button" className="btn btn-secondary" onClick={() => dispatch(closeConfirmModal())}>{confirmModalData.cancelText}</button>
                                <button type="button" className={`btn btn-${confirmModalData.type}`} onClick={confirmModalData.onConfirm}>{confirmModalData.confirmText}</button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Table */}
            <div className="card">
                <div className="card-header">
                    <h5 className="mb-0">
                        {searchQuery ? `Search Results for "${searchQuery}"` : (showDeleted ? 'Deleted Taxes' : 'Active Taxes')}
                    </h5>
                </div>
                <div className="card-body">
                    <div className="body table-responsive user-table p-2" style={{ overflowX: 'unset' }}>
                        <BootstrapTable 
                            bootstrap4
                            keyField='id'
                            remote={{ pagination: true, sort: true, search: true }}
                            loading={loading}
                            data={currentTaxes}
                            columns={columns}
                            pagination={paginationFactory({
                                pageListRenderer,
                                page: pagination.currentPage,
                                sizePerPage: pagination.perPage,
                                totalSize: pagination.total,
                                withFirstAndLast: true,
                                alwaysShowAllBtns: true
                            })}
                            onTableChange={handleTableChange}
                            search
                            searchText={searchQuery}
                            searchPlaceholder="Search taxes..."
                            overlay={overlayFactory()}
                            noDataIndication={() => <p className="fw-bold fs-22 mb-0">No records found.</p>}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}

export default TaxTab;