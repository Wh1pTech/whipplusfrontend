/**
 * Transaction detail top bar — back, title, Invoice / Thermal / Airway (POS logistics reference).
 * Use inCard on /logistics/transaction/[id] so the bar sits inside the main white card with body content.
 */
export default function TransactionHeader({
    router,
    loading,
    orderId,
    printOrderInvoice,
    thermalPrintInvoice,
    airwayInvoicePrintInvoice,
    inCard = false,
    title,
}) {
    const heading =
        (typeof title === 'string' && title.trim()) || 'Kedai Logistic';
    const inner = (
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
            <div className="d-flex align-items-center gap-2">
                <button
                    type="button"
                    className="ltxd-back"
                    onClick={() => router.back()}
                    aria-label="Back"
                >
                    <i className="bi bi-chevron-left ltxd-back__icon" aria-hidden="true" />
                </button>
                <h1 className="ltxd-page-title mb-0">{heading}</h1>
            </div>
            <div className="d-flex flex-wrap gap-2 justify-content-end">
                <button
                    type="button"
                    className="ltxd-btn-red-outline"
                    disabled={loading}
                    onClick={() => printOrderInvoice(orderId)}
                >
                    <i className="bi bi-file-earmark-text" aria-hidden="true" />
                    Invoice
                </button>
                <button
                    type="button"
                    className="ltxd-btn-red-outline"
                    disabled={loading}
                    onClick={() => thermalPrintInvoice(orderId)}
                >
                    <i className="bi bi-printer" aria-hidden="true" />
                    Thermal
                </button>
                <button
                    type="button"
                    className="ltxd-btn-red-outline"
                    disabled={loading}
                    onClick={() => airwayInvoicePrintInvoice(orderId)}
                >
                    <i className="bi bi-printer" aria-hidden="true" />
                    Airway
                </button>
            </div>
        </div>
    );

    if (inCard) {
        return (
            <div className="ltxd-top-header ltxd-top-header--in-card">
                {inner}
            </div>
        );
    }

    return (
        <div className="ltxd-top-header">
            <div className="container-fluid px-3 px-md-4 py-3">{inner}</div>
        </div>
    );
}
