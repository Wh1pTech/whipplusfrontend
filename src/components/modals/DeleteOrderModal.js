import React, { useState } from "react";

const DeleteOrderModal = ({ show, onClose, onConfirm, orderId, loading = false }) => {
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
            <div className={`modal fade ${show ? 'show' : ''}`}
                style={{
                    display: show ? 'block' : 'none',
                    zIndex: 9999999
                }}
                id="deleteOrderModal"
                tabIndex="-1"
                aria-labelledby="deleteOrderModalLabel"
                onClick={(e) => {
                    if (e.target === e.currentTarget) {
                        onClose();
                    }
                }}>
                <div className="modal-dialog modal-md modal-dialog-centered" onClick={(e) => e.stopPropagation()}>
                    <div className="modal-content">
                        <div className="modal-body p-4">
                            <div className="d-flex flex-column align-items-center gap-3">
                                <div className="text-center">
                                    <div className="mb-3">
                                        <i className="bi bi-exclamation-triangle text-warning" style={{ fontSize: '3rem' }}></i>
                                    </div>
                                    <h5 className="mb-2">Delete Order</h5>
                                    <p className="text-muted mb-0">
                                        Are you sure you want to delete this order? This action cannot be undone.
                                    </p>
                                </div>
                                <div className="d-flex gap-2 justify-content-center w-100">
                                    <button
                                        type="button"
                                        className="btn btn-danger px-4"
                                        onClick={onConfirm}
                                        disabled={loading}
                                    >
                                        {loading ? (
                                            <>
                                                <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                                                Deleting...
                                            </>
                                        ) : (
                                            "Yes, Delete"
                                        )}
                                    </button>
                                    <button
                                        type="button"
                                        className="btn btn-outline-secondary px-4"
                                        onClick={onClose}
                                        disabled={loading}
                                    >
                                        Cancel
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

export default DeleteOrderModal;
