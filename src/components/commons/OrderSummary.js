import React, { useEffect } from 'react'
import { toast } from 'react-toastify'
import { updateActiveOrderAction } from '../actions/CartActions'

/**
 * OrderSummary
 * A compact, reusable summary card for orders.
 *
 * Props:
 * - title: string (e.g., "Order Ref1")
 * - trackingNumber: string
 * - items: Array<{ id: string|number, name: string, note?: string, price: number, quantity?: number }>
 * - discounts: Array<{ id: string|number, label: string }>
 * - summary: { discount: number, taxLabel?: string, tax: number, total: number }
 * - currency: string (default: 'RM')
 * - onEdit: (id) => void
 * - onDuplicate: (id) => void
 * - onDelete: (id) => void
 * - onSave: () => void
 * - onCheckout: () => void
 */
const OrderSummary = ({
    title = 'Order Ref1',
    trackingNumber = '',
    items = [],
    discounts = [],
    summary = { discount: 0, taxLabel: 'SST', tax: 0, total: 0 },
    currency = 'RM',
    onEdit,
    onDelete,
    onSave,
    onCheckout,
    // The following props enable matching OrderDetailsCard edit flow
    details = {},
    orderDetail = null,
    onOrderAdded = () => {},
    onEditLoading = () => {},
}) => {

    useEffect(()=>{
        console.log(items);
    }),[];

    // replicate OrderDetailsCard's edit flow when orderDetail is provided
    const isAddOrderDisabled = !details?.shipping_address || !details?.receiving_address || !details?.cart || !details?.cart?.length;

    const handleEditLikeDetailsCard = (id) => {
        if (isAddOrderDisabled) {
            const missingItems = [];
            if (!details?.shipping_address) missingItems.push('shipping address');
            if (!details?.receiving_address) missingItems.push('receiving address');
            if (!details?.cart || !details?.cart?.length) missingItems.push('cart items');
            toast.warning(`Cannot edit order. Missing: ${missingItems.join(', ')}`, {
                position: 'top-right',
                autoClose: 5000,
                hideProgressBar: false,
                closeOnClick: true,
                pauseOnHover: true,
                draggable: true,
            });
            return;
        }
        if (!id) {
            toast.warning('No order selected to edit');
            return;
        }
        const payload = { order_id: id };
        onEditLoading(true);
        updateActiveOrderAction(payload, (response, error) => {
            if (response) {
                onOrderAdded();
            } else if (error) {
                console.error('Error activating order for edit:', error);
            }
            onEditLoading(false);
        });
    }
    return (
        <div className='border rounded-3 p-3 shadow-sm' style={{ backgroundColor: 'rgba(248, 248, 248, 1)' }}>
            <div className='fw-semibold mb-2'>Order Summary</div>

            <div className='d-flex flex-column gap-3' style={{ backgroundColor: 'rgba(239, 239, 239, 1)' }}>
                {items.map((it) => (
                    <div key={it.id} className='bg-light-subtle p-3' style={{ backgroundColor: 'rgba(239, 239, 239, 1) !important' }}>
                        <div className='d-flex justify-content-between'>
                            <div>
                                <div className='d-flex align-items-center gap-2'>
                                    <span className='fw-semibold'>{title}</span>
                                    {trackingNumber ? <small className='text-muted'>Tracking Number</small> : null}
                                </div>
                                <div className='text-muted' style={{ fontSize: 12 }}>
                                    {it.name}{it.quantity ? ` x${it.quantity}` : ''}
                                </div>
                                {it.note ? (
                                    <div className='text-muted' style={{ fontSize: 12 }}>- {it.note}</div>
                                ) : null}
                            </div>
                            <div className='fw-semibold'>{currency}{Number(it.price || 0).toFixed(2)}</div>
                        </div>
                        <div className='d-flex gap-2 mt-2'>
                            <button
                                type='button'
                                className='btn btn-sm btn-light rounded-circle d-inline-flex align-items-center justify-content-center'
                                style={{ width: 28, height: 28 }}
                                onClick={() =>handleEditLikeDetailsCard(it.id)}
                            >
                                <i className='bi bi-pencil-fill'></i>
                            </button>
                            <button
                                type='button'
                                className='btn btn-sm btn-light rounded-circle d-inline-flex align-items-center justify-content-center'
                                style={{ width: 28, height: 28 }}
                                onClick={() => onDelete && onDelete(it.id)}
                            >
                                <i className='bi bi-trash3-fill'></i>
                            </button>
                        </div>
                    </div>
                ))}

                {discounts.length > 0 && (
                    <div className='d-flex justify-content-between'>
                        <span>Discount</span>
                        <span>{currency}{Number(summary.discount || 0).toFixed(2)}</span>
                    </div>
                )}
                <div className='d-flex justify-content-between'>
                    <span>{summary.subTotalLabel || 'Sub Total'}</span>
                    <span>{currency}{Number(summary.subTotal || 0).toFixed(2)}</span>
                </div>
                <div className='d-flex justify-content-between'>
                    <span>{summary.taxLabel || 'SST'}</span>
                    <span>{currency}{Number(summary.tax || 0).toFixed(2)}</span>
                </div>

                <div className='' style={{ borderBottom: '1px dashed #D0D0D0' }} />
                <div className='d-flex justify-content-between fw-semibold'>
                    <span className='text-uppercase'>Total</span>
                    <span>{currency}{Number(summary.total || 0).toFixed(2)}</span>
                </div>

                <div className='d-flex gap-3'>
                    <button type='button' className='btn btn-outline-danger bg-white rounded-pill flex-fill py-2' onClick={onSave}>Save</button>
                    <button type='button' className='btn btn-danger rounded-pill flex-fill py-2' onClick={onCheckout}>Checkout</button>
                </div>
            </div>
        </div>
    )
}

export default OrderSummary


