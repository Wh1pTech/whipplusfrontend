import moment from 'moment';
import {
    cardTypeOptions,
    CountryOptions,
    paymentTypeOptions,
    processorTypeOptions,
} from '@/components/constants/AppConstant';
import { ItemsDisplay } from '@/components/common';
import canAccess from '@/components/store/can';

function ReadField({ label, value, wide }) {
    return (
        <div
            className={
                wide ? 'col-12' : 'col-12 col-sm-6 col-lg-4 col-xl-3'
            }
        >
            <div className="ltxd-field">
                <label className="ltxd-label">{label}</label>
                <input type="text" className="ltxd-input" readOnly value={value ?? ''} />
            </div>
        </div>
    );
}

/** For CSS grid address columns (no Bootstrap col) */
function ReadFieldInline({ label, value }) {
    return (
        <div className="ltxd-field">
            <label className="ltxd-label">{label}</label>
            <input type="text" className="ltxd-input" readOnly value={value ?? ''} />
        </div>
    );
}

/**
 * Read-only logistics report detail — matches POS reference (grey shell, white card, sections).
 */
export default function LogisticsReportDetailLayout({
    transaction,
    contentRef,
    orderId,
    onBack,
    printContent,
    handleDownloadPDF,
    onEmail,
    printOrderInvoice,
    thermalPrintInvoice,
    airwayInvoicePrintInvoice,
    stateOptions,
    stateOptions2,
    addressOpen,
    setAddressOpen,
    loadingActions,
}) {
    const ship = transaction?.customer_shipping_address;
    const recv = transaction?.customer_receiving_address;
    // NinjaVan "customs declaration" flag can come back as number/string/boolean.
    // Normalize so we only show the Declaration Form when it's truly enabled.
    const dec = recv?.declaration_form;
    const isDeclarationEnabled =
        dec === 1 || dec === "1" || dec === true || dec === "true";

    const dateTimeStr = transaction?.created_at
        ? moment(transaction.created_at).format('DD-MM-YYYY, hh:mmA')
        : '';

    return (
        <div className="logistics-tx-detail-page logistics-report-detail-page">
            <div className="ltxd-page-shell">
                <div className="ltxd-main-card" ref={contentRef}>
                    <div className="ltxd-top-header ltxd-top-header--in-card lrd-detail-top d-flex flex-wrap justify-content-between align-items-center gap-3">
                        <div className="d-flex align-items-center gap-3 flex-wrap lrd-title-cluster">
                            <button
                                type="button"
                                className="ltxd-back"
                                onClick={onBack}
                                aria-label="Back"
                            >
                                <i className="bi bi-arrow-left ltxd-back__icon" aria-hidden="true" />
                            </button>
                            <h1 className="ltxd-page-title mb-0">Details</h1>
                        </div>
                        <div className="lrd-top-actions">
                            <button
                                type="button"
                                className="ltxd-btn-red-outline"
                                disabled={loadingActions}
                                onClick={() => printOrderInvoice(orderId)}
                            >
                                <i className="bi bi-printer" aria-hidden="true" />
                                Print Invoice
                            </button>
                            <button
                                type="button"
                                className="ltxd-btn-red-outline"
                                disabled={loadingActions}
                                onClick={() => thermalPrintInvoice(orderId)}
                            >
                                <i className="bi bi-printer" aria-hidden="true" />
                                Print Thermal Invoice
                            </button>
                            <button
                                type="button"
                                className="ltxd-btn-red-outline"
                                disabled={loadingActions}
                                onClick={() => airwayInvoicePrintInvoice(orderId)}
                            >
                                <i className="bi bi-printer" aria-hidden="true" />
                                Print Airway Invoice
                            </button>
                        </div>
                    </div>

                    <div className="ltxd-section-head-row lrd-section-head">
                        <h2 className="ltxd-section-title">Transaction Details</h2>
                        <div className="ltxd-section-actions lrd-section-actions">
                            <button
                                type="button"
                                className="ltxd-btn-grey-outline"
                                disabled={loadingActions}
                                onClick={onEmail}
                            >
                                <i className="bi bi-envelope" aria-hidden="true" />
                                Email
                            </button>
                            {canAccess('access', 'export reports') && (
                                <>
                                    <button
                                        type="button"
                                        className="ltxd-btn-grey-outline"
                                        disabled={loadingActions}
                                        onClick={() => printContent()}
                                    >
                                        <i className="bi bi-printer" aria-hidden="true" />
                                        Print
                                    </button>
                                    <button
                                        type="button"
                                        className="ltxd-btn-grey-outline"
                                        disabled={loadingActions}
                                        onClick={handleDownloadPDF}
                                    >
                                        <i className="bi bi-download" aria-hidden="true" />
                                        Download
                                    </button>
                                </>
                            )}
                        </div>
                    </div>

                    <div className="ltxd-form-grid">
                        <div className="row g-3">
                            <ReadField
                                label="Order Number"
                                value={transaction?.order?.order_number}
                            />
                            <ReadField
                                label="Tracking Number"
                                value={transaction?.order?.ninja_order_id}
                            />
                            <ReadField
                                label="Weight"
                                value={recv?.parcel_weight ?? '0'}
                            />
                            <ReadField
                                label="Amount"
                                value={
                                    transaction?.amount != null
                                        ? `RM ${transaction.amount}`
                                        : ''
                                }
                            />
                            <ReadField label="SKU" value={transaction?.order?.sku} />
                            {transaction?.status !== 'draft' && (
                                <ReadField
                                    label="Payment Method"
                                    value={
                                        paymentTypeOptions.find(
                                            (item) => item.value === transaction?.payment_method
                                        )?.label || ''
                                    }
                                />
                            )}
                            <ReadField
                                label="Customer Name"
                                value={
                                    transaction?.customer?.name ||
                                    ship?.name ||
                                    ''
                                }
                            />
                            <ReadField
                                label="Branch"
                                value={transaction?.user?.branch?.business_name}
                            />
                            <ReadField label="Date & Time" value={dateTimeStr} wide />
                        </div>

                        {parseFloat(transaction?.order?.payment_method_amount) > 0 && (
                            <div className="row g-3 mt-1">
                                <ReadField
                                    label="Bank Name"
                                    value={recv?.bank_name}
                                />
                                <ReadField
                                    label="Bank Account Name"
                                    value={recv?.bank_account_name}
                                />
                                <ReadField
                                    label="Bank Account Number"
                                    value={recv?.bank_account_number}
                                />
                                <ReadField label="Cod Price" value={recv?.cod_price} />
                                <ReadField
                                    label="Payable Amount"
                                    value={recv?.minimum_payable_amount}
                                />
                            </div>
                        )}

                        {transaction?.order?.payment_method === 'card' && (
                            <div className="row g-3 mt-1">
                                <ReadField
                                    label="Reference Number"
                                    value={
                                        transaction?.order?.transaction_reference ||
                                        transaction?.transaction_reference_number
                                    }
                                />
                                <ReadField
                                    label="Card Type"
                                    value={
                                        cardTypeOptions.find(
                                            (item) => item.value === transaction?.order?.card_type
                                        )?.label || ''
                                    }
                                />
                                <ReadField
                                    label="Processor Type"
                                    value={
                                        processorTypeOptions.find(
                                            (item) =>
                                                item.value === transaction?.order?.processor_type
                                        )?.label || ''
                                    }
                                />
                            </div>
                        )}
                    </div>

                    <div className="ltxd-section-block ltxd-section-block--divider">
                        <div className="ltxd-address-bar">
                            <div className="ltxd-address-bar-left">
                                <h2 className="ltxd-section-title">Address</h2>
                            </div>
                            <button
                                type="button"
                                className="ltxd-btn-chevron"
                                onClick={() => setAddressOpen(!addressOpen)}
                                aria-expanded={addressOpen}
                                aria-label={addressOpen ? 'Collapse address' : 'Expand address'}
                            >
                                <i
                                    className={`bi bi-chevron-${addressOpen ? 'up' : 'down'}`}
                                    aria-hidden="true"
                                />
                            </button>
                        </div>

                        {addressOpen && (
                            <div className="ltxd-address-columns">
                                <div className="ltxd-address-col">
                                    <div className="ltxd-subhead ltxd-subhead--ship">
                                        Shipping Details
                                    </div>
                                    <div className="ltxd-address-fields-grid">
                                        <ReadFieldInline label="Full Name" value={ship?.name} />
                                        <ReadFieldInline
                                            label="Email Address"
                                            value={ship?.email}
                                        />
                                        <ReadFieldInline
                                            label="Phone Number"
                                            value={ship?.mobile_number}
                                        />
                                        <ReadFieldInline label="Address 1" value={ship?.street_name} />
                                        <ReadFieldInline label="Address 2" value={ship?.street_name_2} />
                                        <ReadFieldInline label="Area" value={ship?.area} />
                                        <ReadFieldInline label="City" value={ship?.city} />
                                        <ReadFieldInline label="Postcode" value={ship?.postcode} />
                                        <ReadFieldInline
                                            label="State"
                                            value={
                                                stateOptions?.find(
                                                    (item) => item.value === ship?.state
                                                )?.label || ship?.state
                                            }
                                        />
                                        <ReadFieldInline
                                            label="Country"
                                            value={
                                                CountryOptions?.find(
                                                    (item) => item.value === ship?.country
                                                )?.label || ship?.country
                                            }
                                        />
                                    </div>
                                </div>
                                <div className="ltxd-address-col">
                                    <div className="ltxd-subhead ltxd-subhead--recv">
                                        Receiver Details
                                    </div>
                                    <div className="ltxd-address-fields-grid">
                                        <ReadFieldInline label="Full Name" value={recv?.name} />
                                        <ReadFieldInline
                                            label="Email Address"
                                            value={recv?.email}
                                        />
                                        <ReadFieldInline
                                            label="Phone Number"
                                            value={recv?.mobile_number}
                                        />
                                        <ReadFieldInline label="Address 1" value={recv?.street_name} />
                                        <ReadFieldInline label="Address 2" value={recv?.street_name_2} />
                                        <ReadFieldInline label="Area" value={recv?.area} />
                                        <ReadFieldInline label="City" value={recv?.city} />
                                        <ReadFieldInline label="Postcode" value={recv?.postcode} />
                                        <ReadFieldInline
                                            label="State"
                                            value={
                                                stateOptions2?.find(
                                                    (item) => item.value === recv?.state
                                                )?.label || recv?.state
                                            }
                                        />
                                        <ReadFieldInline
                                            label="Country"
                                            value={
                                                CountryOptions?.find(
                                                    (item) => item.value === recv?.country
                                                )?.label || recv?.country
                                            }
                                        />
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                        {isDeclarationEnabled && (
                        <div className="mt-4 pt-2">
                            <div className="ltxd-declaration-pos">
                                <h3 className="ltxd-declaration-title">Declaration Form</h3>
                                <div className="row g-4 align-items-start lrd-declaration-row">
                                    <div className="col-12 col-md-6 col-lg-4">
                                        <label className="ltxd-label d-block mb-2">Item Image</label>
                                        {recv?.item_image_url ? (
                                            <img
                                                src={recv.item_image_url}
                                                alt=""
                                                className="img-fluid rounded border"
                                                style={{
                                                    maxWidth: '100%',
                                                    maxHeight: 220,
                                                    objectFit: 'contain',
                                                }}
                                            />
                                        ) : (
                                            <div className="ltxd-item-image-placeholder">Item Image</div>
                                        )}
                                    </div>
                                    <div className="col-12 col-md-6 col-lg-4">
                                        <div className="mb-3">
                                            <label className="ltxd-label">Declaration Name</label>
                                            <input
                                                type="text"
                                                className="ltxd-input"
                                                readOnly
                                                value={recv?.declaration_name || ''}
                                            />
                                        </div>
                                        <div className="mb-3">
                                            <label className="ltxd-label">Product Name</label>
                                            <input
                                                type="text"
                                                className="ltxd-input"
                                                readOnly
                                                value={recv?.product_item || ''}
                                            />
                                        </div>
                                        <div>
                                            <label className="ltxd-label">Item Description</label>
                                            <textarea
                                                className="ltxd-input"
                                                style={{ minHeight: 88, resize: 'none' }}
                                                readOnly
                                                value={recv?.item_description || ''}
                                            />
                                        </div>
                                    </div>
                                    <div className="col-12 col-lg-4">
                                        <label className="ltxd-label d-block mb-2">Items</label>
                                        <div className="ltxd-declaration-items-table ltxd-items-table-wrap">
                                            <ItemsDisplay items={recv?.items} valueAsCurrency />
                                        </div>
                                    </div>
                                </div>
                                {recv?.authorzie_letter_url && (
                                    <div className="mt-3">
                                        <a
                                            href={recv.authorzie_letter_url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="ltxd-btn-grey-outline"
                                        >
                                            <i className="bi bi-file-earmark-text me-1" />
                                            View MSGS / Commercial Invoice / Packing List
                                        </a>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
