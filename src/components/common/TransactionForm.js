'use client';

import moment from 'moment';

const Field = ({ label, value, name, children, inputClassName = '' }) => (
    <div className="ltxd-field col-lg-3 col-md-6">
        <label className="ltxd-label" htmlFor={name}>{label}</label>
        {children || (
            <input
                id={name}
                type="text"
                name={name}
                className={`ltxd-input ${inputClassName}`.trim()}
                value={value ?? ''}
                readOnly
            />
        )}
    </div>
);

const PAYMENT_LABELS = {
    cod: 'Cash On Delivery',
    cash: 'Cash',
    card: 'Card',
    wallet: 'Wallet',
};

export default function TransactionForm({ formik1, transaction, editTransaction }) {
    const order = transaction?.order || {};
    const receiver = transaction?.customer_receiving_address || {};
    const customer = transaction?.customer || {};
    const branch = transaction?.branch || {};
    const shipping = transaction?.customer_shipping_address || {};

    const showBankDetails = order?.payment_method_amount > 0;
    const showCardDetails = order?.payment_method === 'card';
    const isDraft = transaction?.status === 'draft';

    const dateTimeStr = transaction?.updated_at
        ? moment(transaction.updated_at).format('DD-MM-YYYY, hh:mmA')
        : '';

    return (
        <form onSubmit={formik1.handleSubmit}>
            <div className="ltxd-form-grid">
                <div className="row g-3">
                    <Field label="Order Number" name="order_number" value={order.order_number} />
                    <Field label="Tracking Number" name="tracking" value={order.ninja_order_id} />
                    <Field label="Weight" name="weight" value={order.parcel_weight || receiver.parcel_weight} />
                    <Field
                        label="Amount"
                        name="amount"
                        value={
                            transaction?.amount !== undefined && transaction?.amount !== null && transaction?.amount !== ''
                                ? `RM ${transaction.amount}`
                                : ''
                        }
                        inputClassName="ltxd-input--amount"
                    />

                    <Field label="SKU" name="sku" value={order.sku} />

                    {isDraft && !editTransaction ? (
                        <Field
                            label="Payment Method"
                            name="payment_method_ro"
                            value={PAYMENT_LABELS[order.payment_method] || order.payment_method || '—'}
                        />
                    ) : (
                        <div className="ltxd-field col-lg-3 col-md-6">
                            <label className="ltxd-label" htmlFor="payment_method">Payment Method</label>
                            <select
                                id="payment_method"
                                name="payment_method"
                                className="ltxd-input"
                                onChange={formik1.handleChange}
                                value={
                                    ['cod', 'cash', 'card', 'wallet'].includes(formik1.values.payment_method)
                                        ? formik1.values.payment_method
                                        : 'cod'
                                }
                                disabled={!editTransaction}
                            >
                                <option value="cod">Cash On Delivery</option>
                                <option value="cash">Cash</option>
                                <option value="card">Card</option>
                                <option value="wallet">Wallet</option>
                            </select>
                        </div>
                    )}

                    {showCardDetails && (
                        <>
                            <Field
                                label="Reference Number"
                                name="ref"
                                value={order.transaction_reference || transaction?.transaction_reference_number}
                            />
                            <Field label="Card Type" name="card_type" value={order.card_type} />
                            <Field label="Processor Type" name="processor" value={order.processor_type} />
                        </>
                    )}

                    <Field label="Customer Name" name="cust" value={customer.name || shipping.name} />
                    <Field label="Branch" name="branch" value={branch.business_name} />
                    <Field label="Date & Time" name="dt" value={dateTimeStr} />
                </div>

                {showBankDetails && (
                    <div className="row g-3 mt-2">
                        <Field label="Bank Name" name="bn" value={receiver.bank_name} />
                        <Field label="Bank Account Name" name="ban" value={receiver.bank_account_name} />
                        <Field label="Bank Account Number" name="bac" value={receiver.bank_account_number} />
                        <Field label="COD Price" name="codp" value={order.cod_price} />
                        <Field label="Payable Amount" name="pma" value={order.minimum_payable_amount} />
                    </div>
                )}
            </div>

        </form>
    );
}
