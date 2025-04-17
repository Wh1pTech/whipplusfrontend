import Order from '@/components/commons/Order';
import { setActiveOrderData, setOrders } from '@/redux/auth/user.slice';
import { useDispatch, useSelector } from 'react-redux';
import React, { useEffect, useState } from 'react';
import { updateActiveOrderAction, ViewAddedCartAction } from '@/components/actions';
import ScheltonProductCard from '@/components/loaders/ScheltonProductCard';
import BootstrapTable from 'react-bootstrap-table-next';
import filterFactory from 'react-bootstrap-table2-filter';
import overlayFactory from 'react-bootstrap-table2-overlay';
import 'react-bootstrap-table-next/dist/react-bootstrap-table2.min.css';
import Router, { useRouter } from 'next/router';
import PaymentModal from '@/components/modals/PaymentModal';
import PaymentReferenceModal from '@/components/modals/PaymentReferenceModal';
import CashReceiptModal from '@/components/modals/CashReceiptModal';
import EmailReceiptModal from '@/components/modals/EmailReceiptModal';
import { removeOrderAction, saveOrderAction } from '@/components/actions/OrderActions';
import ScheltonPageLoading from '@/components/loaders/ScheltonPageLoading';
import CashBalanceModal from '@/components/modals/CashBalanceModal';

const MultiCheckout = () => {
    const [loadOrder, setLoadOrder] = useState(false);
    const [orderData, setOrderData] = useState([]);
    const token = localStorage.getItem('auth_token');
    const [hidePaymentModal, setHidePaymentModal] = useState(false);
    const [showPaymentModal, setShowPaymentModal] = useState(false);
    const [emailReceiptModal, setEmailReceiptModal] = useState(false);
    const activeOrderData = useSelector(state => state.data.activeOrderData);
    const [cartLoading, setCartLoading] = useState(false);
    const [showCashBalanceModal, setShowCashBalanceModal] = useState(false);
    const [cashBalanceConfirmed, setCashBalanceConfirmed] = useState(false);
    const [paymentType, setPaymentType] = useState(activeOrderData?.payment_method || 'cash');
    const dispatch = useDispatch();
    const router = useRouter();
    const pathName = router.asPath;
    let slug = router.query.category;
    const [isSingleOrder, setIsSingleOrder] = useState(false);
    let currentCategory = localStorage.getItem('current_cat') || slug;
    const [orders, setOrdersState] = useState([]);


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
                if (row.payment_method == 'cod') {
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
                if (row.payment_method == 'cod') {
                    return `RM ${row.cod_tax}`;
                } else {
                    return `RM ${cell}`;
                }
            }
            // sort: true
        },
        {
            dataField: 'total_amount_with_tax',
            text: 'Total Amount',
            formatter: (cell, row) => {
                if (row.payment_method == 'cod') {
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
                const modalReferenceElement = document.getElementById('cashReceiptModal');
                const referencemodal = new bootstrap.Modal(modalReferenceElement);// Retrieve the modal instance
                if (referencemodal) {
                    referencemodal.show();
                }
            }
        }
    }, [hidePaymentModal]);
    useEffect(() => {
        if (emailReceiptModal) {
            setEmailReceiptModal(false);
            const modalReferenceElement = document.getElementById('emailReceiptModal');
            const referencemodal = new bootstrap.Modal(modalReferenceElement);// Retrieve the modal instance
            if (referencemodal) {
                referencemodal.show();
            }
        }
    }, [emailReceiptModal]);
    const handleProceedToPayment = () => {
        let payload = {
            payment_method: paymentType,
            customer_id: activeOrderData?.order?.customer_id || null
        }

        setShowPaymentModal(true);
        setCashBalanceConfirmed(false);

        setCartLoading(true);
        setShowCashBalanceModal(false);
        saveOrderAction(payload, (response, err) => {
            if (response) {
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

                            {orderData?.shipping_price > 0 && <div className="d-flex justify-content-between mt-2">
                                <span>Shipping Cost</span>
                                <span>RM{parseFloat(orderData?.shipping_price || 0).toFixed(2)}</span>
                            </div>}
                            {orderData?.insurance_amount > 0 && <div className="d-flex justify-content-between mt-2">
                                <span>Insurance Amount</span>
                                <span>RM{parseFloat(orderData?.insurance_amount || 0).toFixed(2)}</span>
                            </div>}
                            {(orderData?.payment_method_amount > 0) && <div className='d-flex justify-content-between mt-2'>
                                <span>COD</span>
                                <span>RM {parseFloat(orderData?.payment_method_amount || 0).toFixed(2)}</span>
                            </div>}
                            {(orderData?.order?.payment_method !== 'cod') && <div className='d-flex justify-content-between mt-2'>
                                <span>Subtotal</span>
                                <span>RM {parseFloat(orderData?.sub_total || 0).toFixed(2)}</span>
                            </div>}
                            <div className='d-flex justify-content-between mt-2'>
                                <span>Discount</span>
                                <span>RM {parseFloat(orderData?.discount_amount || 0).toFixed(2)}</span>
                            </div>
                            <div className='d-flex justify-content-between mt-2'>
                                <span>Tax {orderData?.branch_tax || 0}%</span>
                                {(orderData?.order?.payment_method == 'cod') ? <span>RM {parseFloat(orderData?.cod_tax || 0).toFixed(2)}</span> : <span>RM {parseFloat(orderData?.tax_amount || 0).toFixed(2)}</span>}
                            </div>
                            <hr />
                            <div className='d-flex justify-content-between fw-bold'>
                                <span>Total</span>
                                {(orderData?.order?.payment_method == 'cod') ? <span>RM {(orderData?.cod_total_amount || 0).toFixed(2)}</span> : <span>RM {(orderData?.total_amount_with_tax || 0).toFixed(2)}</span>}
                            </div>
                            <button className="btn btn-primary w-100 mt-3" disabled={cartLoading} onClick={() => handleProceedToPayment()} >
                                Proceed to Payment
                            </button>
                        </div>
                    </div>
                )
            }
            {showPaymentModal && <PaymentModal showPaymentModal={showPaymentModal} type={paymentType} setShowPaymentModal={(data) => setShowPaymentModal(data)} activeOrderData={orderData} setHidePaymentModal={(data) => setHidePaymentModal(data)} orderId={null} />}
            <PaymentReferenceModal />

            <CashReceiptModal setEmailReceiptModal={(data) => setEmailReceiptModal(data)} isSingleOrder={isSingleOrder} orders={orders?.map((el => el.id))} />
            <EmailReceiptModal />
            {/* <CashBalanceModal
                show={showCashBalanceModal}
                onClose={handleCashBalanceSkip}
                handleSkipStep={handleSkipStep}
                onConfirm={handleCashBalanceConfirm}
            /> */}
        </div >
    );
};

export default MultiCheckout;