'use client';

import { useState, useEffect } from 'react';
import Select from 'react-select';
import { toast } from 'react-toastify';
import { ItemsDisplay, ItemsEditor } from './ItemsEditor';

// --- 1. Reusable Layout Components ---

const InfoRow = ({ label, value }) => (
    <div className="form-group row mb-3">
        <label className="col-sm-3 col-form-label text-secondary">{label}</label>
        <div className="col-sm-9">
            <input type="text" className="form-control" value={value || 'N/A'} readOnly />
        </div>
    </div>
);

const FormInput = ({ label, name, formik, readOnly }) => {
    const locked = Boolean(readOnly);
    return (
    <div className="form-group row mb-3">
        <label className="col-sm-3 col-form-label text-secondary">{label}</label>
        <div className="col-sm-9">
            <input
                type="text"
                name={name}
                id={name}
                className={`form-control ${formik.errors[name] && formik.touched[name] ? 'is-invalid' : ''}`}
                value={formik.values[name] ?? ''}
                onChange={formik.handleChange}
                {...(locked ? { readOnly: true } : {})}
            />
            {formik.errors[name] && formik.touched[name] && (
                <div className="invalid-feedback">{formik.errors[name]}</div>
            )}
        </div>
    </div>
    );
};

const FormSelect = ({ label, name, options, formik, isDisabled, styles }) => {
    const selectStyles = {
        ...styles,
        menuPortal: (base) => ({ ...base, zIndex: 10050 }),
    };
    return (
    <div className="form-group row mb-3">
        <label className="col-sm-3 col-form-label text-secondary">{label}</label>
        <div className="col-sm-9">
            <Select
                isDisabled={Boolean(isDisabled)}
                styles={selectStyles}
                menuPortalTarget={typeof document !== 'undefined' ? document.body : null}
                menuPosition="fixed"
                name={name}
                className={formik.errors[name] && formik.touched[name] ? "is-invalid" : ""}
                placeholder={`Select ${label}`}
                value={options?.find((e) => String(e.value) === String(formik.values[name])) ?? null}
                onChange={(e) => formik.setFieldValue(name, e?.value ?? '')}
                options={options}
            />
            {formik.errors[name] && formik.touched[name] && (
                <p className="text-danger small mt-1">{formik.errors[name]}</p>
            )}
        </div>
    </div>
    );
};

const FormTextarea = ({ label, name, formik, readOnly, rows = 3 }) => {
    const locked = Boolean(readOnly);
    return (
    <div className="form-group row mb-3">
        <label className="col-sm-3 col-form-label text-secondary">{label}</label>
        <div className="col-sm-9">
            <textarea
                name={name}
                id={name}
                rows={rows}
                className={`form-control ${formik.errors[name] && formik.touched[name] ? 'is-invalid' : ''}`}
                value={formik.values[name] || ''}
                onChange={formik.handleChange}
                {...(locked ? { readOnly: true } : {})}
            />
            {formik.errors[name] && formik.touched[name] && (
                <div className="invalid-feedback">{formik.errors[name]}</div>
            )}
        </div>
    </div>
    );
};


// --- 2. Main Component ---

export default function AddressDetails({ 
    showAddress, 
    transaction, 
    formik, 
    editAddress, 
    stateOptions, 
    CountryOptions, 
    stateOptions2, 
    customStyles,
    variant = '',
}) {
    if (!showAddress) return null;

    const shipping = transaction?.customer_shipping_address || {};
    const declaration = transaction?.customer_receiving_address || {};

    // Function to validate if declaration form should be shown based on country and state
    const validatePostcodeForDeclaration = (country, state) => {
        // For all countries except Malaysia (MY), enable declaration form
        if (country !== 'MY') {
            return true;
        }

        // East Malaysia states that should show declaration form
        const eastMalaysiaStates = [
            'Sabah',
            'Sarawak',
            'Labuan'
        ];

        // Check if the state is in East Malaysia
        const isEastMalaysiaState = eastMalaysiaStates.includes(state);

        // If it's an East Malaysia state, show declaration form
        if (isEastMalaysiaState) {
            return true;
        }
        return false;
    };

    // Determine if declaration form should be shown
    const shouldShowDeclarationForm = () => {
        // Check if declaration_form is already set in the data
        if (declaration.declaration_form === 1 || declaration.declaration_form === "1" || declaration.declaration_form === true) {
            return true;
        }
        // Check based on country and state logic
        const receiverCountry = formik.values.country || declaration.country;
        const receiverState = formik.values.state || declaration.state;
        return validatePostcodeForDeclaration(receiverCountry, receiverState);
    };

    // State for file previews
    const [existingFiles, setExistingFiles] = useState({
        item_image_url: declaration?.item_image_url || '',
        authorize_letter_url: declaration?.authorzie_letter_url || '',
        authorize_letter_type: ''
    });

    // Update existingFiles when declaration data changes
    useEffect(() => {
        if (declaration) {
            setExistingFiles({
                item_image_url: declaration.item_image_url || '',
                authorize_letter_url: declaration.authorzie_letter_url || '',
                authorize_letter_type: declaration.authorzie_letter_url?.toLowerCase().includes('.pdf') ? 'application/pdf' : ''
            });
        }
    }, [declaration]);

    // Update declaration_form in formik when country or state changes (if editAddress is true)
    useEffect(() => {
        if (editAddress && formik.values.country && formik.values.state) {
            const shouldEnableDeclaration = validatePostcodeForDeclaration(
                formik.values.country,
                formik.values.state
            );
            // Only update if the value needs to change
            const currentDeclarationForm = formik.values.declaration_form === 1 || formik.values.declaration_form === "1" || formik.values.declaration_form === true;
            if (shouldEnableDeclaration && !currentDeclarationForm) {
                formik.setFieldValue('declaration_form', 1);
            } else if (!shouldEnableDeclaration && currentDeclarationForm && formik.values.declaration_form !== undefined) {
                // Only disable if declaration_form was previously set (not on initial load)
                formik.setFieldValue('declaration_form', 0);
            }
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [formik.values.country, formik.values.state, editAddress]);

    // Handle file changes
    const handleFileChange = (event, fieldName) => {
        const files = event.currentTarget.files;
        if (files && files.length > 0) {
            const file = files[0];
            // Check file size (10MB = 10 * 1024 * 1024 bytes)
            const maxSize = 10 * 1024 * 1024; // 10MB in bytes
            if (file.size > maxSize) {
                toast.error('File size must be less than 10MB', {
                    position: "top-right",
                    autoClose: 5000,
                    hideProgressBar: false,
                    closeOnClick: true,
                    pauseOnHover: true,
                });
                // Clear the file input
                event.target.value = '';
                return;
            }
            const reader = new FileReader();
            reader.onload = () => {
                const base64String = reader.result;
                formik.setFieldValue(fieldName, base64String);
            };
            reader.readAsDataURL(file);

            // Update preview URLs
            if (fieldName === 'item_image') {
                setExistingFiles(prev => ({
                    ...prev,
                    item_image_url: URL.createObjectURL(file)
                }));
            } else if (fieldName === 'authorize_letter') {
                setExistingFiles(prev => ({
                    ...prev,
                    authorize_letter_url: URL.createObjectURL(file),
                    authorize_letter_type: file.type
                }));
            }
        } else {
            // Clear the field value when no file is selected
            formik.setFieldValue(fieldName, '');
            // Clear the corresponding URL in existingFiles
            if (fieldName === 'item_image') {
                setExistingFiles(prev => ({
                    ...prev,
                    item_image_url: ''
                }));
            } else if (fieldName === 'authorize_letter') {
                setExistingFiles(prev => ({
                    ...prev,
                    authorize_letter_url: '',
                    authorize_letter_type: ''
                }));
            }
        }
    };

    const isPos = variant === 'pos';
    const rowClass = isPos ? 'ltxd-address-columns' : 'd-flex flex-wrap justify-content-between mt-3';
    const colClass = isPos ? 'ltxd-address-col' : 'col-md-5';

    return (
        <div className={isPos ? 'ltxd-address-details' : ''}>
            <form onSubmit={formik.handleSubmit}>
                <div className={rowClass}>
                    
                    {/* --- Column 1: Shipping Address (Read Only) --- */}
                    <div className={colClass}>
                        {isPos ? (
                            <div className="ltxd-subhead ltxd-subhead--ship">Shipping Details</div>
                        ) : (
                            <h5 className='mb-3 border-bottom pb-2'>Shipping Address</h5>
                        )}
                        <div className={isPos ? 'ltxd-address-fields-grid' : ''}>
                            <InfoRow label="Name" value={shipping.name} />
                            <InfoRow label="Email Address" value={shipping.email} />
                            <InfoRow label="Phone Number" value={shipping.mobile_number} />
                            <InfoRow label="Address 1" value={shipping.street_name} />
                            <InfoRow label="Address 2" value={shipping.street_name_2} />
                            <InfoRow label="Area" value={shipping.area} />
                            <InfoRow label="City" value={shipping.city} />
                            <InfoRow label="Postcode" value={shipping.postcode} />
                            <InfoRow label="State" value={stateOptions?.find(item => item.value === shipping.state)?.label || shipping.state} />
                            <InfoRow label="Country" value={CountryOptions?.find(item => item.value === shipping.country)?.label || shipping.country} />
                        </div>
                    </div>

                    {/* --- Column 2: Receiver Address (Form) --- */}
                    <div className={colClass}>
                        {isPos ? (
                            <div className="ltxd-subhead ltxd-subhead--recv">Receiver Details</div>
                        ) : (
                            <h5 className='mb-3 border-bottom pb-2'>Receiver Address</h5>
                        )}
                        <div className={isPos ? 'ltxd-address-fields-grid' : ''}>
                            <FormInput label="Name" name="name" formik={formik} readOnly={!editAddress} />
                            <FormInput label="Email Address" name="email" formik={formik} readOnly={!editAddress} />
                            <FormInput label="Phone Number" name="mobile_number" formik={formik} readOnly={!editAddress} />
                            <FormInput label="Address 1" name="street_name" formik={formik} readOnly={!editAddress} />
                            <FormInput label="Address 2" name="street_name_2" formik={formik} readOnly={!editAddress} />
                            <FormInput label="Area" name="area" formik={formik} readOnly={!editAddress} />
                            <FormInput label="City" name="city" formik={formik} readOnly={!editAddress} />
                            <FormInput label="Postcode" name="postcode" formik={formik} readOnly={!editAddress} />
                            <FormSelect
                                label="State"
                                name="state"
                                options={stateOptions2}
                                formik={formik}
                                isDisabled={!editAddress}
                                styles={customStyles}
                            />
                            <FormSelect
                                label="Country"
                                name="country"
                                options={CountryOptions}
                                formik={formik}
                                isDisabled={!editAddress}
                                styles={customStyles}
                            />
                        </div>
                    </div>
                </div>

            {/* --- Declaration Form Section --- */}
            {shouldShowDeclarationForm() ? (
                <div className={isPos ? 'mt-4 mb-0' : 'mt-5 mb-4'}>
                    <div className={isPos ? 'ltxd-declaration-pos' : 'card shadow-sm'}>
                        {isPos ? (
                            <h3 className="ltxd-declaration-title">Declaration Form</h3>
                        ) : (
                            <>
                                <div className="card-header bg-primary text-white">
                                    <h5 className='mb-0'>Declaration Form</h5>
                                </div>
                            </>
                        )}
                        <div className={isPos ? '' : 'card-body'}>
                            <div className="row">
                                    <div className="col-md-6">
                                        {editAddress ? (
                                            <>
                                                <FormInput label="Declaration Name" name="declaration_name" formik={formik} readOnly={false} />
                                                <FormInput label="Product Name" name="product_item" formik={formik} readOnly={false} />
                                            </>
                                        ) : (
                                            <>
                                                <InfoRow label="Declaration Name" value={declaration.declaration_name} />
                                                <InfoRow label="Product Name" value={declaration.product_item} />
                                            </>
                                        )}
                                    </div>
                                    <div className="col-md-6">
                                        {/* Item Image */}
                                        <div className="form-group row mb-3">
                                            <label className="col-sm-4 col-form-label text-secondary fw-bold">Item Image</label>
                                            <div className="col-sm-8">
                                                {editAddress ? (
                                                    <>
                                                        <input
                                                            type="file"
                                                            name="item_image"
                                                            className={`form-control p-2 ${formik.errors.item_image && formik.touched.item_image ? 'is-invalid' : ''}`}
                                                            onChange={(event) => {
                                                                handleFileChange(event, 'item_image');
                                                            }}
                                                            accept="image/*"
                                                        />
                                                        {formik.errors.item_image && formik.touched.item_image && (
                                                            <p className="text-danger small mt-1">{formik.errors.item_image}</p>
                                                        )}
                                                    </>
                                                ) : null}
                                                {(existingFiles.item_image_url || declaration.item_image_url) && (
                                                    <div className="mt-2">
                                                        <img 
                                                            src={existingFiles.item_image_url || declaration.item_image_url} 
                                                            alt="Item" 
                                                            className="img-thumbnail" 
                                                            style={{ maxHeight: '150px' }}
                                                            onError={(e) => {
                                                                console.error('Error loading item image:', e);
                                                                e.target.style.display = 'none';
                                                            }}
                                                        />
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        {/* MSGS/ Commercial Invoice/ Packing List */}
                                        <div className="form-group row mb-3">
                                            <label className="col-sm-4 col-form-label text-secondary fw-bold">MSGS/ Commercial Invoice/ Packing List</label>
                                            <div className="col-sm-8">
                                                {editAddress ? (
                                                    <>
                                                        <input
                                                            type="file"
                                                            name="authorize_letter"
                                                            className={`form-control p-2 ${formik.errors.authorize_letter && formik.touched.authorize_letter ? 'is-invalid' : ''}`}
                                                            onChange={(event) => {
                                                                handleFileChange(event, 'authorize_letter');
                                                            }}
                                                            accept="image/*,.pdf,.doc,.docx"
                                                        />
                                                        {formik.errors.authorize_letter && formik.touched.authorize_letter && (
                                                            <p className="text-danger small mt-1">{formik.errors.authorize_letter}</p>
                                                        )}
                                                    </>
                                                ) : null}
                                                {(existingFiles.authorize_letter_url || declaration.authorzie_letter_url) && (
                                                    <div className="mt-2">
                                                        {(existingFiles.authorize_letter_type === 'application/pdf' || 
                                                          (declaration.authorzie_letter_url && declaration.authorzie_letter_url.toLowerCase().includes('.pdf'))) ? (
                                                            <div className="d-flex align-items-center gap-2">
                                                                <i className="bi bi-file-pdf text-danger fs-4"></i>
                                                                <a
                                                                    href={existingFiles.authorize_letter_url || declaration.authorzie_letter_url}
                                                                    target="_blank"
                                                                    rel="noopener noreferrer"
                                                                    className="text-decoration-none"
                                                                >
                                                                    View MSGS/ Commercial Invoice/ Packing List (PDF)
                                                                </a>
                                                            </div>
                                                        ) : (
                                                            <img
                                                                src={existingFiles.authorize_letter_url || declaration.authorzie_letter_url}
                                                                alt="MSGS/ Commercial Invoice/ Packing List"
                                                                className="img-thumbnail"
                                                                style={{ maxHeight: '150px' }}
                                                                onError={(e) => {
                                                                    console.error('Error loading MSGS/ Commercial Invoice/ Packing List image:', e);
                                                                    e.target.style.display = 'none';
                                                                }}
                                                            />
                                                        )}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div className="row mt-2">
                                    <div className="col-12">
                                        {editAddress ? (
                                            <FormTextarea label="Item Description" name="item_description" formik={formik} readOnly={false} rows={3} />
                                        ) : (
                                            <div className="form-group">
                                                <label className="col-sm-2 col-form-label text-secondary fw-bold">Item Description</label>
                                                <div className="col-sm-10">
                                                    <textarea 
                                                        className="form-control" 
                                                        rows="3" 
                                                        value={declaration.item_description || 'N/A'} 
                                                        readOnly 
                                                    />
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                                
                                {/* Items Section */}
                                <div className="row mt-3">
                                    <div className="col-12">
                                        <div className="form-group">
                                            <label className="col-sm-12 col-form-label text-secondary fw-bold mb-2">Items</label>
                                            <div className="col-sm-12">
                                                {editAddress ? (
                                                    <ItemsEditor formik={formik} />
                                                ) : (
                                                    <ItemsDisplay items={declaration.items} />
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                
                                {/* Save Changes Button - Only show when editAddress is true and declaration form is enabled */}
                                {editAddress && (
                                    <div className='text-end mt-4'>
                                        <button type="submit" className='btn btn-primary' disabled={formik.isSubmitting}>
                                            {formik.isSubmitting ? "Loading..." : "Save Changes"}
                                        </button>
                                    </div>
                                )}
                        </div>
                    </div>
                </div>
            ) : (
                editAddress && (
                    <div className='text-end mt-3'>
                        <button type="submit" className='btn btn-primary' disabled={formik.isSubmitting}>
                            {formik.isSubmitting ? "Loading..." : "Save Changes"}
                        </button>
                    </div>
                )
            )}
            </form>
        </div>
    );
}
