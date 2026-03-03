'use client';

import moment from 'moment';

// --- 1. Reusable Component for Read-Only Inputs ---
const InfoRow = ({ label, value, name }) => (
    <div className="form-group col-md-8 row mb-3">
        <label className="col-sm-3 col-form-label text-secondary">{label}</label>
        <div className="col-sm-9">
            <input
                type="text"
                name={name}
                className="form-control"
                value={value || ''}
                readOnly
            />
        </div>
    </div>
);

export default function TransactionForm({ formik1, transaction, editTransaction }) {
    
    // --- 2. Simplify Accessors (Prevent deep nesting repetition) ---
    const order = transaction?.order || {};
    const receiver = transaction?.customer_receiving_address || {};
    const customer = transaction?.customer || {};
    const branch = transaction?.branch || {};
    const shipping = transaction?.customer_shipping_address || {};

    // Conditionals
    const showBankDetails = order?.payment_method_amount > 0;
    const showCardDetails = order?.payment_method === "card";
    const isDraft = transaction?.status === "draft";

    return (
        <form onSubmit={formik1.handleSubmit}>
            <div className="d-flex flex-column">
                
                {/* --- Basic Order Info --- */}
                <InfoRow label="Order Number" value={order.order_number} />
                <InfoRow label="Tracking Number" value={order.ninja_order_id} />
                <InfoRow label="Weight" value={order.parcel_weight || receiver.parcel_weight} />
                <InfoRow label="Amount" value={`RM ${transaction?.amount || ''}`} />
                <InfoRow label="SKU" value={order.sku} />

                {/* --- Payment Method (Editable) --- */}
                {!isDraft && (
                    <div className="form-group col-md-8 row mb-3">
                        <label className="col-sm-3 col-form-label text-secondary">Payment Method</label>
                        <div className="col-sm-9">
                            <select 
                                className="form-control" 
                                name="payment_method" 
                                onChange={formik1.handleChange} 
                                value={formik1.values.payment_method} 
                                disabled={!editTransaction}
                            >
                                <option value="cod">Cash On Delivery</option>
                                <option value="cash">Cash</option>
                                <option value="card">Card</option>
                                <option value="wallet">Wallet</option>
                            </select>
                        </div>
                    </div>
                )}

                {/* --- Bank Details (Conditional) --- */}
                {showBankDetails && (
                    <>
                        <InfoRow label="Bank Name" value={receiver.bank_name} />
                        <InfoRow label="Bank Account Name" value={receiver.bank_account_name} />
                        <InfoRow label="Bank Account Number" value={receiver.bank_account_number} />
                        <InfoRow label="COD Price" value={order.cod_price} />
                        <InfoRow label="Payable Amount" value={order.minimum_payable_amount} />
                    </>
                )}

                {/* --- Card Details (Conditional) --- */}
                {showCardDetails && (
                    <>
                        <InfoRow label="Reference Number" value={order.transaction_reference || transaction?.transaction_reference_number} />
                        <InfoRow label="Card Type" value={order.card_type} />
                        <InfoRow label="Processor Type" value={order.processor_type} />
                    </>
                )}

                {/* --- Customer & Branch Info --- */}
                <InfoRow label="Customer Name" value={customer.name || shipping.name} />
                <InfoRow label="Branch" value={branch.business_name} />
                <InfoRow label="Date" value={moment(transaction?.updated_at).format('DD/MM/YYYY')} />
                <InfoRow label="Time" value={moment(transaction?.updated_at).format('HH:mm:ss')} />
            
            </div>

            {/* --- Action Buttons --- */}
            {editTransaction && (
                <div className='text-end mt-3'>
                    <button 
                        className='btn btn-primary' 
                        disabled={formik1.isSubmitting}
                        type="submit"
                    >
                        {formik1.isSubmitting ? "Loading..." : "Save"}
                    </button>
                </div>
            )}
        </form>
    );
}
