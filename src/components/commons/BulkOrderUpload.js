import React, { useState, useCallback } from 'react';
import { toast } from 'react-toastify';
import { useDropzone } from 'react-dropzone';
import { bulkUploadOrderAction, downloadBulkOrderSampleAction } from '../actions/OrderActions';

// Constants for configuration
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
const ACCEPTED_FILE_TYPES = {
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
    'application/vnd.ms-excel': ['.xls'],
    'text/csv': ['.csv'],
    'application/zip': ['.zip'],
    'application/x-zip-compressed': ['.zip']
};

const BulkOrderUpload = ({ onUploadSuccess }) => {
    const [uploading, setUploading] = useState(false);
    const [downloading, setDownloading] = useState(false);
    // Remount the input to allow selecting the same file again.
    const [inputKey, setInputKey] = useState(0);

    const handleDownloadSample = useCallback(() => {
        setDownloading(true);
        downloadBulkOrderSampleAction((response, error) => {
            setDownloading(false);
            if (response) {
                toast.success('Sample file downloaded successfully');
            } else if (error) {
                console.error('Download error:', error);
                toast.error('Failed to download sample file');
            }
        });
    }, []);

    const processUpload = useCallback((file) => {
        setUploading(true);
        const formData = new FormData();
        formData.append('file', file);

        bulkUploadOrderAction(formData, (response, error) => {
            setUploading(false);
            setInputKey((k) => k + 1);

            if (response) {
                const { success_count = 0, failed_count = 0, errors = [] } = response;

                if (failed_count === 0) {
                    toast.success(`Successfully uploaded ${success_count} order(s)`);
                } else {
                    toast.warning(
                        `Upload completed: ${success_count} successful, ${failed_count} failed.`
                    );
                    if (errors.length > 0) console.error('Upload errors:', errors);
                }

                if (onUploadSuccess) onUploadSuccess(response);
            } else if (error) {
                const errorMessage = error?.response?.data?.message || 'Failed to upload bulk orders';
                console.error('Upload error:', error);
                toast.error(errorMessage);
            }
        });
    }, [onUploadSuccess]);

    const onDrop = useCallback((acceptedFiles, fileRejections) => {
        // 1. Handle Valid Files
        if (acceptedFiles?.length > 0) {
            processUpload(acceptedFiles[0]);
            return;
        }

        // 2. Handle Errors (Size or Type)
        if (fileRejections?.length > 0) {
            const { errors } = fileRejections[0];
            const errorCodes = errors.map(e => e.code);

            if (errorCodes.includes('file-too-large')) {
                toast.error('File size must be less than 10MB');
            } else if (errorCodes.includes('file-invalid-type')) {
                toast.error('Please select a valid Excel, CSV, or ZIP file');
            } else {
                toast.error('Unable to accept this file. Please check format and size.');
            }
            // Allow re-trying same file immediately after rejection.
            setInputKey((k) => k + 1);
        }
    }, [processUpload]);

    const disabled = uploading || downloading;

    const { getRootProps, getInputProps, open, isDragActive } = useDropzone({
        onDrop,
        multiple: false,
        noClick: true, // We handle click on the specific button/area
        noKeyboard: true, // We handle keyboard on the specific area
        disabled,
        maxSize: MAX_FILE_SIZE,
        accept: ACCEPTED_FILE_TYPES
    });

    const handleOpenDialog = useCallback((e) => {
        // Prevent react-dropzone root click handling from interfering.
        if (e?.preventDefault) e.preventDefault();
        if (e?.stopPropagation) e.stopPropagation();
        if (disabled) return;
        open();
    }, [disabled, open]);

    const handleBrowseKeyDown = (e) => {
        if (!disabled && (e.key === 'Enter' || e.key === ' ')) {
            e.preventDefault();
            e.stopPropagation();
            open();
        }
    };

    return (
        <div 
            {...getRootProps({ 
                className: `bulk-order-dropzone ${isDragActive ? 'is-active' : ''} ${disabled ? 'is-disabled' : ''}`.trim()
            })}
        >
            <input 
                key={inputKey}
                {...getInputProps({
                    id: 'bulk-order-file-input'
                })} 
            />
            
            <div className="bulk-order-dropzone__layout">
                <div
                    className="bulk-order-dropzone__surface"
                    role="button"
                    tabIndex={disabled ? -1 : 0}
                    aria-label="Click or drag file to upload"
                    aria-disabled={disabled}
                    onClick={handleOpenDialog}
                    onKeyDown={handleBrowseKeyDown}
                >
                    <div className="bulk-order-dropzone__icon" aria-hidden="true">
                        <i className="bi bi-cloud-arrow-up" />
                    </div>
                    <div className="bulk-order-dropzone__text">
                        <div className="bulk-order-dropzone__title">
                            {isDragActive ? 'Drop file to upload' : 'Drag & drop your bulk order file here'}
                        </div>
                        <div className="bulk-order-dropzone__sub">
                            Supported formats: Excel (.xlsx, .xls), CSV, or ZIP • Max size: 10MB
                        </div>
                        <div className="bulk-order-dropzone__hint">
                            Click to browse
                        </div>
                    </div>
                </div>

                <div 
                    className="bulk-order-dropzone__actions" 
                    onClick={(e) => e.stopPropagation()} // Prevent triggering file open when clicking buttons
                >
                    <button
                        type="button"
                        onClick={handleDownloadSample}
                        disabled={disabled}
                        className="btn btn-outline-primary"
                    >
                        {downloading ? 'Downloading...' : 'Download Sample'}
                    </button>

                    <button
                        type="button"
                        onClick={handleOpenDialog}
                        disabled={disabled}
                        className="btn btn-primary"
                    >
                        {uploading ? 'Uploading...' : 'Upload Bulk Orders'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default React.memo(BulkOrderUpload);
