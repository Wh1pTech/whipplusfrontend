import Order from '@/components/commons/Order';
import { setActiveOrderData, setIsCashModalOpen, setOrders } from '@/redux/auth/user.slice';
import { useDispatch, useSelector } from 'react-redux';
import React, { useEffect, useState } from 'react';
import { updateActiveOrderAction, ViewAddedCartAction } from '@/components/actions';
import BootstrapTable from 'react-bootstrap-table-next';
import overlayFactory from 'react-bootstrap-table2-overlay';
import 'react-bootstrap-table-next/dist/react-bootstrap-table2.min.css';
import { useRouter } from 'next/router';
import PaymentModal from '@/components/modals/PaymentModal';
import PaymentReferenceModal from '@/components/modals/PaymentReferenceModal';
import CashReceiptModal from '@/components/modals/CashReceiptModal';
import EmailReceiptModal from '@/components/modals/EmailReceiptModal';
import { removeOrderAction, saveOrderAction } from '@/components/actions/OrderActions';
import ScheltonPageLoading from '@/components/loaders/ScheltonPageLoading';
import EwalletModal from '@/components/modals/EwalletModal';
import EinvoiceReceiptModal from '@/components/modals/EinvoiceReceiptModal';
import canAccess from '@/components/store/can';





const MultiCheckout = () => {
    const [loadOrder, setLoadOrder] = useState(false);
    const [orderData, setOrderData] = useState([]);
    const token = localStorage.getItem('auth_token');
    const [hidePaymentModal, setHidePaymentModal] = useState(false);
    const [showPaymentModal, setShowPaymentModal] = useState(false);
    const [paymentModalTrigger, setPaymentModalTrigger] = useState(0);
    const [emailReceiptModal, setEmailReceiptModal] = useState(false);
    const activeOrderData = useSelector(state => state.data.activeOrderData);
    const [cartLoading, setCartLoading] = useState(false);
    const [showCashBalanceModal, setShowCashBalanceModal] = useState(false);
    const [cashBalanceConfirmed, setCashBalanceConfirmed] = useState(false);
    const [einvoiceReceiptModal, setEinvoiceReceiptModal] = useState(false);
    const [paymentType, setPaymentType] = useState(activeOrderData?.payment_method || 'cash');
    const isCashModalOpen = useSelector(state => state.data.isCashModalOpen);
    const dispatch = useDispatch();
    const router = useRouter();
    const [showEwalletModal, setShowEwalletModal] = useState(false);
    const pathName = router.asPath;
    const user = useSelector(state => state.data.user);
    let slug = router.query.category;
    const [isSingleOrder, setIsSingleOrder] = useState(false);
    let currentCategory = localStorage.getItem('current_cat') || slug;
    const [orders, setOrdersState] = useState([]);
    const [selectedEwallet, setSelectedEwallet] = useState(activeOrderData?.e_wallet_label || '');


    const loadCartData = () => {
        setLoadOrder(true);
        ViewAddedCartAction((response, err) => {
            if (response) {
                setLoadOrder(false);
                setOrderData(response.data);
                setOrdersState(response.data.orders);
                dispatch(setActiveOrderData(response.data.order));
                dispatch(setOrders(response.data.orders));
            } else {
                console.log(err);
            }
        });
    }

    useEffect(() => {
        if (token) {
            loadCartData();
        }
    }, [token]);
    const handleDeleteOrder = (id) => {
        // const access = canAccess('access', 'cancel orders');

        // if (!access) {
        //     return;
        // }
        let payload = {
            order_id: id ? id : ''
        }

        removeOrderAction(payload, (response, err) => {
            if (response) {
                if (id && orders.length > 1) {
                    loadCartData();
                } else {
                    router.push('/logistics/menu');
                    loadCartData();
                }


            }
        })
    }
    const handleEditOrder = (id) => {
        // const access = canAccess('access', 'edit orders');
        // if (!access) {
        //     return;
        // }
        let payload = {
            order_id: id
        }
        updateActiveOrderAction(payload, (response, err) => {
            if (response) {
                router.push(`/logistics/menu/${currentCategory}/checkout`);
            }
        })
    }
    const getCodSubtotal = (row) => {
        return Number(row.shipping_price) + Number(row.payment_method_amount) + Number(row.insurance_amount)
    }

    const columns = [
        {
            dataField: 'index',
            text: '#',
            formatter: (cell, row, rowIndex) => rowIndex + 1,
        },
        {
            dataField: 'order_number',
            text: 'Order ID',
            formatter: (cell) => cell || 'N/A',
        },
        {
            dataField: 'customer_name',
            text: 'Customer Name',
            formatter: (cell, row) => {
                return <span>{row?.receiving_address?.name || 'N/A'}</span>
            },
            // sort: true
        },
        {
            dataField: 'payment_method',
            text: 'PM',
            formatter: (cell) => <span className="text-uppercase">{cell || 'N/A'}</span>,
            // sort: true
        },
        {
            dataField: 'sub_total',
            text: 'Subtotal',
            formatter: (cell, row) => {
                if ((parseFloat(row.payment_method_amount) > 0)) {
                    return `RM ${getCodSubtotal(row)}`;
                } else {
                    return `RM ${row.sub_total}`;
                }
            }
            // sort: true
        },
        {
            dataField: 'discount_amount',
            text: 'Discount',
            formatter: (cell) => {
                return `RM ${cell}`;
            }
        },
        {
            dataField: 'tax_amount',
            text: 'Tax Amount',
            formatter: (cell, row) => {
                if ((parseFloat(row.payment_method_amount) > 0)) {
                    return `RM ${row.cod_tax}`;
                } else {
                    return `RM ${cell}`;
                }
            }
            // sort: true
        },
        {
            dataField: 'sg_tax',
            text: 'GST',
            formatter: (cell, row) => {
                return `RM ${cell}`;
            }
        },
        {
            dataField: 'total_amount_with_tax',
            text: 'Total Amount',
            formatter: (cell, row) => {
                if ((parseFloat(row.payment_method_amount) > 0)) {
                    return `RM ${row.cod_total_amount}`;
                } else {
                    return `RM ${cell}`;
                }
            }
            // sort: true
        },
        {
            dataField: 'status',
            text: 'Status',
            formatter: (cell) => (
                <span className={`badge bg-${cell === 'pending' ? 'warning' :
                    cell === 'completed' ? 'success' :
                        cell === 'cancelled' ? 'danger' : 'primary'
                    }`}>
                    {cell || 'Processing'}
                </span>
            ),
            sort: true
        },
        {
            dataField: 'actions',
            text: 'Actions',
            formatter: (cell, row) => (
                <div>
                    <button className="btn  btn-outline-danger me-2" onClick={() => handleEditOrder(row.id)}>
                        Edit Order
                    </button>
                    <button className="btn btn-primary" onClick={() => handleDeleteOrder(row.id)}>
                        Delete Order
                    </button>
                </div>
            )
        }
    ];
    useEffect(() => {
        if (hidePaymentModal) {
            // Get the modal instance

            setShowPaymentModal(false);
            setHidePaymentModal(false);
            if (paymentType === "card") {
                const modalReferenceElement = document.getElementById('paymentReferenceModal');
                const referencemodal = new bootstrap.Modal(modalReferenceElement);// Retrieve the modal instance
                if (referencemodal) {
                    referencemodal.show();
                }
            } else {
                dispatch(setIsCashModalOpen(true));
            }
        }
    }, [hidePaymentModal]);
    useEffect(() => {
        if (emailReceiptModal) {
            setEmailReceiptModal(false);
            dispatch(setIsCashModalOpen(false));
            const modalReferenceElement = document.getElementById('emailReceiptModal');
            const referencemodal = new bootstrap.Modal(modalReferenceElement);// Retrieve the modal instance
            if (referencemodal) {
                referencemodal.show();
            }
        }
        if (einvoiceReceiptModal) {
           dispatch(setIsCashModalOpen(false));
            setEinvoiceReceiptModal(false);
            const modalReferenceElementeinvoice = document.getElementById('einvoiceReceiptModal');
            const referencemodaleinvoice = new bootstrap.Modal(modalReferenceElementeinvoice);// Retrieve the modal instance
            if (referencemodaleinvoice) {
                referencemodaleinvoice.show();
            }   
        }
    }, [emailReceiptModal, einvoiceReceiptModal]);
    const handleProceedToPayment = () => {
        if (paymentType == 'wallet' && !selectedEwallet) {
            toast.error('Please select a wallet', {
                toastId: 'walletNotSelected',
                position: 'top-right',
                autoClose: 5000,
                hideProgressBar: false,
                closeOnClick: true,
                pauseOnHover: true,
                draggable: true,
                progress: undefined,
            });
            return false;
        }
        let payload = {
            payment_method: paymentType,
            customer_id: activeOrderData?.order?.customer_id || null,
            e_wallet_label: selectedEwallet
        }
        setCartLoading(true);


        saveOrderAction(payload, (response, err) => {
            if (response) {

                setShowPaymentModal(true);
                setCashBalanceConfirmed(false);
                setShowCashBalanceModal(false);
                dispatch(setActiveOrderData(response.data));
                if (response.orders) {
                    dispatch(setOrders(response.orders));
                }
                localStorage.setItem('order_number', response?.data?.order_number);
                setCartLoading(false);
                // redirectUrl();

            } else {
                setCartLoading(false);
                console.log(err);
            }
        })
    }
    const handleCashBalanceSkip = async () => {
        setCashBalanceConfirmed(false);
        await handleProceedToPayment();
    };
    const handleCashBalanceConfirm = async () => {
        setCashBalanceConfirmed(true);
        await handleProceedToPayment();
    };
    const handleSkipStep = async () => {
        setShowCashBalanceModal(false);
        await handleProceedToPayment();
    }

    return (
        <div className="container py-5">
            <div className='d-flex justify-content-between align-items-center'  >
                <h2 className="mb-4">Checkout</h2>
                <button className="btn btn-primary" onClick={() => handleDeleteOrder()}>Clear All Orders</button>
            </div>
            {
                loadOrder ? (
                    <ScheltonPageLoading />
                ) : (
                    <div className="body table-responsive user-table p-2" style={{ overflowX: 'unset' }}>
                        <BootstrapTable
                            bootstrap4={true}
                            keyField="id"
                            data={orders || []}
                            columns={columns}
                            headerWrapperClasses="thead-light"
                            // filter={filterFactory()}
                            // filterPosition="top"
                            noDataIndication={() => <p className="fw-bold fs-22 mb-0">No data found</p>}
                            defaultSorted={[{ dataField: 'id', order: 'desc' }]}
                            overlay={overlayFactory()}
                            loading={loadOrder}
                        />
                    </div>
                )
            }

            {
                orders && orders.length > 0 && (
                    <div className="card mt-4">
                        <div className="card-body">
                            <h5 className="card-title">Order Summary</h5>
                            {orders && orders.map((order) => <>
                                <p className=" fw-bold mb-1">Order Number: {order?.order_number}</p>
                                {order?.shipping_price > 0 && <div className="d-flex justify-content-between mt-2">
                                    <span>Shipping Cost</span>
                                    <span>RM{parseFloat(order?.shipping_price || 0).toFixed(2)}</span>
                                </div>}
                                {order?.insurance_amount > 0 && <div className="d-flex justify-content-between mt-2">
                                    <span>Insurance Amount</span>
                                    <span>RM{parseFloat(order?.insurance_amount || 0).toFixed(2)}</span>
                                </div>}
                                {(parseFloat(order?.payment_method_amount) > 0) &&<>
                                <div className='d-flex justify-content-between mt-2'>
                                    <span>Upsell Amount</span>
                                    <span>RM {parseFloat(order.carts.filter(item => 
  item.product?.categories?.some(category => category.is_upsell === 1)
).map(item => item.amount)[0] || 0).toFixed(2)}</span>
                                </div>
                                
                                 <div className='d-flex justify-content-between mt-2'>
                                    <span>COD</span>
                                    <span>RM {parseFloat(order?.payment_method_amount || 0).toFixed(2)}</span>
                                </div></>}
                                {(parseFloat(order?.payment_method_amount) == 0.00) && <div className='d-flex justify-content-between mt-2'>
                                    <span>Subtotal</span>
                                    <span>RM {parseFloat(order?.sub_total || 0).toFixed(2)}</span>
                                </div>}
                                <div className='d-flex justify-content-between mt-2'>
                                    <span>Discount</span>
                                    <span>RM {parseFloat(order?.discount_amount || 0).toFixed(2)}</span>
                                </div>
                                <div className='d-flex justify-content-between mt-2'>
                                    <span>Tax {user?.branch?.tax}%</span>
                                    {(parseFloat(order?.payment_method_amount) > 0) ? <span>RM {parseFloat(order?.cod_tax || 0).toFixed(2)}</span> : <span>RM {parseFloat(order?.tax_amount || 0).toFixed(2)}</span>}
                                </div>
                                {order?.apply_sg_sst && <div className='d-flex justify-content-between mt-2'>
                                    <span>GST {user?.branch?.sg_tax}%</span>
                                    <span>RM {parseFloat(order?.sg_tax || 0).toFixed(2)}</span>
                                </div>}

                                <div className='d-flex justify-content-between fw-bold mt-2'>
                                    <span>Total</span>
                                    {(parseFloat(order?.payment_method_amount) > 0) ? <span>RM {(order?.cod_total_amount || 0).toFixed(2)}</span> : <span>RM {(order?.total_amount_with_tax || 0).toFixed(2)}</span>}
                                </div>
                                <hr />
                            </>)}
                            <div className='d-flex justify-content-between fw-bold mt-2'>
                                <span>Total Amount</span>
                                <span>RM {(orderData?.total_amount_with_tax || 0).toFixed(2)}</span>
                            </div>
                            <hr />
                            <div className='d-flex flex-column mb-2'>
                                <span className='mb-2 fw-bold'>Payment Method</span>
                                <div className='mx-auto-'>
                                    <div className='d-flex flex-row flex-wrap flex-xl-nowrap  gap-3 ' >
                                        <div className='d-flex flex-column align-items-center justify-content-center ' >
                                            <div className={`border px-5  py-3 rounded cursor-pointer ${((paymentType == 'cash') || (paymentType == 'cod')) && "btn-primary"}`} onClick={() => { setPaymentType('cash'); setSelectedEwallet("") }}>
                                                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                    <path d="M12 1V23M17 5H9.5C8.57174 5 7.6815 5.36875 7.02513 6.02513C6.36875 6.6815 6 7.57174 6 8.5C6 9.42826 6.36875 10.3185 7.02513 10.9749C7.6815 11.6313 8.57174 12 9.5 12H14.5C15.4283 12 16.3185 12.3687 16.9749 13.0251C17.6313 13.6815 18 14.5717 18 15.5C18 16.4283 17.6313 17.3185 16.9749 17.9749C16.3185 18.6313 15.4283 19 14.5 19H6" stroke={((paymentType == 'cash') || (paymentType == "cod")) ? "white" : "#303030"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                                </svg>

                                            </div>
                                            <span className='cursor-pointer' onClick={() => { setPaymentType('cash'); setSelectedEwallet("") }}>Cash</span>
                                        </div>
                                        <div className='d-flex flex-column align-items-center justify-content-center ' >
                                            <div className={`border px-5  py-3 rounded cursor-pointer ${paymentType == 'card' && "btn-primary"}`} onClick={() => { setPaymentType('card'); setSelectedEwallet("") }}>
                                                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                    <path d="M1 10H23M3 4H21C22.1046 4 23 4.89543 23 6V18C23 19.1046 22.1046 20 21 20H3C1.89543 20 1 19.1046 1 18V6C1 4.89543 1.89543 4 3 4Z" stroke={paymentType == 'card' ? "white" : "#303030"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                                </svg>


                                            </div>
                                            <span className='cursor-pointer' onClick={() => { setPaymentType('card'); setSelectedEwallet("") }}>Card</span>
                                        </div>
                                        <div className='d-flex flex-column align-items-center justify-content-center'>
                                            <div className={`border px-5  py-3 rounded cursor-pointer ${paymentType == 'wallet' && "btn-primary"}`} onClick={() => {
                                                setPaymentType('wallet'); setShowEwalletModal(true)
                                            }}>
                                                <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                    <path fillRule="evenodd" clipRule="evenodd" d="M6 0C7.10457 0 8 0.895431 8 2V6C8 7.10457 7.10457 8 6 8H2C0.895431 8 0 7.10457 0 6V2C0 0.89543 0.895431 0 2 0H6ZM6 2H2V6H6V2Z" fill={paymentType == 'wallet' ? "white" : "#303030"} />
                                                    <path fillRule="evenodd" clipRule="evenodd" d="M16 0C17.1046 0 18 0.895431 18 2V6C18 7.10457 17.1046 8 16 8H12C10.8954 8 10 7.10457 10 6V2C10 0.89543 10.8954 0 12 0H16ZM16 2H12V6H16V2Z" fill={paymentType == 'wallet' ? "white" : "#303030"} />
                                                    <path d="M12 11C12 10.4477 11.5523 10 11 10C10.4477 10 10 10.4477 10 11V17C10 17.5523 10.4477 18 11 18C11.5523 18 12 17.5523 12 17V11Z" fill={paymentType == 'wallet' ? "white" : "#303030"} />
                                                    <path d="M15 11C15 10.4477 14.5523 10 14 10C13.4477 10 13 10.4477 13 11V12.5C13 13.0523 13.4477 13.5 14 13.5C14.5523 13.5 15 13.0523 15 12.5V11Z" fill={paymentType == 'wallet' ? "white" : "#303030"} />
                                                    <path d="M14 14.5C14.5523 14.5 15 14.9477 15 15.5V17C15 17.5523 14.5523 18 14 18C13.4477 18 13 17.5523 13 17V15.5C13 14.9477 13.4477 14.5 14 14.5Z" fill={paymentType == 'wallet' ? " white" : "#303030"} />
                                                    <path d="M18 11C18 10.4477 17.5523 10 17 10C16.4477 10 16 10.4477 16 11V17C16 17.5523 16.4477 18 17 18C17.5523 18 18 17.5523 18 17V11Z" fill={paymentType == 'wallet' ? "white" : "#303030"} />
                                                    <path fillRule="evenodd" clipRule="evenodd" d="M6 10C7.10457 10 8 10.8954 8 12V16C8 17.1046 7.10457 18 6 18H2C0.895431 18 0 17.1046 0 16V12C0 10.8954 0.895431 10 2 10H6ZM6 12H2V16H6V12Z" fill={paymentType == 'wallet' ? "white" : "#303030"} />
                                                </svg>
                                            </div>
                                            <span onClick={() => {
                                                setPaymentType('wallet'); setShowEwalletModal(true)
                                            }}>E-Wallet</span>
                                        </div>

                                    </div>
                                </div>
                            </div>

                            <button className="btn btn-primary w-100 mt-3" disabled={cartLoading} onClick={() => handleProceedToPayment()} >
                                Proceed to Payment
                            </button>
                        </div>
                    </div>
                )
            }
            {showPaymentModal && <PaymentModal isSingleOrder={false} showPaymentModal={showPaymentModal} type={paymentType} setShowPaymentModal={(data) => setShowPaymentModal(data)} activeOrderData={orderData} setHidePaymentModal={(data) => setHidePaymentModal(data)} setPaymentModalTrigger={setPaymentModalTrigger} orderId={null} />}
            <PaymentReferenceModal />

            {isCashModalOpen && <CashReceiptModal isCashModalOpen={isCashModalOpen} setEmailReceiptModal={(data) => setEmailReceiptModal(data)} isSingleOrder={isSingleOrder} orders={orders?.map((el => el.id))} setEinvoiceReceiptModal={(data) => setEinvoiceReceiptModal(data)}/>}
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
                activeOrderData={activeOrderData}
                orderId={activeOrderData?.id}
                selectedEwallet={selectedEwallet}
                onSelectEwallet={(data) => setSelectedEwallet(data)}
            />}
        </div >
    );
};

export default MultiCheckout;