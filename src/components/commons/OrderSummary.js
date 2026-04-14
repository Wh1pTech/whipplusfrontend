import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { useRouter } from 'next/router';
import { updateActiveOrderAction, AddToCartAction, SaveOrderAsDraftAction, removeSurchargeAmountAction } from '../actions/CartActions';
import DiscountPopup from '@/components/commons/DiscountPopup';
import DeleteOrderModal from '@/components/modals/DeleteOrderModal';
import ConfirmModal from '@/components/modals/ConfirmModal';
import PaymentModal from '../modals/PaymentModal';
import PaymentReferenceModal from '../modals/PaymentReferenceModal';
import CashReceiptModal from '../modals/CashReceiptModal';
import EmailReceiptModal from '../modals/EmailReceiptModal';
import EinvoiceReceiptModal from '../modals/EinvoiceReceiptModal';
import EwalletModal from '../modals/EwalletModal';
import { useDispatch, useSelector } from 'react-redux';
import { setActiveOrderData, setIsCashModalOpen, setOrders } from '@/redux/auth/user.slice';
import { payemntMethodsSelectAction, removeOrderAction, saveOrderAction } from '../actions/OrderActions';

/**
 * OrderSummary
 * A compact, reusable summary card for orders.
 *
 * Props:
 * - title: string (e.g., "Order Ref1")
 * - trackingNumber: string
 * - items: Array<{ id: string|number, name: string, note?: string, price: number, quantity?: number }>
 * - discounts: Array<{ id: string|number, label: string }>
 * - selectedCategory: string|null
 * - setSelectedCategory: (category: string) => void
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
    selectedCategory = null,
    setSelectedCategory = () => { },
    summary = { discount: 0, taxLabel: 'SST', tax: 0, total: 0 },
    currency = 'RM',
    onEdit,
    onDelete,
    onSave = () => { },
    onCheckout,
    // The following props enable matching OrderDetailsCard edit flow
    details = {},
    orderDetail = null,
    onOrderAdded = () => { },
    onOrderDeleted = () => { },
    onEditLoading = () => { },
    // Cart items props
    cartItemsData = {},
    setUpdateCart = () => { },
    updateCart = 0,
}) => {
    const [showDiscountModal, setShowDiscountModal] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [deleteOrderId, setDeleteOrderId] = useState(null);
    const [deleteLoading, setDeleteLoading] = useState(false);
    const [paymentType, setPaymentType] = useState('cash');
    const [selectedEwallet, setSelectedEwallet] = useState('');
    const [cartData, setCartData] = useState(cartItemsData && cartItemsData.cart ? cartItemsData.cart : [])
    // const [quantity, setQuantity] = useState({ quantity: 0, product_slug: "" });
    // const [showDetail, setShowDetail] = useState({ show: false, productId: '' });

    // Payment Modal States
    const [showPaymentModal, setShowPaymentModal] = useState(false);
    const [hidePaymentModal, setHidePaymentModal] = useState(false);
    const [paymentModalTrigger, setPaymentModalTrigger] = useState(0);
    const [emailReceiptModal, setEmailReceiptModal] = useState(false);
    const [einvoiceReceiptModal, setEinvoiceReceiptModal] = useState(false);
    const [showEwalletModal, setShowEwalletModal] = useState(false);
    const [cartLoading, setCartLoading] = useState(false);
    const [isSingleOrder, setIsSingleOrder] = useState(false);
    const [surchargeDeleteLoading, setSurchargeDeleteLoading] = useState(false);
    const [showSurchargeConfirmModal, setShowSurchargeConfirmModal] = useState(false);
    const [surchargeOrderId, setSurchargeOrderId] = useState(null);

    const dispatch = useDispatch();
    const router = useRouter();
    const activeOrderData = useSelector(state => state.data.activeOrderData);
    const isCashModalOpen = useSelector(state => state.data.isCashModalOpen);
    const user = useSelector(state => state.data.user);

    useEffect(() => {
        console.log(items);
    }, [items]);

    useEffect(() => {
        if (activeOrderData?.payment_method) {
            setPaymentType(activeOrderData?.payment_method);
        } else {
            setPaymentType('cash');
        }
    }, [activeOrderData?.payment_method]);

    // Update cart data when cartItemsData changes
    useEffect(() => {
        setCartData(cartItemsData && cartItemsData.cart ? cartItemsData.cart : []);
        console.log(cartItemsData?.cart);
    }, [cartItemsData?.cart]);


    // const addToCart = (payload) => {
    //     AddToCartAction(payload, (response, err) => {
    //         if (response) {
    //             setUpdateCart(updateCart + 1);
    //         } else {
    //             console.log(err);
    //             console.log(payload);
    //         }
    //     })
    // };

    const handleSelectPaymentType = (type) => {
        let payload = {
            payment_method: type
        }
        setPaymentType(type);
        dispatch(setActiveOrderData({ ...activeOrderData, payment_method: type }));
        payemntMethodsSelectAction(payload, (response, err) => {
            if (response) {
                // Payment method updated successfully
                console.log(response);
                console.log(payload);
            }
        });
    };

    const handleDeleteClick = (orderId) => {
        setDeleteOrderId(orderId);
        setShowDeleteModal(true);
        console.log(orderId);
    };

    const handleDeleteConfirm = () => {
        if (!deleteOrderId) return;

        setDeleteLoading(true);
        const payload = { order_id: deleteOrderId };

        removeOrderAction(payload, (response, error) => {
            setDeleteLoading(false);
            if (response) {
                toast.success('Order deleted successfully');
                setShowDeleteModal(false);
                setDeleteOrderId(null);
                onOrderDeleted();

            } else if (error) {
                toast.error('Failed to delete order');
                console.error('Delete order error:', error);
            }
        });
    };

    const handleDeleteCancel = () => {
        setShowDeleteModal(false);
        setDeleteOrderId(null);
        setDeleteLoading(false);
        console.log('Delete cancel');
    };

    const handleDeleteSurchargeClick = (orderId) => {
        setSurchargeOrderId(orderId);
        setShowSurchargeConfirmModal(true);
    };

    const handleSurchargeConfirm = () => {
        if (!surchargeOrderId) return;

        setSurchargeDeleteLoading(true);
        const payload = { order_id: surchargeOrderId };

        removeSurchargeAmountAction(payload, (response, error) => {
            setSurchargeDeleteLoading(false);
            setShowSurchargeConfirmModal(false);
            setSurchargeOrderId(null);
            if (response) {
                toast.success('Surcharge amount removed successfully');
                onOrderAdded(); // Refresh the order data
            } else if (error) {
                toast.error('Failed to remove surcharge amount');
                console.error('Delete surcharge error:', error);
            }
        });
    };

    const handleSurchargeCancel = () => {
        setShowSurchargeConfirmModal(false);
        setSurchargeOrderId(null);
        setSurchargeDeleteLoading(false);
    };

    const handleSaveAsDraft = () => {
        if (details.orders.length) {
            console.log((details.order.rts_amount > 0) || (details.cart && details.cart.length) || (details.shipping_address && details.receiving_address));
            console.log((details.shipping_address && details.receiving_address));
            console.log(details.order.rts_amount);
            console.log(details.cart);
            // return;
            if ((details.order.rts_amount > 0) || details.cart.length || (details.shipping_address && details.receiving_address)) {
                SaveOrderAsDraftAction((response, err) => {
                    if (response) {
                        console.log('Order saved as draft successfully:', response);

                        onOrderDeleted();
                    } else if (err) {
                        console.error('Error saving order as draft:', err);
                    }
                });
            } else {
                toast.warning(
                    'Please make order first'
                )
            }
        }
    };

    // Payment Modal Handlers
    const handleCheckout = () => {
        if (user && user.plugin_active && !user.cache) {
            toast.error('Please activate the plugin to checkout', {
                toastId: 'pluginNotActivated',
            });
            return false;
        }
        console.log('Handle Checkout', details);
        console.log(cartData);
        if (selectedCategory) {
            if (details && details.cart && details.cart.length === 0 && !details.order.rts_amount) {
                toast.error('Your Cart is Empty!', {
                    toastId: 'cartEmpty',
                });
                return false;
            }

            const hasUpsellZero = details.cart.some(item =>
                item.product?.categories?.some(cat => cat.is_upsell === 0)
            );

            if (hasUpsellZero) {
                if (!details.shipping_address) {
                    toast.error('Please fill in the shipping address', {
                        toastId: 'addressNotFilled',
                    });
                    return false;
                }

                if (!details.receiving_address) {
                    toast.error('Please fill in the receiving address', {
                        toastId: 'addressNotFilled',
                    });
                    return false;
                }
            }
            if (paymentType == 'wallet' && !selectedEwallet) {
                toast.error('Please select a wallet', {
                    toastId: 'walletNotSelected',
                });
                return false;
            }
        }


        let payload = {
            payment_method: paymentType,
            customer_id: cartItemsData?.customer?.id || null,
            order_id: cartItemsData?.order?.id || null,
            e_wallet_label: selectedEwallet
        }
        try {
            const paperlessUploadId = localStorage.getItem('ups_paperless_upload_id');
            const paperlessCustomerContext = localStorage.getItem('ups_paperless_customer_context');
            if (paperlessUploadId) payload.paperless_upload_id = Number(paperlessUploadId);
            if (paperlessCustomerContext) payload.paperless_customer_context = paperlessCustomerContext;
        } catch (e) {
            // ignore
        }

        setShowPaymentModal(true);
        setCartLoading(true);

        saveOrderAction(payload, (response, err) => {
            if (response) {
                dispatch(setActiveOrderData(response.data));
                if (response.orders) {
                    dispatch(setOrders(response.orders));
                }
                localStorage.setItem('order_number', response?.data?.order_number);
                setCartLoading(false);
            } else {
                setCartLoading(false);
                console.log(err);
            }
        });
    };

    // Payment Modal Effects
    useEffect(() => {
        console.log("🔍 [PAYMENT FLOW DEBUG] OrderSummary hidePaymentModal useEffect triggered");
        console.log("🔍 [PAYMENT FLOW DEBUG] hidePaymentModal:", hidePaymentModal);
        console.log("🔍 [PAYMENT FLOW DEBUG] paymentType:", paymentType);
        console.log("🔍 [PAYMENT FLOW DEBUG] paymentModalTrigger:", paymentModalTrigger);

        if (hidePaymentModal) {
            console.log("🔍 [PAYMENT FLOW DEBUG] OrderSummary hidePaymentModal is true, processing payment flow");
            setShowPaymentModal(false);

            if (paymentType === "card") {
                console.log("🔍 [PAYMENT FLOW DEBUG] OrderSummary Payment type is CARD, showing reference modal");
                const modalReferenceElement = document.getElementById('paymentReferenceModal');
                if (modalReferenceElement) {
                    modalReferenceElement.removeAttribute('aria-hidden');
                    const referencemodal = new bootstrap.Modal(modalReferenceElement);
                    if (referencemodal) {
                        console.log("🔍 [PAYMENT FLOW DEBUG] OrderSummary Showing reference modal");
                        referencemodal.show();
                    }
                }
            } else {
                console.log("🔍 [PAYMENT FLOW DEBUG] OrderSummary Payment type is NOT card, showing cash modal");
                dispatch(setIsCashModalOpen(true));
            }

            // Reset hidePaymentModal state after processing
            console.log("🔍 [PAYMENT FLOW DEBUG] OrderSummary Resetting hidePaymentModal to false");
            setHidePaymentModal(false);
        }
    }, [hidePaymentModal, paymentType, paymentModalTrigger]);

    useEffect(() => {
        if (emailReceiptModal) {
            setEmailReceiptModal(false);
            dispatch(setIsCashModalOpen(false));
            const modalReferenceElement = document.getElementById('emailReceiptModal');
            const referencemodal = new bootstrap.Modal(modalReferenceElement);
            if (referencemodal) {
                referencemodal.show();
            }
        }
        if (einvoiceReceiptModal) {
            dispatch(setIsCashModalOpen(false));
            setEinvoiceReceiptModal(false);
            const modalReferenceElementeinvoice = document.getElementById('einvoiceReceiptModal');
            const referencemodaleinvoice = new bootstrap.Modal(modalReferenceElementeinvoice);
            if (referencemodaleinvoice) {
                referencemodaleinvoice.show();
            }
        }
    }, [emailReceiptModal, einvoiceReceiptModal]);

    // replicate OrderDetailsCard's edit flow when orderDetail is provided
    const isAddOrderDisabled = !details?.shipping_address || !details?.receiving_address || !details?.cart || !details?.cart?.length;

    const handleEditLikeDetailsCard = (id) => {
        console.log('details', details, id);
        if (isAddOrderDisabled) {
            const missingItems = [];
            if (!details?.order?.shipping_address) missingItems.push('shipping address');
            if (!details?.order?.receiving_address) missingItems.push('receiving address');
            if (!details?.cart || !details?.cart?.length) missingItems.push('cart items');
            console.log(details?.cart?.find(item => item.product?.categories?.some(cat => cat.is_upsell === 1))?.product?.categories[0]?.slug);
            if (details?.cart?.length > 0 && details?.cart?.some(item => item.product?.categories?.some(cat => cat.is_upsell === 1))) {
                setSelectedCategory(details?.cart?.find(item => item.product?.categories?.some(cat => cat.is_upsell === 1))?.product?.categories[0]?.slug);
            } else if (details?.order?.rts_amount) {
                setSelectedCategory("rts");
            } else {
                setSelectedCategory(null);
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
        }


        const payload = { order_id: id };
        onEditLoading(true);
        updateActiveOrderAction(payload, (response, error) => {
            if (response) {
                // Set order ID as query parameter
                router.push({
                    pathname: router.pathname,
                    query: { ...router.query, order_id: id }
                });
                onOrderAdded();
            } else if (error) {
                console.error('Error activating order for edit:', error);
                console.log(payload);
            }
            onEditLoading(false);
        });
    }
    return (
        <>
            <div className='border rounded-3 p-3 shadow-sm' style={{ backgroundColor: 'rgba(248, 248, 248, 1)' }}>
                <div className='fw-semibold mb-2'>Order Summary</div>


                <div className='d-flex flex-column gap-3' style={{ backgroundColor: 'rgba(239, 239, 239, 1)' }}>
                    {items.map((it) => (
                        <div key={it.id} className='bg-light-subtle p-3' style={{ backgroundColor: 'rgba(239, 239, 239, 1) !important' }}>
                            {/* {JSON.stringify(it.shipping_price)} */}
                            <div className='d-flex justify-content-between'>
                                <div>
                                    <div className='d-flex align-items-center gap-2'>
                                        <span className='fw-semibold'>{title || 'Order'} {it.order_number ? `${it.order_number}` : ''}</span>
                                    </div>
                                    <div className='text-muted' style={{ fontSize: 12 }}>
                                        {it?.receiving_address?.name ? `Receiver Name: ${it.receiving_address.name}` : ''}
                                    </div>
                                    <div className='text-muted' style={{ fontSize: 12 }}>
                                        {it?.receiving_address?.parcel_weight ? `Parcel Weight: ${it.receiving_address.parcel_weight}` : ''}
                                    </div>
                                    {it.note ? (
                                        <div className='text-muted' style={{ fontSize: 12 }}>- {it.note}</div>
                                    ) : null}
                                </div>
                                <div className='fw-semibold'>{currency}{Number(it.payment_method_amount > 0 ? it.cod_total_amount : it.total_amount_with_tax || 0).toFixed(2)}</div>
                            </div>
                            {it.shipping_price > 0 && (
                                <div className='d-flex justify-content-between mt-2'>
                                    <div className='ms-3'>
                                        <div className='d-flex align-items-center gap-2'>
                                            <span className='rounded-pill px-2 py-1'>Shipping Price</span>
                                            <div className='text-muted' style={{ fontSize: 12 }}>
                                                {it?.discount_id &&
                                                    (<>
                                                        <span className='rounded-pill px-2 py-1'>(Discount</span>
                                                        <span className='text-muted' style={{ fontSize: 12 }}>{currency}{Number(it?.discount_value || 0).toFixed(2)})</span>
                                                    </>
                                                    )}
                                            </div>
                                        </div>
                                        {it?.note ? (
                                            <div className='text-muted' style={{ fontSize: 12 }}>- {it?.note}</div>
                                        ) : null}
                                    </div>
                                    <div className='text-end'>{currency}{Number(it?.shipping_price || 0).toFixed(2)}</div>
                                </div>
                            )}
                            {it.emergency_fuel_surcharge > 0 && (
                                <div className='d-flex justify-content-between mt-2'>
                                    <div className='ms-3'>
                                        <div className='d-flex align-items-center gap-2'>
                                            <span className='rounded-pill px-2 py-1'>Emergency Fuel Surcharge</span>
                                        </div>
                                    </div>
                                    <div className='text-end'>{currency}{Number(it?.emergency_fuel_surcharge || 0).toFixed(2)}</div>
                                </div>
                            )}
                            {it.surcharge_amount > 0 && (
                                <>
                                    <div className='d-flex justify-content-between mt-2'>
                                        <div className='ms-3'>
                                            <div className='d-flex align-items-center gap-2'>
                                                <span className='rounded-pill px-2 py-1'>Country Surcharge</span>
                                            </div>
                                        </div>
                                        <div className='d-flex align-items-center gap-2'>
                                            <div className='text-end'>{currency}{Number(it?.surcharge_amount || 0).toFixed(2)}</div>
                                            <button
                                                type='button'
                                                className='btn btn-sm btn-light rounded-circle d-inline-flex align-items-center justify-content-center'
                                                style={{ width: 24, height: 24 }}
                                                onClick={() => handleDeleteSurchargeClick(it.id)}
                                                disabled={surchargeDeleteLoading}
                                                title='Remove surcharge'
                                            >
                                                <i className='bi bi-x-lg' style={{ fontSize: '12px' }}></i>
                                            </button>
                                        </div>

                                    </div>
                                </>
                            )}
                            {it.carts.map((cart) => (
                                cart.product?.categories.some(cat => cat.is_upsell === 1) && (
                                    <div className='d-flex flex-column gap-2 mt-2'>
                                        <div className='d-flex justify-content-between' key={cart.id}>
                                            <div className='ms-3'>
                                                <div className='d-flex align-items-center gap-2'>
                                                    <span className='rounded-pill px-2 py-1'>{cart?.product_name || cart?.product?.title}</span>
                                                    {/* {cart?.product?.categories?.[0]?.title && (
                                                            <span className='badge bg-primary'>{cart.product.categories[0].title}</span>
                                                        )} */}
                                                    <div className='text-muted' style={{ fontSize: 12 }}>
                                                        {/* {cart?.size && `Size: ${cart.size}`} */}
                                                        {cart?.quantity ? ` x${cart?.quantity}` : ''}
                                                    </div>
                                                    {(cart.product?.price * cart.quantity) != cart?.amount &&
                                                        (<div className='text-muted' style={{ fontSize: 12 }}>
                                                            (Discount {currency}{Number(cart.product?.price * cart.quantity - cart?.amount || 0).toFixed(2)})

                                                        </div>)}
                                                </div>
                                                {cart?.note ? (
                                                    <div className='text-muted' style={{ fontSize: 12 }}>- {cart?.note}</div>
                                                ) : null}
                                            </div>
                                            <div className='text-end'>{currency}{Number(cart?.amount || 0).toFixed(2)}</div>
                                        </div>

                                    </div>

                                )
                            ))}
                            {it?.payment_method_amount > 0 && (
                                <div className='d-flex justify-content-between mt-2'>
                                    <div className='ms-3'>
                                        <div className='d-flex align-items-center gap-2'>
                                            <span className='rounded-pill px-2 py-1'>COD Amount</span>
                                            <div className='text-muted' style={{ fontSize: 12 }}>
                                                {/* {cart?.size && `Size: ${cart.size}`} */}
                                            </div>
                                        </div>
                                        {it?.note ? (
                                            <div className='text-muted' style={{ fontSize: 12 }}>- {it?.note}</div>
                                        ) : null}
                                    </div>
                                    <div className='text-end'>{currency}{Number(it?.payment_method_amount || 0).toFixed(2)}</div>
                                </div>
                            )}

                            {it?.insurance_amount > 0 && (
                                <div className='d-flex justify-content-between mt-2'>
                                    <div className='ms-3'>
                                        <div className='d-flex align-items-center gap-2'>
                                            <span className='rounded-pill px-2 py-1'>Insurance Amount</span>
                                            <div className='text-muted' style={{ fontSize: 12 }}>
                                                {/* {cart?.size && `Size: ${cart.size}`} */}
                                            </div>
                                        </div>
                                        {it?.note ? (
                                            <div className='text-muted' style={{ fontSize: 12 }}>- {it?.note}</div>
                                        ) : null}
                                    </div>
                                    <div className='text-end'>{currency}{Number(it?.insurance_amount || 0).toFixed(2)}</div>
                                </div>
                            )}

                            {it.cold_chain_amount > 0 && (
                                <div className='d-flex justify-content-between mt-2'>
                                    <div className='ms-3'>
                                        <div className='d-flex align-items-center gap-2'>
                                            <span className='rounded-pill px-2 py-1'>Cold Chain Amount</span>
                                            <div className='text-muted' style={{ fontSize: 12 }}>
                                                {/* {cart?.size && `Size: ${cart.size}`} */}
                                            </div>
                                        </div>
                                        {it?.note ? (
                                            <div className='text-muted' style={{ fontSize: 12 }}>- {it?.note}</div>
                                        ) : null}
                                    </div>
                                    <div className='text-end'>{currency}{Number(it?.cold_chain_amount || 0).toFixed(2)}</div>
                                </div>
                            )}
                            {it.rts_amount > 0 && (
                                <>
                                    <div className='d-flex justify-content-between mt-2'>
                                        <div className='ms-3'>
                                            <div className='d-flex align-items-center gap-2'>
                                                <span className='rounded-pill px-2 py-1'>Tracking Number</span>
                                            </div>
                                        </div>
                                        <div className='text-end'>{(it?.ninja_order_id || 'No tracking number')}</div>
                                    </div>
                                    <div className='d-flex justify-content-between mt-2'>
                                        <div className='ms-3'>
                                            <div className='d-flex align-items-center gap-2'>
                                                <span className='rounded-pill px-2 py-1'>RTS Amount</span>
                                                <div className='text-muted' style={{ fontSize: 12 }}>
                                                    {/* {cart?.size && `Size: ${cart.size}`} */}
                                                </div>
                                            </div>
                                            {it?.note ? (
                                                <div className='text-muted' style={{ fontSize: 12 }}>- {it?.note}</div>
                                            ) : null}
                                        </div>
                                        <div className='text-end'>{currency}{Number(it?.rts_amount || 0).toFixed(2)}</div>
                                    </div>
                                </>
                            )}


                            <div className='d-flex justify-content-between mt-2'>
                                <div className='ms-3'>
                                    <div className='d-flex align-items-center gap-2'>
                                        <span className='rounded-pill px-2 py-1'>Sub Total</span>
                                        <div className='text-muted' style={{ fontSize: 12 }}>
                                            {/* {cart?.size && `Size: ${cart.size}`} */}
                                        </div>
                                    </div>
                                </div>
                                <div className='text-end'>{currency}{it?.payment_method_amount > 0 ? Number(it?.cod_actual_order_amount || 0).toFixed(2) : Number(it?.total_amount || 0).toFixed(2)}</div>
                            </div>

                            <div className='d-flex justify-content-between mt-2'>
                                <div className='ms-3'>
                                    <div className='d-flex align-items-center gap-2'>
                                        <span className='rounded-pill px-2 py-1'>SST</span>
                                        <div className='text-muted' style={{ fontSize: 12 }}>
                                            {/* {cart?.size && `Size: ${cart.size}`} */}
                                        </div>
                                    </div>
                                </div>
                                <div className='text-end'>{currency}{it?.payment_method_amount > 0 ? Number(it?.cod_tax || 0).toFixed(2) : Number(it?.tax_amount || 0).toFixed(2)}</div>
                            </div>
                            {it?.sg_tax > 0 &&

                                <div className='d-flex justify-content-between mt-2'>
                                    <div className='ms-3'>
                                        <div className='d-flex align-items-center gap-2'>
                                            <span className='rounded-pill px-2 py-1'>{it?.tax_name_for_another_country || 'GST'}</span>
                                            <div className='text-muted' style={{ fontSize: 12 }}>
                                                {/* {cart?.size && `Size: ${cart.size}`} */}
                                            </div>
                                        </div>
                                    </div>
                                    <div className='text-end'>{currency}{Number(it?.sg_tax || 0).toFixed(2)}</div>
                                </div>
                            }
                            {it?.custom_duties > 0 && (
                                <div className='d-flex justify-content-between mt-2'>
                                    <div className='ms-3'>
                                        <div className='d-flex align-items-center gap-2'>
                                            <span className='rounded-pill px-2 py-1'>Custom Duties</span>
                                        </div>
                                    </div>
                                    <div className='text-end'>{currency}{Number(it?.custom_duties || 0).toFixed(2)}</div>
                                </div>
                            )}
                            {it?.round_off &&

                                <div className='d-flex justify-content-between mt-2'>
                                    <div className='ms-3'>
                                        <div className='d-flex align-items-center gap-2'>
                                            <span className='rounded-pill px-2 py-1'>Round Off</span>
                                            <div className='text-muted' style={{ fontSize: 12 }}>
                                                {/* {cart?.size && `Size: ${cart.size}`} */}
                                            </div>
                                        </div>
                                    </div>
                                    <div className='text-end'>{currency}{it?.payment_method_amount > 0 ? Number(it?.cod_round_off || 0).toFixed(2) : Number(it?.round_off || 0).toFixed(2)}</div>
                                </div>
                            }

                            <div className='d-flex gap-2 mt-2'>
                                <button
                                    type='button'
                                    className='btn btn-sm btn-light rounded-circle d-inline-flex align-items-center justify-content-center'
                                    style={{ width: 28, height: 28 }}
                                    onClick={() => handleEditLikeDetailsCard(it.id)}
                                >
                                    <i className='bi bi-pencil-fill'></i>
                                </button>
                                <button
                                    type='button'
                                    className='btn btn-sm btn-light rounded-circle d-inline-flex align-items-center justify-content-center'
                                    style={{ width: 28, height: 28 }}
                                    onClick={() => handleDeleteClick(it.id)}
                                >
                                    <i className='bi bi-trash3-fill'></i>
                                </button>
                            </div>
                        </div>
                    ))}

                    <div className='d-flex justify-content-between'>
                        <span>{summary.subTotalLabel || 'Sub Total'}</span>
                        <span>{currency}{Number(summary.subTotal || 0).toFixed(2)}</span>
                    </div>
                    {(summary?.discount_amount > 0) && (
                        <div className='d-flex justify-content-between'>
                            <span>Discount</span>
                            <span>{currency}{Number(summary.discount_amount || 0).toFixed(2)}</span>
                        </div>
                    )}
                    <div className='d-flex justify-content-between'>
                        <span>{summary.taxLabel || 'SST'}</span>
                        <span>{currency}{Number(summary.tax || 0).toFixed(2)}</span>
                    </div>
                    {(summary && summary?.gstTax) ? <div className='d-flex justify-content-between'>
                        <span>{summary?.gstTaxLabel || 'Tax'}</span>
                        <span>{currency}{Number(summary?.gstTax || 0).toFixed(2)}</span>
                    </div> : null}
                    {(summary && summary?.surcharge) ? <div className='d-flex justify-content-between'>
                        <span>Surcharge</span>
                        <span>{currency}{Number(summary?.surcharge || 0).toFixed(2)}</span>
                    </div> : null}
                    {(summary && summary?.customDuties) ? <div className='d-flex justify-content-between'>
                        <span>Custom Duties</span>
                        <span>{currency}{Number(summary?.customDuties || 0).toFixed(2)}</span>
                    </div> : null}
                    {(summary && summary?.roundOffLabel) ? <div className='d-flex justify-content-between'>
                        <span>{summary?.roundOffLabel || 'Round Off'}</span>

                        <span>{currency}{Number((items || []).reduce((acc, item) => {
                            return acc + Number(item?.payment_method_amount > 0 ? item?.cod_round_off : item?.round_off || 0);
                        }, 0)).toFixed(2)}</span>
                    </div> : null}
                    <div className='' style={{ borderBottom: '1px dashed #D0D0D0' }} />
                    <div className='d-flex justify-content-between fw-semibold'>
                        <span className='text-uppercase'>Total</span>
                        <span>{currency}{Number(summary.total || 0).toFixed(2)}</span>
                    </div>

                    {/* Add Discount Button */}
                    <div className='d-flex justify-content-center'>
                        <button
                            onClick={() => setShowDiscountModal(true)}
                            className='border-0 py-2 w-100 bg-light rounded'
                        >
                            + Add Discount
                        </button>
                    </div>

                    {/* Payment Method Selection */}
                    <div className='d-flex flex-column'>
                        <span className='mb-2 text-center'>Payment Method</span>
                        <div className='d-flex flex-row gap-2' style={{ overflowX: 'hidden', flexWrap: 'nowrap' }}>
                            <div className='d-flex flex-column align-items-center justify-content-center' style={{ minWidth: '80px', flex: '1' }}>
                                <div
                                    className={`border rounded cursor-pointer d-flex align-items-center justify-content-center ${((paymentType == 'cash') || (paymentType == 'cod')) ? "bg-danger text-white" : "bg-white"}`}
                                    style={{
                                        width: '60px',
                                        height: '60px',
                                        border: ((paymentType == 'cash') || (paymentType == 'cod')) ? '2px solid #D61B44' : '1px solid #dee2e6'
                                    }}
                                    onClick={() => { handleSelectPaymentType('cash'); setSelectedEwallet("") }}
                                >
                                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                        <path d="M12 1V23M17 5H9.5C8.57174 5 7.6815 5.36875 7.02513 6.02513C6.36875 6.6815 6 7.57174 6 8.5C6 9.42826 6.36875 10.3185 7.02513 10.9749C7.6815 11.6313 8.57174 12 9.5 12H14.5C15.4283 12 16.3185 12.3687 16.9749 13.0251C17.6313 13.6815 18 14.5717 18 15.5C18 16.4283 17.6313 17.3185 16.9749 17.9749C16.3185 18.6313 15.4283 19 14.5 19H6" stroke={((paymentType == 'cash') || (paymentType == "cod")) ? "white" : "#303030"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                    </svg>
                                </div>
                                <span className='cursor-pointer mt-2 text-center' style={{ fontSize: '12px' }} onClick={() => { handleSelectPaymentType('cash'); setSelectedEwallet("") }}>Cash</span>
                            </div>
                            <div className='d-flex flex-column align-items-center justify-content-center' style={{ minWidth: '80px', flex: '1' }}>
                                <div
                                    className={`border rounded cursor-pointer d-flex align-items-center justify-content-center ${paymentType == 'card' ? "bg-danger text-white" : "bg-white"}`}
                                    style={{
                                        width: '60px',
                                        height: '60px',
                                        border: paymentType == 'card' ? '2px solid #D61B44' : '1px solid #dee2e6'
                                    }}
                                    onClick={() => { handleSelectPaymentType('card'); setSelectedEwallet("") }}
                                >
                                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                        <path d="M1 10H23M3 4H21C22.1046 4 23 4.89543 23 6V18C23 19.1046 22.1046 20 21 20H3C1.89543 20 1 19.1046 1 18V6C1 4.89543 1.89543 4 3 4Z" stroke={paymentType == 'card' ? "white" : "#303030"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                    </svg>
                                </div>
                                <span className='cursor-pointer mt-2 text-center' style={{ fontSize: '12px' }} onClick={() => { handleSelectPaymentType('card'); setSelectedEwallet("") }}>Card</span>
                            </div>
                            <div className='d-flex flex-column align-items-center justify-content-center' style={{ minWidth: '80px', flex: '1' }}>
                                <div
                                    className={`border rounded cursor-pointer d-flex align-items-center justify-content-center ${paymentType == 'wallet' ? "bg-danger text-white" : "bg-white"}`}
                                    style={{
                                        width: '60px',
                                        height: '60px',
                                        border: paymentType == 'wallet' ? '2px solid #D61B44' : '1px solid #dee2e6'
                                    }}
                                    onClick={() => { handleSelectPaymentType('wallet'); setShowEwalletModal(true) }}
                                >
                                    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
                                        <path fillRule="evenodd" clipRule="evenodd" d="M6 0C7.10457 0 8 0.895431 8 2V6C8 7.10457 7.10457 8 6 8H2C0.895431 8 0 7.10457 0 6V2C0 0.89543 0.895431 0 2 0H6ZM6 2H2V6H6V2Z" fill={paymentType == 'wallet' ? "white" : "#303030"} />
                                        <path fillRule="evenodd" clipRule="evenodd" d="M16 0C17.1046 0 18 0.895431 18 2V6C18 7.10457 17.1046 8 16 8H12C10.8954 8 10 7.10457 10 6V2C10 0.89543 10.8954 0 12 0H16ZM16 2H12V6H16V2Z" fill={paymentType == 'wallet' ? "white" : "#303030"} />
                                        <path d="M12 11C12 10.4477 11.5523 10 11 10C10.4477 10 10 10.4477 10 11V17C10 17.5523 10.4477 18 11 18C11.5523 18 12 17.5523 12 17V11Z" fill={paymentType == 'wallet' ? "white" : "#303030"} />
                                        <path d="M15 11C15 10.4477 14.5523 10 14 10C13.4477 10 13 10.4477 13 11V12.5C13 13.0523 13.4477 13.5 14 13.5C14.5523 13.5 15 13.0523 15 12.5V11Z" fill={paymentType == 'wallet' ? "white" : "#303030"} />
                                        <path d="M14 14.5C14.5523 14.5 15 14.9477 15 15.5V17C15 17.5523 14.5523 18 14 18C13.4477 18 13 17.5523 13 17V15.5C13 14.9477 13.4477 14.5 14 14.5Z" fill={paymentType == 'wallet' ? "white" : "#303030"} />
                                        <path fillRule="evenodd" clipRule="evenodd" d="M6 10C7.10457 10 8 10.8954 8 12V16C8 17.1046 7.10457 18 6 18H2C0.895431 18 0 17.1046 0 16V12C0 10.8954 0.895431 10 2 10H6ZM6 12H2V16H6V12Z" fill={paymentType == 'wallet' ? "white" : "#303030"} />
                                    </svg>
                                </div>
                                <span className='cursor-pointer mt-2 text-center' style={{ fontSize: '12px' }} onClick={() => { handleSelectPaymentType('wallet'); setShowEwalletModal(true) }}>E-Wallet</span>
                            </div>
                        </div>
                    </div>

                    <div className='d-flex gap-3'>
                        <button type='button' className='btn btn-outline-danger bg-white rounded-pill flex-fill py-2' onClick={handleSaveAsDraft}>Save</button>
                        <button type='button' className='btn btn-danger rounded-pill flex-fill py-2' onClick={handleCheckout} disabled={cartLoading}>
                            {cartLoading ? "Loading..." : "Checkout"}
                        </button>
                    </div>
                </div>
            </div>
            {showDiscountModal && (
                <DiscountPopup
                    showDiscountModal={showDiscountModal}
                    setShowDiscountModal={setShowDiscountModal}
                    setUpdateCart={() => onOrderAdded()}
                />
            )}
            <DeleteOrderModal
                show={showDeleteModal}
                onClose={handleDeleteCancel}
                onConfirm={handleDeleteConfirm}
                orderId={deleteOrderId}
                loading={deleteLoading}
            />
            <ConfirmModal
                show={showSurchargeConfirmModal}
                onClose={handleSurchargeCancel}
                onConfirm={handleSurchargeConfirm}
                title="Remove Country Surcharge"
                message="Are you sure you want to remove the country surcharge? This action cannot be undone."
                confirmText="Yes, Remove"
                cancelText="Cancel"
                confirmButtonClass="btn-danger"
                loading={surchargeDeleteLoading}
                icon="bi-exclamation-triangle"
                iconColor="text-warning"
            />

            {/* Payment Modals */}
            {showPaymentModal && (
                <PaymentModal
                    // isSingleOrder={isSingleOrder} 
                    showPaymentModal={showPaymentModal}
                    type={paymentType}
                    setShowPaymentModal={(data) => setShowPaymentModal(data)}
                    activeOrderData={details}
                    setHidePaymentModal={(data) => setHidePaymentModal(data)}
                    setPaymentModalTrigger={setPaymentModalTrigger}
                    orderId={details?.order?.id}
                />
            )}

            <PaymentReferenceModal />

            {isCashModalOpen && (
                <CashReceiptModal
                    isCashModalOpen={isCashModalOpen}
                    setEmailReceiptModal={(data) => setEmailReceiptModal(data)}
                    isSingleOrder={isSingleOrder}
                    orders={details.orders?.map((el => el.id))}
                    setEinvoiceReceiptModal={(data) => setEinvoiceReceiptModal(data)}
                />
            )}

            <EmailReceiptModal />
            <EinvoiceReceiptModal />

            {showEwalletModal && (
                <EwalletModal
                    show={showEwalletModal}
                    onclose={() => setShowEwalletModal(false)}
                    activeOrderData={details?.order}
                    orderId={details?.order?.id}
                    selectedEwallet={selectedEwallet}
                    onSelectEwallet={(data) => setSelectedEwallet(data)}
                />
            )}
        </>
    )
}

export default OrderSummary


