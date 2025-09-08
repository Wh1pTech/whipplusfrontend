import React, { useEffect } from 'react';
import { toast } from 'react-toastify';
import { addNewOrderAction } from '../actions/OrderActions';
import { updateActiveOrderAction } from '../actions/CartActions';

const OrderDetailsCard = ({
    title = 'Order Details',
    details = [],
    onEdit = () => { },
    onAdd = () => { },
    onOrderAdded = () => { },
    onEditLoading = () => { },
    addLabel = 'Add Order',
    editLabel = 'Edit',
    className = '',
    orderDetail,
    index
}) => {
    useEffect(() => {
        console.log('data', details, index);
    }, [details, orderDetail, index]);

    const addOrderButton = () => {
        // Check if button is disabled
        if (isAddOrderDisabled) {
            const missingItems = [];
            if (!details.shipping_address) missingItems.push('shipping address');
            if (!details.receiving_address) missingItems.push('receiving address');
            if (!details.cart || !details.cart.length) missingItems.push('cart items');
            
            toast.warning(`Cannot add order. Missing: ${missingItems.join(', ')}`, {
                position: "top-right",
                autoClose: 5000,
                hideProgressBar: false,
                closeOnClick: true,
                pauseOnHover: true,
                draggable: true,
            });
            return;
        }

        console.log(details.shipping_address, details.receiving_address, details.cart);
        if (details.shipping_address && details.receiving_address && details.cart && details.cart.length) {
            addNewOrderAction({order_id: details.order.id}, (response, error) => {
                if (response) {
                    console.log('Order added successfully:', response);
                    // Call the onOrderAdded callback to refresh order data
                    onOrderAdded();
                } else if (error) {
                    console.error('Error adding order:', error);
                    // You can add error handling here
                }
            })
        }
    }

    const handleEditButton = () => {
        // Apply the same validation as Add Order
        if (isAddOrderDisabled) {
            const missingItems = [];
            if (!details.shipping_address) missingItems.push('shipping address');
            if (!details.receiving_address) missingItems.push('receiving address');
            if (!details.cart || !details.cart.length) missingItems.push('cart items');

            toast.warning(`Cannot edit order. Missing: ${missingItems.join(', ')}`, {
                position: "top-right",
                autoClose: 5000,
                hideProgressBar: false,
                closeOnClick: true,
                pauseOnHover: true,
                draggable: true,
            });
            return;
        }
        const orderId = orderDetail?.id;
        if (!orderId) {
            toast.warning('No order selected to edit');
            return;
        }
        const payload = { order_id: orderId };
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

    // Check if both addresses are null to determine if add order should be disabled
    const isAddOrderDisabled = !details.shipping_address || !details.receiving_address || !details.cart || !details.cart.length;
    
    return (
        <div className={`rounded p-3 ${className} m-2 index-${index}`} style={{ backgroundColor: 'rgba(248, 248, 248, 1)' }}>
            <div className="d-flex align-items-center justify-content-between mb-2">
                <div className="fw-semibold">{title}</div>
                <div className="d-flex gap-2">
                    {orderDetail?.id && details?.order?.id && (orderDetail.id !== details.order.id) && (
                        <button 
                            type="button" 
                            className="btn d-flex align-items-center" 
                            style={{
                                backgroundColor: 'white',
                                border: '1px solid #e0e0e0',
                                color: '#333',
                                width: '96px',
                                height: '40px',
                                borderRadius: '64px',
                                paddingTop: '10px',
                                paddingRight: '20px',
                                paddingBottom: '10px',
                                paddingLeft: '20px',
                                gap: '10px',
                                opacity: 1
                            }}
                            onClick={handleEditButton}
                        >
                            <i className="bi bi-pencil-square" style={{ color: '#333' }} /> {editLabel}
                        </button>
                    )}
                    <button 
                        type="button" 
                        className="btn btn-sm rounded-pill d-flex align-items-center gap-2"
                        style={{
                            backgroundColor: 'white',
                            border: '1px solid #e0e0e0',
                            color: '#333',
                            padding: '6px 12px'
                        }}
                        onClick={addOrderButton}
                        // disabled={isAddOrderDisabled}
                        // title={isAddOrderDisabled ? 'Shipping and receiving addresses are required to add order' : ''}
                    >
                        <i className="bi bi-plus-lg" style={{ color: '#333' }} /> {addLabel}
                    </button>
                    
                </div>
            </div>

            <div className="mt-2">
                <ul className="list-unstyled mb-0">
                    <li key='row-1' className="mb-2">
                         <div className="text-muted small">Order-Number</div>
                        <div className="fw-normal">{orderDetail?.order_number}</div>
                    </li>
                </ul>
            </div>
        </div>
    )
}

export default OrderDetailsCard


