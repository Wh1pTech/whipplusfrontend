/**
 * TransactionHeader Component
 * Reusable header component for transaction detail pages
 * Includes back button, title, and action buttons
 */

// 1. Reusable Component for Consistent Styling
const HeaderButton = ({ onClick, icon, label, variant = 'primary', outline = false, disabled, loading }) => {
    const btnClass = outline ? `btn btn-outline-${variant}` : `btn btn-${variant}`;
    
    return (
        <button
            className={`${btnClass} d-flex align-items-center`}
            disabled={disabled || loading}
            onClick={onClick}
            // Move styles to CSS class if possible, otherwise use this single source of truth
            style={{ borderRadius: '8px', padding: '8px 16px' }} 
        >
            <i className={`bi bi-${icon} me-2`}></i>
            {label}
        </button>
    );
};

export default function TransactionHeader({ 
    router, 
    loading, 
    orderId, 
    can, 
    printOrderInvoice, 
    thermalPrintInvoice, 
    airwayInvoicePrintInvoice, 
    editTransaction, 
    setEditTransaction, 
    formik1, 
    showAddress, 
    setShowAddress, 
    editAddress, 
    setEditAddress, 
    setShowEmailModal, 
    printContent, 
    handleDownloadPDF 
}) {

    // 2. Logic Extraction (Handlers)
    const handleEditTransaction = () => {
        if (editTransaction) {
            formik1.handleSubmit();
        } else {
            setEditTransaction(true);
        }
    };

    return (
        <div className="bg-white shadow-sm border-bottom sticky-top" style={{ zIndex: 100 }}>
            <div className="container-fluid py-3">
                <div className="d-flex flex-column flex-md-row justify-content-between align-items-center gap-3">
                    
                    {/* Left Side: Back Button & Title */}
                    <div className="d-flex align-items-center w-100 w-md-auto">
                        <button
                            className="btn btn-outline-primary me-3 d-flex align-items-center"
                            onClick={() => router.back()}
                            style={{ 
                                borderColor: 'var(--default-color)', 
                                color: 'var(--default-color)',
                                borderRadius: '8px',
                                padding: '8px 16px'
                            }}
                        >
                            <i className="bi bi-arrow-left me-2"></i>
                            Back
                        </button>
                        <div>
                            <h1 className="fs-22 fw-bold mb-0 text-dark">Kedai Logistic</h1>
                            <h2 className="fs-18 fw-semibold mb-0 text-secondary">Transaction Details</h2>
                        </div>
                    </div>

                    {/* Right Side: Actions Toolbar */}
                    <div className="d-flex flex-wrap gap-2 justify-content-md-end w-100">
                        
                        {/* Print Group */}
                        <HeaderButton 
                            label="Invoice" 
                            icon="printer" 
                            loading={loading} 
                            onClick={() => printOrderInvoice(orderId)} 
                        />
                        <HeaderButton 
                            label="Thermal" 
                            icon="printer" 
                            loading={loading} 
                            onClick={() => thermalPrintInvoice(orderId)} 
                        />
                        <HeaderButton 
                            label="Airway" 
                            icon="printer" 
                            loading={loading} 
                            onClick={() => airwayInvoicePrintInvoice(orderId)} 
                        />

                        {/* Admin/Edit Actions */}
                        {can("access", "update orders") && (
                            <>
                                <HeaderButton 
                                    label={editTransaction ? "Save Transaction" : "Edit Transaction"}
                                    icon={editTransaction ? "check-lg" : "pencil"} 
                                    outline={true}
                                    loading={loading}
                                    onClick={handleEditTransaction}
                                />

                                {showAddress && (
                                    <HeaderButton 
                                        label={editAddress ? "Lock Address" : "Edit Address"}
                                        icon={editAddress ? "lock-fill" : "pencil"}
                                        outline={true}
                                        loading={loading}
                                        onClick={() => setEditAddress(!editAddress)}
                                    />
                                )}
                                
                                <HeaderButton 
                                    label={showAddress ? "Hide Address" : "Show Address"}
                                    icon={showAddress ? "eye-slash" : "eye"}
                                    outline={true}
                                    loading={loading}
                                    onClick={() => setShowAddress(!showAddress)}
                                />
                            </>
                        )}

                        {/* General Actions */}
                        <HeaderButton label="Email" icon="envelope" outline={true} loading={loading} onClick={() => setShowEmailModal(true)} />
                        <HeaderButton label="Print" icon="printer" outline={true} loading={loading} onClick={() => printContent()} />
                        <HeaderButton label="Download" icon="download" outline={true} loading={loading} onClick={handleDownloadPDF} />
                    </div>
                </div>
            </div>
        </div>
    );
}
