import React, { useEffect } from 'react';

/**
 * Reusable Modal Component for Next.js
 * Pure React implementation without Bootstrap JS dependencies
 */
export default function Modal({ show, onClose, children, size = 'lg', title, closeOnBackdrop = false }) {
    // Prevent body scroll when modal is open
    useEffect(() => {
        if (show) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'unset';
        }

        return () => {
            document.body.style.overflow = 'unset';
        };
    }, [show]);

    // Handle ESC key to close modal
    useEffect(() => {
        const handleEscape = (e) => {
            if (e.key === 'Escape' && show) {
                onClose();
            }
        };

        if (show) {
            document.addEventListener('keydown', handleEscape);
        }

        return () => {
            document.removeEventListener('keydown', handleEscape);
        };
    }, [show, onClose]);

    if (!show) return null;

    const sizeClasses = {
        sm: 'modal-sm',
        md: 'modal-md',
        lg: 'modal-lg',
        xl: 'modal-xl'
    };

    const handleBackdropClick = (e) => {
        if (closeOnBackdrop && e.target === e.currentTarget) {
            onClose();
        }
    };

    return (
        <div
            className="modal fade show"
            style={{
                display: 'block',
                backgroundColor: 'rgba(0, 0, 0, 0.5)',
                zIndex: 1050
            }}
            onClick={handleBackdropClick}
            tabIndex="-1"
            role="dialog"
            aria-modal="true"
        >
            <div
                className={`modal-dialog ${sizeClasses[size] || sizeClasses.lg} modal-dialog-centered`}
                onClick={(e) => e.stopPropagation()}
            >
                <div className="modal-content" style={{ position: 'relative' }}>
                    {/* Close button on top right */}
                    <button
                        type="button"
                        className="btn-close"
                        onClick={onClose}
                        aria-label="Close"
                        style={{
                            position: 'absolute',
                            top: '1rem',
                            right: '1rem',
                            zIndex: 1060,
                            backgroundColor: 'white',
                            opacity: 0.8,
                            padding: '0.5rem'
                        }}
                    ></button>
                    
                    {title && (
                        <div className="modal-header">
                            <h5 className="modal-title">{title}</h5>
                        </div>
                    )}
                    <div className="modal-body">
                        {children}
                    </div>
                </div>
            </div>
        </div>
    );
}
