import React, { useEffect, useState } from 'react'
import { AddToCartAction, CreateProductColdChainAction, CreateProductInsuranceAction, CreateProductRtsAction, } from '../actions';
import { useDispatch, useSelector } from 'react-redux';
import { setActiveOrderData, setIsCashModalOpen, setOrders } from '@/redux/auth/user.slice';
import { useRouter } from 'next/router';
import { payemntMethodsSelectAction, removeShippingCostAction, saveOrderAction } from '../actions/OrderActions';
import { toast } from 'react-toastify';
import PaymentModal from '../modals/PaymentModal';
import PaymentReferenceModal from '../modals/PaymentReferenceModal';
import CashReceiptModal from '../modals/CashReceiptModal';
import EmailReceiptModal from '../modals/EmailReceiptModal';
import EinvoiceReceiptModal from '../modals/EinvoiceReceiptModal';
import DiscountPopup from '@/components/commons/DiscountPopup';
import EwalletModal from '../modals/EwalletModal';

const Order = ({ updateCart, cartItemsData, setUpdateCart, ordersData }) => {
    const [cartData, setCartData] = useState(cartItemsData && cartItemsData.cart ? cartItemsData.cart : []);
    const [quantity, setQuantity] = useState({ quantity: 0, product_slug: "" });
    const [cartLoading, setCartLoading] = useState(false);
    const [cartAmount, setCartAmount] = useState(cartItemsData && cartItemsData.order ? cartItemsData.order : {});
    const [showDetail, setShowDetail] = useState({ show: false, productId: '' });
    const [hidePaymentModal, setHidePaymentModal] = useState(false);
    const [paymentModalTrigger, setPaymentModalTrigger] = useState(0);
    const [showPaymentModal, setShowPaymentModal] = useState(false);
    const [emailReceiptModal, setEmailReceiptModal] = useState(false);
    const [einvoiceReceiptModal, setEinvoiceReceiptModal] = useState(false);
    const activeOrderData = useSelector(state => state.data.activeOrderData);
    const [showEwalletModal, setShowEwalletModal] = useState(false);
    const [selectedEwallet, setSelectedEwallet] = useState(cartItemsData?.order?.e_wallet_label || '');
    const [paymentType, setPaymentType] = useState('cash');
    const dispatch = useDispatch();
    const router = useRouter();
    // const user = useSelector(state => state.data.user);
    const pathName = router.asPath;
    let slug = router.query.category;
    let currentCategory = localStorage.getItem('current_cat') || slug;
    const [customerData, setCustomerData] = useState(cartItemsData && cartItemsData.customer ? cartItemsData.customer : null);
    const [showDiscountModal, setShowDiscountModal] = useState(false);
    const [isSingleOrder, setIsSingleOrder] = useState(false);
    // const [showCashBalanceModal, setShowCashBalanceModal] = useState(false);
    // const [cashBalanceConfirmed, setCashBalanceConfirmed] = useState(false);
    const isCashModalOpen = useSelector(state => state.data.isCashModalOpen);
    const handleAddQuantity = (payload) => {
        setQuantity({ quantity: payload.quantity + 1, product_slug: payload.product_slug });
    }
    const handleRemoveQuantity = (payload) => {
        if (payload.quantity > 0 && quantity.quantity > 0) {
            setQuantity({ quantity: payload.quantity - 1, product_slug: payload.product_slug });
        } else {
            setQuantity({ quantity: 0, product_slug: payload.product_slug });
        }
    }
    const deleteCartItem = (slug) => {
        addToCart({ quantity: 0, product_slug: slug });
    };

    useEffect(() => {
        if (activeOrderData?.payment_method) {
            setPaymentType(activeOrderData?.payment_method)
        } else {
            setPaymentType('cash');
        }
    }, [activeOrderData?.payment_method]);

    // Reset hidePaymentModal when payment type changes
    useEffect(() => {
        console.log("🔍 [PAYMENT FLOW DEBUG] Payment type changed useEffect triggered");
        console.log("🔍 [PAYMENT FLOW DEBUG] New paymentType:", paymentType);
        console.log("🔍 [PAYMENT FLOW DEBUG] Current hidePaymentModal before reset:", hidePaymentModal);
        console.log("🔍 [PAYMENT FLOW DEBUG] Resetting hidePaymentModal to false due to payment type change");
        setHidePaymentModal(false);
    }, [paymentType]);

    const addToCart = (payload) => {
        AddToCartAction(payload, (response, err) => {
            if (response) {
                setUpdateCart(updateCart + 1);
            } else {
                console.log(err);
            }
        })
    };

    const handleSaveOrder = () => {
        console.log("🔍 [PAYMENT FLOW DEBUG] handleSaveOrder called");
        console.log("🔍 [PAYMENT FLOW DEBUG] Current paymentType:", paymentType);
        console.log("🔍 [PAYMENT FLOW DEBUG] Current hidePaymentModal:", hidePaymentModal);
        console.log("🔍 [PAYMENT FLOW DEBUG] Current isCashModalOpen:", isCashModalOpen);

        console.log("activeOrderData", activeOrderData?.rts_amount);
        if (cartData && cartData.length === 0 && (!activeOrderData?.rts_amount || activeOrderData?.rts_amount == '0.00' || activeOrderData?.rts_amount == '')) {
            toast.error('Your Cart is Empty!', {
                toastId: 'cartEmpty',
            });
            return false;
        };
        if (ordersData && ordersData.length > 1) {
            router.push(`/logistics/menu/${currentCategory || "new-order"}/products/checkout`);
            return false;
        }
        const upsellProducts = cartData.filter(item => {
            return item.product.categories.filter(cat => cat.is_upsell == 1).length > 0;
        })

        if ((!cartItemsData.receiving_address || !cartItemsData.shipping_address) && (!activeOrderData?.rts_amount || activeOrderData?.rts_amount == '0.00' || activeOrderData?.rts_amount == '') && (upsellProducts.length !== cartData.length)) {
            toast.error('Address not found. Please provide your shipping and receiving address.', {
                toastId: 'addressNotFound',
            });
            // Router.push(`/logistics/menu/${currentCategory || "new-order"}/sender-detail`);
        } else {
            // If payment type is cash, show cash balance modal first
            // if (paymentType === 'cash' && !cashBalanceConfirmed) {
            //     setShowCashBalanceModal(true);
            //     setCashBalanceConfirmed(true);
            //     return false;
            // }
            // Proceed with normal checkout process
            if (paymentType == 'wallet' && !selectedEwallet) {
                toast.error('Please select a wallet', {
                    toastId: 'walletNotSelected',
                });
                return false;
            }
            setIsSingleOrder(true);
            // setShowCashBalanceModal(false);
            let payload = {
                payment_method: paymentType,
                customer_id: customerData?.id || null,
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


            console.log("🔍 [PAYMENT FLOW DEBUG] Setting showPaymentModal to true");
            setShowPaymentModal(true);
            // setCashBalanceConfirmed(false);

            setCartLoading(true);
            // setShowCashBalanceModal(false);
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
            })

        }
    };
    useEffect(() => {
        console.log("🔍 [PAYMENT FLOW DEBUG] hidePaymentModal useEffect triggered");
        console.log("🔍 [PAYMENT FLOW DEBUG] hidePaymentModal:", hidePaymentModal);
        console.log("🔍 [PAYMENT FLOW DEBUG] paymentType:", paymentType);
        console.log("🔍 [PAYMENT FLOW DEBUG] isCashModalOpen:", isCashModalOpen);
        console.log("🔍 [PAYMENT FLOW DEBUG] paymentModalTrigger:", paymentModalTrigger);

        if (hidePaymentModal) {
            console.log("🔍 [PAYMENT FLOW DEBUG] hidePaymentModal is true, processing payment flow");
            // Get the modal instance
            setShowPaymentModal(false);
            console.log("🔍 [PAYMENT FLOW DEBUG] setShowPaymentModal(false) called");

            // if (paymentType === "card") {
            //     console.log("🔍 [PAYMENT FLOW DEBUG] Payment type is CARD, showing reference modal");
            //     const modalReferenceElement = document.getElementById('paymentReferenceModal');
            //     console.log("🔍 [PAYMENT FLOW DEBUG] modalReferenceElement found:", !!modalReferenceElement);
            //     if (modalReferenceElement) {
            //         // Remove aria-hidden before showing modal
            //         modalReferenceElement.removeAttribute('aria-hidden');
            //         const referencemodal = new bootstrap.Modal(modalReferenceElement);
            //         if (referencemodal) {
            //             console.log("🔍 [PAYMENT FLOW DEBUG] Showing reference modal");
            //             referencemodal.show();
            //         }
            //     }
            // } else {
            console.log("🔍 [PAYMENT FLOW DEBUG] Payment type is NOT card, showing cash modal");
            console.log("🔍 [PAYMENT FLOW DEBUG] Calling dispatch(setIsCashModalOpen(true))");
            dispatch(setIsCashModalOpen(true));
            console.log("🔍 [PAYMENT FLOW DEBUG] dispatch(setIsCashModalOpen(true)) completed");
            // }

            // Reset hidePaymentModal state after processing
            console.log("🔍 [PAYMENT FLOW DEBUG] Resetting hidePaymentModal to false");
            setHidePaymentModal(false);
        }
    }, [hidePaymentModal, paymentType, paymentModalTrigger]);
    useEffect(() => {
        if (emailReceiptModal) {
            setEmailReceiptModal(false);
            dispatch(setIsCashModalOpen(false));
            const modalReferenceElement = document.getElementById('emailReceiptModal');
            if (modalReferenceElement) {
                // Remove aria-hidden before showing modal
                modalReferenceElement.removeAttribute('aria-hidden');
                const referencemodal = new bootstrap.Modal(modalReferenceElement);
                if (referencemodal) {
                    referencemodal.show();
                }
            }
        }
        if (einvoiceReceiptModal) {
            dispatch(setIsCashModalOpen(false));
            setEinvoiceReceiptModal(false);
            const modalReferenceElementeinvoice = document.getElementById('einvoiceReceiptModal');
            if (modalReferenceElementeinvoice) {
                // Remove aria-hidden before showing modal
                modalReferenceElementeinvoice.removeAttribute('aria-hidden');
                const referencemodaleinvoice = new bootstrap.Modal(modalReferenceElementeinvoice);
                if (referencemodaleinvoice) {
                    referencemodaleinvoice.show();
                }
            }
        }
    }, [emailReceiptModal, einvoiceReceiptModal]);
    const deleteInsuranceAmountAction = () => {
        const payload = {
            insurance_amount: 0,
            insurance_value: 0,
            order_id: activeOrderData.id
        }
        CreateProductInsuranceAction(payload, (response, err) => {
            if (response) {
                setUpdateCart(updateCart + 1);
            } else {
                console.log(err);
            }
        });
    }
    const deleteShippingAmountAction = () => {
        removeShippingCostAction((response, err) => {
            if (response) {
                setUpdateCart(updateCart + 1);
            } else {
                console.log(err);
            }
        });
    }

    const handleSelectPaymentType = (type) => {
        console.log("🔍 [PAYMENT FLOW DEBUG] handleSelectPaymentType called with type:", type);
        console.log("🔍 [PAYMENT FLOW DEBUG] Current paymentType before change:", paymentType);

        // if (activeOrderData?.payment_method == 'cod') {
        //     setPaymentType('cod');
        //     return false;
        // }
        let paylaod = {
            payment_method: type
        }
        setPaymentType(type);
        console.log("🔍 [PAYMENT FLOW DEBUG] setPaymentType called with:", type);
        dispatch(setActiveOrderData({ ...activeOrderData, payment_method: type }));
        payemntMethodsSelectAction(paylaod, (response, err) => {
            if (response) {
                // setUpdateCart(updateCart + 1);
            }
        });
    };


    const deleteRtsAmountAction = () => {
        const payload = {
            rts_amount: 0,
            order_id: activeOrderData.id
        }
        CreateProductRtsAction(payload, (response, err) => {
            if (response) {
                setUpdateCart(updateCart + 1);
            } else {
                console.log(err);
            }
        });
    }

    const deleteColdChainAmountAction = () => {
        const payload = {
            cold_chain_amount: 0,
            order_id: activeOrderData.id,
            temperature_range: 'chilled'
        }
        CreateProductColdChainAction(payload, (response, err) => {
            if (response) {
                setUpdateCart(updateCart + 1);
            } else {
                console.log(err);
            }
        });
    }


    return (
        <>
            <div className='pt-2'>
                <div className='d-flex gap-1 align-items-center justify-content-between'>
                    <h5>Order {cartAmount?.order_number ?? ""}</h5>
                    {/* <button className='btn btn-primary px-2' data-bs-toggle="modal" data-bs-target="#customerAddModal">{customerData ? customerData?.name : "+ Customer"}</button> */}
                </div>
                <div className='mt-3'>
                    <div className='d-flex gap-3 justify-content-between'>
                        {pathName.match('/logistics') && <button className='btn px-2 border border-1 px-3 py-2 border-danger rounded-pill' style={{ background: "#FFD6DF" }}>Delivery</button>}

                        {!pathName.match('/logistics') && <button className='btn  px-2  px-3 py-2 rounded-pill' >Dine In</button>}
                        {!pathName.match('/logistics') && <button className='btn  px-2  px-3 py-2 rounded-pill'>Take-away</button>}
                        {/* {!!cartItemsData?.shipping_address && <button className='px-3  btn btn-primary rounded-pill' onClick={() => Router.push(`/logistics/menu/${currentCategory || "up-sell"}/sender-detail`)}>
                            <i className="bi bi-pencil-fill"></i> Address</button>} */}
                    </div>


                    {cartData && cartData.length > 0 && cartData.map((item, index) => {
                        if (item.price > 0) {
                            return <div key={index} className='cursor-pointer mt-3'
                                onClick={() => {
                                    setShowDetail({ show: true, productId: item?.product?.id })
                                    setQuantity({ quantity: item.quantity, product_slug: item?.product?.slug });
                                }}>

                                {showDetail && (showDetail?.productId === item?.product?.id) && showDetail?.show ? <div>
                                    <div className='p-3 d-flex flex-column quantity-add rounded' style={{ backgroundColor: 'rgba(255, 214, 223, 1)' }}>
                                        <div className='d-flex flex-row align-items-center'>
                                            <div className='flex-grow-1 fw-semibold'>{item?.product?.title}</div>
                                            <button
                                                type="button"
                                                className='btn btn-sm btn-light rounded-circle d-inline-flex align-items-center justify-content-center'
                                                style={{ width: 28, height: 28 }}
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    deleteCartItem(item?.product?.slug);
                                                }}
                                            >
                                                <i className="bi bi-trash3-fill"></i>
                                            </button>
                                        </div>
                                    </div>

                                    <div className="d-flex flex-row my-3">
                                        <div className="flex-grow-1 d-flex flex-row gap-3 justify-content-center align-items-center">
                                            <button
                                                type="button"
                                                className="btn btn-outline-secondary rounded-circle d-flex align-items-center justify-content-center"
                                                style={{ width: 32, height: 32 }}
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    if (quantity.quantity > 0 && item.quantity > 1) {
                                                        handleRemoveQuantity({ quantity: quantity.quantity || item.quantity, product_slug: item?.product?.slug })
                                                    } else {
                                                        setQuantity({ quantity: 0, product_slug: '' })
                                                        deleteCartItem(item?.product?.slug);
                                                    }
                                                }}
                                            >
                                                <i className="bi bi-dash"></i>
                                            </button>
                                            <div className='fw-semibold' style={{ minWidth: '30px', textAlign: 'center' }}>{quantity.quantity || 0}</div>
                                            <button
                                                type="button"
                                                className="btn btn-outline-secondary rounded-circle d-flex align-items-center justify-content-center"
                                                style={{ width: 32, height: 32 }}
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleAddQuantity({ quantity: quantity.quantity || item.quantity, product_slug: item?.product?.slug })
                                                }}
                                            >
                                                <i className="bi bi-plus"></i>
                                            </button>
                                        </div>
                                    </div>

                                    <div className='my-3' style={{ borderBottom: "1px dashed #D0D0D0" }} />
                                    <button className='btn btn-primary w-100 py-2 rounded'
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            addToCart(quantity);
                                            setShowDetail({ show: false, productId: item?.product?.id })
                                        }}>Update</button>
                                </div> : <div className='border p-3 bg-light d-flex justify-content-between align-items-center rounded'>
                                    <div>
                                        <div className='fw-semibold'>{item?.product?.title}</div>
                                        <small className='text-muted'>x{item.quantity}</small>
                                    </div>
                                    <div className='fw-semibold'>RM {item.amount}</div>
                                </div>}
                            </div>
                        } else {
                            return false;
                        }
                    })}

                    <div className='border flex-column d-flex justify-content-between rounded p-3 mt-3 gap-3' style={{ backgroundColor: 'rgba(239, 239, 239, 1)' }}>
                        {cartAmount?.shipping_price > 0 && <div className='d-flex justify-content-between align-items-center'>
                            <span>Shipping Cost
                                <button
                                    type="button"
                                    className="btn btn-sm btn-link p-0 ms-2"
                                    onClick={() => deleteShippingAmountAction()}
                                    style={{ color: '#D61B44' }}
                                >
                                    <i className="bi bi-trash3-fill"></i>
                                </button>
                            </span>
                            <span>RM {parseFloat(cartAmount?.shipping_price || 0).toFixed(2)}</span>
                        </div>}
                        {(parseFloat(cartAmount?.payment_method_amount) > 0) && <div className='d-flex justify-content-between '>
                            <span>COD</span>
                            <span>RM {parseFloat(cartAmount?.payment_method_amount || 0).toFixed(2)}</span>
                        </div>}
                        {cartAmount?.insurance_amount > 0 && <div className='d-flex justify-content-between align-items-center'>
                            <span>Insurance Amount
                                <button
                                    type="button"
                                    className="btn btn-sm btn-link p-0 ms-2"
                                    onClick={() => deleteInsuranceAmountAction()}
                                    style={{ color: '#D61B44' }}
                                >
                                    <i className="bi bi-trash3-fill"></i>
                                </button>
                            </span>
                            <span>RM {parseFloat(cartAmount?.insurance_amount || 0).toFixed(2)}</span>
                        </div>}
                        {cartAmount?.cold_chain_amount > 0 && <div className='d-flex justify-content-between align-items-center'>
                            <span>Cold Chain Amount
                                <button
                                    type="button"
                                    className="btn btn-sm btn-link p-0 ms-2"
                                    onClick={() => deleteColdChainAmountAction()}
                                    style={{ color: '#D61B44' }}
                                >
                                    <i className="bi bi-trash3-fill"></i>
                                </button>
                            </span>
                            <span>RM {parseFloat(cartAmount?.cold_chain_amount || 0).toFixed(2)}</span>
                        </div>}
                        {cartAmount?.rts_amount > 0 && <div className='d-flex justify-content-between align-items-center'>
                            <span>RTS Amount
                                <button
                                    type="button"
                                    className="btn btn-sm btn-link p-0 ms-2"
                                    onClick={() => deleteRtsAmountAction()}
                                    style={{ color: '#D61B44' }}
                                >
                                    <i className="bi bi-trash3-fill"></i>
                                </button>
                            </span>
                            <span>RM {parseFloat(cartAmount?.rts_amount || 0).toFixed(2)}</span>
                        </div>}
                        {(cartAmount?.payment_method !== 'cod') && <div className='d-flex justify-content-between'>
                            <span>Subtotal</span>
                            <span>RM {parseFloat(cartAmount?.sub_total || 0).toFixed(2)}</span>
                        </div>}
                        <div className='d-flex justify-content-between'>
                            <span>Discount</span>
                            <span>RM {parseFloat(cartAmount?.discount_amount || 0).toFixed(2)}</span>
                        </div>
                        <div className='d-flex justify-content-between '>
                            <span>Tax {cartItemsData?.order?.tax_rate}%</span>
                            {(parseFloat(cartAmount?.payment_method_amount) > 0) ? <span>RM {parseFloat(cartAmount?.cod_tax || 0).toFixed(2)}</span> : <span>RM {parseFloat(cartAmount?.tax_amount || 0).toFixed(2)}</span>}
                        </div>
                        {cartItemsData?.order?.apply_sg_sst && <div className='d-flex justify-content-between'>
                            <span>GST {cartItemsData?.order?.tax_rate_other_country}%</span>
                            <span>RM {parseFloat(cartAmount?.sg_tax || 0).toFixed(2)}</span>
                        </div>}

                        {/* breaker */}
                        <div className='' style={{ borderBottom: "1px dashed gray" }} />
                        <div className='d-flex justify-content-between '>
                            <span>Total</span>
                            {(parseFloat(cartAmount?.payment_method_amount) > 0) ? <span>RM {(cartAmount?.cod_total_amount || 0).toFixed(2)}</span> : <span>RM {(cartAmount?.total_amount_with_tax || 0).toFixed(2)}</span>}
                        </div>

                        <div className='d-flex justify-content-center'>
                            <button
                                onClick={() => setShowDiscountModal(true)}
                                className='border-0 py-2 w-100 bg-light rounded'
                                style={{ backgroundColor: 'rgba(248, 248, 248, 1)' }}
                            >
                                + Add Discount
                            </button>
                        </div>
                        <div className='d-flex flex-column '>
                            <span className='mb-2'>Payment Method</span>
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
                                        onClick={() => {
                                            handleSelectPaymentType('wallet'); setShowEwalletModal(true)
                                        }}
                                    >
                                        <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            <path fillRule="evenodd" clipRule="evenodd" d="M6 0C7.10457 0 8 0.895431 8 2V6C8 7.10457 7.10457 8 6 8H2C0.895431 8 0 7.10457 0 6V2C0 0.89543 0.895431 0 2 0H6ZM6 2H2V6H6V2Z" fill={paymentType == 'wallet' ? "white" : "#303030"} />
                                            <path fillRule="evenodd" clipRule="evenodd" d="M16 0C17.1046 0 18 0.895431 18 2V6C18 7.10457 17.1046 8 16 8H12C10.8954 8 10 7.10457 10 6V2C10 0.89543 10.8954 0 12 0H16ZM16 2H12V6H16V2Z" fill={paymentType == 'wallet' ? "white" : "#303030"} />
                                            <path d="M12 11C12 10.4477 11.5523 10 11 10C10.4477 10 10 10.4477 10 11V17C10 17.5523 10.4477 18 11 18C11.5523 18 12 17.5523 12 17V11Z" fill={paymentType == 'wallet' ? "white" : "#303030"} />
                                            <path d="M15 11C15 10.4477 14.5523 10 14 10C13.4477 10 13 10.4477 13 11V12.5C13 13.0523 13.4477 13.5 14 13.5C14.5523 13.5 15 13.0523 15 12.5V11Z" fill={paymentType == 'wallet' ? "white" : "#303030"} />
                                            <path d="M14 14.5C14.5523 14.5 15 14.9477 15 15.5V17C15 17.5523 14.5523 18 14 18C13.4477 18 13 17.5523 13 17V15.5C13 14.9477 13.4477 14.5 14 14.5Z" fill={paymentType == 'wallet' ? "white" : "#303030"} />
                                            <path d="M18 11C18 10.4477 17.5523 10 17 10C16.4477 10 16 10.4477 16 11V17C16 17.5523 16.4477 18 17 18C17.5523 18 18 17.5523 18 17V11Z" fill={paymentType == 'wallet' ? "white" : "#303030"} />
                                            <path fillRule="evenodd" clipRule="evenodd" d="M6 10C7.10457 10 8 10.8954 8 12V16C8 17.1046 7.10457 18 6 18H2C0.895431 18 0 17.1046 0 16V12C0 10.8954 0.895431 10 2 10H6ZM6 12H2V16H6V12Z" fill={paymentType == 'wallet' ? "white" : "#303030"} />
                                        </svg>
                                    </div>
                                    <span className='cursor-pointer mt-2 text-center' style={{ fontSize: '12px' }} onClick={() => {
                                        handleSelectPaymentType('wallet'); setShowEwalletModal(true)
                                    }}>E-Wallet</span>
                                </div>
                            </div>
                        </div>
                    </div>

                </div >
                <div >
                    <button disabled={cartLoading} type='button' className='btn btn-danger px-5 mt-3 rounded-pill w-100 py-2' onClick={() => { handleSaveOrder(); setIsSingleOrder(true) }}>{cartLoading ? "Loading..." : "Checkout"}</button>
                </div>
            </div >
            {showDiscountModal && <DiscountPopup showDiscountModal={showDiscountModal} setShowDiscountModal={setShowDiscountModal} setUpdateCart={() => setUpdateCart(updateCart + 1)} />}
            {showPaymentModal && <PaymentModal isSingleOrder={true} showPaymentModal={showPaymentModal} type={paymentType} setShowPaymentModal={(data) => setShowPaymentModal(data)} activeOrderData={cartItemsData} setHidePaymentModal={(data) => setHidePaymentModal(data)} setPaymentModalTrigger={setPaymentModalTrigger} orderId={cartItemsData?.order?.id} />}
            <PaymentReferenceModal />
            {isCashModalOpen && <CashReceiptModal isCashModalOpen={isCashModalOpen} setEmailReceiptModal={(data) => setEmailReceiptModal(data)} isSingleOrder={isSingleOrder} orders={[ordersData]} setEinvoiceReceiptModal={(data) => setEinvoiceReceiptModal(data)} />}
            <EmailReceiptModal />
            <EinvoiceReceiptModal />
            {/* <CashBalanceModal
                show={showCashBalanceModal}
                onClose={handleCashBalanceSkip}
                handleSkipStep={handleSkipStep}
                onConfirm={handleCashBalanceConfirm}
            /> */}
            {showEwalletModal && <EwalletModal
                show={showEwalletModal}
                onclose={() => setShowEwalletModal(false)}
                activeOrderData={cartItemsData.order}
                orderId={cartItemsData?.order?.id}
                selectedEwallet={selectedEwallet}
                onSelectEwallet={(data) => setSelectedEwallet(data)}
            />}
        </>
    )
}

export default Order