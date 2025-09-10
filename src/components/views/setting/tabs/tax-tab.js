import React, { useEffect, useState } from "react";
import { useFormik } from "formik";
import * as yup from "yup";
import Select from "react-select";
import { toast } from "react-toastify";
import {
    getTaxesAction,
    createTaxAction,
    updateTaxAction,
    deleteTaxAction,
    getAvailableCountriesAction,
    getDeletedTaxesAction,
    restoreTaxAction,
    forceDeleteTaxAction,
    bulkDeleteTaxesAction,
    bulkRestoreTaxesAction
} from "@/components/actions";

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
    const [taxes, setTaxes] = useState([]);
    const [availableCountries, setAvailableCountries] = useState([]);
    const [deletedTaxes, setDeletedTaxes] = useState([]);
    const [loading, setLoading] = useState(false);
    const [showDeleted, setShowDeleted] = useState(false);
    const [editingTax, setEditingTax] = useState(null);
    const [selectedTaxes, setSelectedTaxes] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        loadTaxes();
        loadAvailableCountries();
    }, []);

    const loadTaxes = () => {
        setLoading(true);
        getTaxesAction((response, error) => {
            setLoading(false);
            if (response) {
                setTaxes(response.data.taxes || []);
            } else {
                toast.error('Failed to load taxes');
            }
        });
    };

    const loadAvailableCountries = () => {
        getAvailableCountriesAction((response, error) => {
            if (response) {
                setAvailableCountries(response.data.data || []);
            }
        });
    };

    const loadDeletedTaxes = () => {
        getDeletedTaxesAction((response, error) => {
            if (response) {
                setDeletedTaxes(response.data.data || []);
            }
        });
    };

    const formik = useFormik({
        initialValues: {
            country_code: '',
            country_name: '',
            tax_percentage: '',
            tax_name: '',
            description: '',
            is_active: true
        },
        enableReinitialize: true,
        validationSchema: schema,
        onSubmit: (values, actions) => {
            actions.setSubmitting(true);
            
            const submitAction = editingTax ? 
                updateTaxAction(editingTax.id, values, handleSubmitResponse) :
                createTaxAction(values, handleSubmitResponse);

            function handleSubmitResponse(response, error) {
                actions.setSubmitting(false);
                if (response) {
                    toast.success(editingTax ? 'Tax updated successfully' : 'Tax created successfully');
                    formik.resetForm();
                    setEditingTax(null);
                    loadTaxes();
                } else {
                    toast.error(error?.response?.data?.message || 'Operation failed');
                }
            }
        }
    });

    const handleEdit = (tax) => {
        setEditingTax(tax);
        formik.setValues({
            country_code: tax.country_code,
            country_name: tax.country_name,
            tax_percentage: tax.tax_percentage,
            tax_name: tax.tax_name || '',
            description: tax.description || '',
            is_active: tax.is_active
        });
    };

    const handleDelete = (tax) => {
        if (window.confirm('Are you sure you want to delete this tax?')) {
            deleteTaxAction(tax.id, (response, error) => {
                if (response) {
                    toast.success('Tax deleted successfully');
                    loadTaxes();
                } else {
                    toast.error('Failed to delete tax');
                }
            });
        }
    };

    const handleForceDelete = (tax) => {
        if (window.confirm('Are you sure you want to permanently delete this tax? This action cannot be undone.')) {
            forceDeleteTaxAction(tax.id, (response, error) => {
                if (response) {
                    toast.success('Tax permanently deleted');
                    loadDeletedTaxes();
                } else {
                    toast.error('Failed to permanently delete tax');
                }
            });
        }
    };

    const handleRestore = (tax) => {
        restoreTaxAction(tax.id, (response, error) => {
            if (response) {
                toast.success('Tax restored successfully');
                loadDeletedTaxes();
                loadTaxes();
            } else {
                toast.error('Failed to restore tax');
            }
        });
    };

    const handleBulkDelete = () => {
        if (selectedTaxes.length === 0) {
            toast.warning('Please select taxes to delete');
            return;
        }

        if (window.confirm(`Are you sure you want to delete ${selectedTaxes.length} tax(es)?`)) {
            const ids = selectedTaxes.map(tax => tax.id);
            bulkDeleteTaxesAction(ids, (response, error) => {
                if (response) {
                    toast.success(`Successfully deleted ${response.data.data.deleted_count} tax(es)`);
                    setSelectedTaxes([]);
                    loadTaxes();
                } else {
                    toast.error('Failed to delete taxes');
                }
            });
        }
    };

    const handleBulkRestore = () => {
        if (selectedTaxes.length === 0) {
            toast.warning('Please select taxes to restore');
            return;
        }

        const ids = selectedTaxes.map(tax => tax.id);
        bulkRestoreTaxesAction(ids, (response, error) => {
            if (response) {
                toast.success(`Successfully restored ${response.data.data.restored_count} tax(es)`);
                setSelectedTaxes([]);
                loadDeletedTaxes();
                loadTaxes();
            } else {
                toast.error('Failed to restore taxes');
            }
        });
    };

    const handleCountryChange = (selectedOption) => {
        if (selectedOption) {
            formik.setFieldValue('country_code', selectedOption.alpha3_code);
            formik.setFieldValue('country_name', selectedOption.label);
        }
    };

    const toggleTaxSelection = (tax) => {
        setSelectedTaxes(prev => {
            const isSelected = prev.some(t => t.id === tax.id);
            if (isSelected) {
                return prev.filter(t => t.id !== tax.id);
            } else {
                return [...prev, tax];
            }
        });
    };

    const filteredTaxes = taxes.filter(tax => 
        tax.country_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tax.country_code.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (tax.tax_name && tax.tax_name.toLowerCase().includes(searchQuery.toLowerCase()))
    );

    const currentTaxes = showDeleted ? deletedTaxes : filteredTaxes;

    return (
        <div>
            <div className="d-flex flex-row align-items-center mb-4">
                <div>
                    <h3 className="fs-18">Tax Management</h3>
                    <p className="fs-14 text-lightgray mb-0">Manage tax rates for different countries.</p>
                </div>
                <div className="ms-auto">
                    <button 
                        className={`btn ${showDeleted ? 'btn-outline-primary' : 'btn-primary'} me-2`}
                        onClick={() => {
                            setShowDeleted(!showDeleted);
                            if (!showDeleted) {
                                loadDeletedTaxes();
                            }
                        }}
                    >
                        {showDeleted ? 'Show Active' : 'Show Deleted'}
                    </button>
                </div>
            </div>

            <hr className="py-2" />

            {/* Search and Bulk Actions */}
            <div className="row mb-4">
                <div className="col-md-6">
                    <input
                        type="text"
                        className="form-control"
                        placeholder="Search taxes..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
                <div className="col-md-6 text-end">
                    {selectedTaxes.length > 0 && (
                        <div className="btn-group me-2">
                            {showDeleted ? (
                                <button className="btn btn-success" onClick={handleBulkRestore}>
                                    Restore Selected ({selectedTaxes.length})
                                </button>
                            ) : (
                                <button className="btn btn-danger" onClick={handleBulkDelete}>
                                    Delete Selected ({selectedTaxes.length})
                                </button>
                            )}
                        </div>
                    )}
                </div>
            </div>

            {/* Tax Form */}
            <div className="card mb-4">
                <div className="card-header">
                    <h5 className="mb-0">{editingTax ? 'Edit Tax' : 'Add New Tax'}</h5>
                </div>
                <div className="card-body">
                    <form onSubmit={formik.handleSubmit}>
                        <div className="row">
                            <div className="col-md-6 mb-3">
                                <label className="form-label">Country</label>
                                <Select
                                    styles={customStyles}
                                    options={availableCountries}
                                    value={availableCountries.find(country => 
                                        country.alpha3_code === formik.values.country_code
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
                                    step="0.01"
                                    min="0"
                                    max="100"
                                    className={`form-control ${formik.errors.tax_percentage && formik.touched.tax_percentage ? 'is-invalid' : ''}`}
                                    {...formik.getFieldProps('tax_percentage')}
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
                                    {...formik.getFieldProps('tax_name')}
                                />
                                {formik.errors.tax_name && formik.touched.tax_name && (
                                    <div className="text-danger">{formik.errors.tax_name}</div>
                                )}
                            </div>
                            <div className="col-md-6 mb-3">
                                <label className="form-label">Status</label>
                                <select
                                    className="form-control"
                                    {...formik.getFieldProps('is_active')}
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
                                {...formik.getFieldProps('description')}
                            />
                            {formik.errors.description && formik.touched.description && (
                                <div className="text-danger">{formik.errors.description}</div>
                            )}
                        </div>
                        <div className="text-end">
                            {editingTax && (
                                <button
                                    type="button"
                                    className="btn btn-secondary me-2"
                                    onClick={() => {
                                        setEditingTax(null);
                                        formik.resetForm();
                                    }}
                                >
                                    Cancel
                                </button>
                            )}
                            <button
                                type="submit"
                                disabled={formik.isSubmitting}
                                className="btn btn-primary"
                            >
                                {formik.isSubmitting ? 'Saving...' : (editingTax ? 'Update Tax' : 'Add Tax')}
                            </button>
                        </div>
                    </form>
                </div>
            </div>

            {/* Tax List */}
            <div className="card">
                <div className="card-header">
                    <h5 className="mb-0">{showDeleted ? 'Deleted Taxes' : 'Active Taxes'}</h5>
                </div>
                <div className="card-body">
                    {loading ? (
                        <div className="text-center py-4">
                            <div className="spinner-border" role="status">
                                <span className="visually-hidden">Loading...</span>
                            </div>
                        </div>
                    ) : currentTaxes.length === 0 ? (
                        <div className="text-center py-4 text-muted">
                            No {showDeleted ? 'deleted' : ''} taxes found.
                        </div>
                    ) : (
                        <div className="table-responsive">
                            <table className="table table-hover">
                                <thead>
                                    <tr>
                                        <th>
                                            <input
                                                type="checkbox"
                                                checked={selectedTaxes.length === currentTaxes.length && currentTaxes.length > 0}
                                                onChange={(e) => {
                                                    if (e.target.checked) {
                                                        setSelectedTaxes([...currentTaxes]);
                                                    } else {
                                                        setSelectedTaxes([]);
                                                    }
                                                }}
                                            />
                                        </th>
                                        <th>Country</th>
                                        <th>Tax Rate</th>
                                        <th>Tax Name</th>
                                        <th>Status</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {currentTaxes.map((tax) => (
                                        <tr key={tax.id}>
                                            <td>
                                                <input
                                                    type="checkbox"
                                                    checked={selectedTaxes.some(t => t.id === tax.id)}
                                                    onChange={() => toggleTaxSelection(tax)}
                                                />
                                            </td>
                                            <td>
                                                <div>
                                                    <strong>{tax.country_name}</strong>
                                                    <br />
                                                    <small className="text-muted">{tax.country_code}</small>
                                                </div>
                                            </td>
                                            <td>
                                                <span className="badge bg-primary">
                                                    {tax.tax_percentage}%
                                                </span>
                                            </td>
                                            <td>{tax.tax_name || '-'}</td>
                                            <td>
                                                <span className={`badge ${tax.is_active ? 'bg-success' : 'bg-secondary'}`}>
                                                    {tax.is_active ? 'Active' : 'Inactive'}
                                                </span>
                                            </td>
                                            <td>
                                                <div className="btn-group btn-group-sm">
                                                    {showDeleted ? (
                                                        <>
                                                            <button
                                                                className="btn btn-success"
                                                                onClick={() => handleRestore(tax)}
                                                                title="Restore"
                                                            >
                                                                <i className="bi bi-arrow-clockwise"></i>
                                                            </button>
                                                            <button
                                                                className="btn btn-danger"
                                                                onClick={() => handleForceDelete(tax)}
                                                                title="Permanent Delete"
                                                            >
                                                                <i className="bi bi-trash-fill"></i>
                                                            </button>
                                                        </>
                                                    ) : (
                                                        <>
                                                            <button
                                                                className="btn btn-primary"
                                                                onClick={() => handleEdit(tax)}
                                                                title="Edit"
                                                            >
                                                                <i className="bi bi-pencil"></i>
                                                            </button>
                                                            <button
                                                                className="btn btn-danger"
                                                                onClick={() => handleDelete(tax)}
                                                                title="Delete"
                                                            >
                                                                <i className="bi bi-trash"></i>
                                                            </button>
                                                        </>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default TaxTab;
