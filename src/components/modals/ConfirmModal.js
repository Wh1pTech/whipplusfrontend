import React from "react";

const ConfirmModal = ({ 
    show, 
    onClose, 
    onConfirm, 
    title = "Confirm Action",
    message = "Are you sure you want to proceed?",
    confirmText = "Confirm",
    cancelText = "Cancel",
    confirmButtonClass = "btn-danger",
    loading = false,
    icon = "bi-exclamation-triangle",
    iconColor = "text-warning"
}) => {
    return (
        <>
            {show && (
                <div
                    className="modal-backdrop fade show"
                    style={{
                        position: 'fixed',
                        top: 0,
                        left: 0,
                        width: '100vw',
                        height: '100vh',
                        zIndex: 1040
                    }}
                ></div>
            )}
            <div 
                className={`modal fade ${show ? 'show' : ''}`}
                style={{
                    display: show ? 'block' : 'none',
                    zIndex: 9999999
                }}
                tabIndex="-1"
                aria-labelledby="confirmModalLabel"
                onClick={(e) => {
                    if (e.target === e.currentTarget && !loading) {
                        onClose();
                    }
                }}
            >
                <div className="modal-dialog modal-md modal-dialog-centered" onClick={(e) => e.stopPropagation()}>
                    <div className="modal-content">
                        <div className="modal-body p-4">
                            <div className="d-flex flex-column align-items-center gap-3">
                                <div className="text-center">
                                    <div className="mb-3">
                                        <i className={`bi ${icon} ${iconColor}`} style={{ fontSize: '3rem' }}></i>
                                    </div>
                                    <h5 className="mb-2">{title}</h5>
                                    <p className="text-muted mb-0">
                                        {message}
                                    </p>
                                </div>
                                <div className="d-flex gap-2 justify-content-center w-100">
                                    <button
                                        type="button"
                                        className={`btn ${confirmButtonClass} px-4`}
                                        onClick={onConfirm}
                                        disabled={loading}
                                    >
                                        {loading ? (
                                            <>
                                                <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                                                Processing...
                                            </>
                                        ) : (
                                            confirmText
                                        )}
                                    </button>
                                    <button
                                        type="button"
                                        className="btn btn-outline-secondary px-4"
                                        onClick={onClose}
                                        disabled={loading}
                                    >
                                        {cancelText}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default ConfirmModal;
