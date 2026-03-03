import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { saveOrderAction } from "../actions/OrderActions";
import { processECRPayment } from "../actions/ECRActions";
import { setActiveOrderData, setOrders } from "@/redux/auth/user.slice";
import { useDispatch } from "react-redux";
import Modal from 'react-bootstrap/Modal';

const WALLET_OPTIONS = [
    { key: "ALIPAY", label: "Alipay" },
    { key: "WECHAT_CN", label: "WeChat Pay (CN)" },
    { key: "WECHAT_MY", label: "WeChat Pay (MY)" },
    { key: "RAZERPAY", label: "Razer Pay" },
    { key: "BOOST", label: "Boost" },
    { key: "TNG", label: "Touch 'n Go" },
    { key: "MAYBANK", label: "Maybank QRPay" },
    { key: "GRABPAY", label: "GrabPay" },
    { key: "SHOPEEPAY", label: "ShopeePay" },
    { key: "UNIONPAY_QR", label: "UnionPay QR" },
    { key: "DUITNOW_QR", label: "DuitNow QR" },
];

const PaymentModal = ({ isSingleOrder, type, showPaymentModal, setShowPaymentModal, setHidePaymentModal, setPaymentModalTrigger, activeOrderData, orderId }) => {
    const [display, setDisplay] = useState("");
    const [cartLoading, setCartLoading] = useState(false);
    const [total, setTotal] = useState(0);
    const [showWalletSelect, setShowWalletSelect] = useState(false);
    const [selectedWallet, setSelectedWallet] = useState("");
    const dispatch = useDispatch();

    useEffect(() => {
        if (activeOrderData) {
            setTotal(activeOrderData?.total_amount_with_tax || 0);
        }
    }, [activeOrderData]);
    ///add useEFfect for the keypress event
    useEffect(() => {
        const handleNumberClick = (e) => {

            if (e.key == "Enter") {
                createPayment();
            } else if (e.key == "Backspace" || e.key == "Delete") {
                handleKeyPress("C");
            } else if (!isNaN(e.key)) {
                handleKeyPress(e.key);
            } else if (e.key == ".") {
                handleKeyPress(".");
            }

        }
        window.addEventListener("keydown", handleNumberClick);
        return () => {
            window.removeEventListener("keydown", handleNumberClick);
        }
    }, [display]);

    const handleKeyPress = (value) => {

        if (value === "=") {
            try {
                setDisplay(eval(display).toString()); // Evaluate the expression
            } catch (error) {
                setDisplay("Error");
            }
        } else if (value === "C") {
            setDisplay(display.slice(0, -1));
        } else if (value === ".") {

            const parts = display.split(/[\+\-\*\/]/);
            const currentPart = parts[parts.length - 1];
            if (!currentPart.includes(".")) {
                setDisplay(display + value);

            }
        } else {

            if (display.indexOf('.') >= 0 && display?.length - display?.indexOf('.') > 2)
                return
            setDisplay(display + value);

        }
    };


    const createPayment = () => {
        console.log("🔍 [PAYMENT FLOW DEBUG] createPayment called in PaymentModal");
        console.log("🔍 [PAYMENT FLOW DEBUG] Payment type:", type);
        setCartLoading(true);
        if (type === 'card') {
            console.log("🔍 [PAYMENT FLOW DEBUG] Processing card payment");
            const payload = {
                payment_method: type,
            }
            // if (orderId) {
            //     payload.order_id = orderId;
            // }
            saveOrderAction(payload, (response, err) => {
                if (response) {
                    console.log("🔍 [PAYMENT FLOW DEBUG] Card payment API success, setting hidePaymentModal to true");
                    dispatch(setActiveOrderData(response.data));
                    if (response.orders) {
                        dispatch(setOrders(response.orders));
                    }
                    setHidePaymentModal(true);
                    setPaymentModalTrigger(prev => prev + 1);
                    setCartLoading(false);
                } else {
                    setCartLoading(false);
                    console.log(err);
                }
            }
            )
        } else {
            console.log("🔍 [PAYMENT FLOW DEBUG] Processing non-card payment (cash/wallet)");
            const payload = {
                payment_status: "paid",
                payment_method: type,
            }
            // if (orderId) {
            //     payload.order_id = orderId;
            // }
            // if (type === 'cod') {
            //     printReceipt();
            // }
            saveOrderAction(payload, (response, err) => {
                if (response) {
                    console.log("🔍 [PAYMENT FLOW DEBUG] Non-card payment API success, setting hidePaymentModal to true");
                    dispatch(setActiveOrderData(response.data));
                    if (response.orders) {
                        dispatch(setOrders(response.orders));
                    }
                    setHidePaymentModal(true);
                    setPaymentModalTrigger(prev => prev + 1);
                    setCartLoading(false);
                } else {
                    setCartLoading(false);
                    console.log(err);
                }
            }
            )
        }
    }

    const handleEwalletPayment = () => {
        if (!selectedWallet) {
            toast.error("Please select an E-Wallet provider");
            return;
        }

        setCartLoading(true);
        processECRPayment(
            {
                amount: total,
                txn_id: activeOrderData?.order_number || null,
                payment_type: 'EWALLET',
                wallet_key: selectedWallet
            },
            (response, error) => {
                if (response && (response.status === 'success') && (response.response_hex !== "06020367")) {
                    // Payment successful
                    console.log("🔍 [TERMINAL PAYMENT] ECR E-Wallet payment successful:", response);

                    const payload = {
                        payment_method: 'wallet', // or 'card' depending on backend requirement, keeping distinct for now
                        payment_status: "paid",
                        // transaction_reference_number: response.parsed_data?.transaction_id || response.response_hex,
                        wallet_provider: selectedWallet
                    };

                    saveOrderAction(payload, (response, err) => {
                        if (response) {
                            console.log("🔍 [TERMINAL PAYMENT] Order payment saved successfully");
                            dispatch(setActiveOrderData(response.data));
                            if (response.orders) {
                                dispatch(setOrders(response.orders));
                            }
                            setHidePaymentModal(true);
                            setPaymentModalTrigger(prev => prev + 1);
                            setCartLoading(false);
                            toast.success('Payment processed successfully via terminal');
                        } else {
                            setCartLoading(false);
                            console.error("🔍 [TERMINAL PAYMENT] Error saving order payment:", err);
                            toast.error('Payment processed but failed to save order. Please contact support.');
                        }
                    });
                } else {
                    // ECR payment failed
                    setCartLoading(false);
                    const errorMessage = error?.message || 'Failed to process payment via terminal';
                    console.error("🔍 [TERMINAL PAYMENT] ECR E-Wallet payment failed:", errorMessage);

                    if (error?.timeout) {
                        toast.error('Payment request timed out. Please try again.');
                    } else {
                        toast.error(errorMessage);
                    }
                }
            }
        );
    };

    return (
        <Modal
            show={showPaymentModal} onHide={() => setShowPaymentModal(false)}
            size="xl"
            aria-labelledby="contained-modal-title-vcenter"
            centered
            backdrop="static"
        >
            <div  >
                <div >
                    <div className="show p-3  text-center">
                        <div className=" mb-3 px-5">
                            <p className="fs-2">Payment {type === 'cod' ? "Cash On Delivery" : type === 'cash' ? "Cash" : type === 'card' ? "Card" : "Wallet"}</p>
                            <div className="d-flex flex-column gap-0 row-gap-2">
                                <div className="payment-key-box w-100 d-flex flex-row px-5 align-items-center">
                                    <div className="flex-grow-1 text-start fs-22">Amount Due</div>
                                    <div className="fs-4">{Number(total - Number(display)).toFixed(2)}</div>
                                </div>
                                <div className="d-flex flex-row flex-wrap gap-2 justify-content-center">
                                    <div className="payment-keys align-content-center fs-22" onClick={() => handleKeyPress(1)}>
                                        1
                                    </div>
                                    <div className="payment-keys align-content-center fs-22" onClick={() => handleKeyPress(2)} >
                                        2
                                    </div>
                                    <div className="payment-keys align-content-center fs-22" onClick={() => handleKeyPress(3)} >
                                        3
                                    </div>
                                    <div className="payment-keys align-content-center fs-22" onClick={() => handleKeyPress(4)} >
                                        4
                                    </div>
                                    <div className="payment-keys align-content-center fs-22" onClick={() => handleKeyPress(5)} >
                                        5
                                    </div>
                                    <div className="payment-keys align-content-center fs-22" onClick={() => handleKeyPress(6)} >
                                        6
                                    </div>
                                    <div className="payment-keys align-content-center fs-22" onClick={() => handleKeyPress(7)} >
                                        7
                                    </div>
                                    <div className="payment-keys align-content-center fs-22" onClick={() => handleKeyPress(8)} >
                                        8
                                    </div>
                                    <div className="payment-keys align-content-center fs-22" onClick={() => handleKeyPress(9)} >
                                        9
                                    </div>
                                    <div className="payment-keys align-content-center fs-22" onClick={() => handleKeyPress('.')} >
                                        .
                                    </div>
                                    <div className="payment-keys align-content-center fs-22" onClick={() => handleKeyPress(0)} >
                                        0
                                    </div>
                                    <div className="payment-keys align-content-center fs-22" onClick={() => handleKeyPress("C")} >
                                        C
                                    </div>
                                </div>
                                <div className="d-flex flex-row flex-wrap gap-2 justify-content-center">
                                    <div className="payment-price-keys align-content-center d-flex flex-column p-1">
                                        <div className="fs-16">Amount Paid</div>
                                        <div className="fs-4">{(Number(display).toFixed(2) || 0)}</div>
                                    </div>
                                    <div className="payment-price-keys align-content-center d-flex flex-column p-1">
                                        <div className="fs-16">Balance Return</div>
                                        <div className="fs-4">{Number(Number(display) - total).toFixed(2)}</div>
                                    </div>
                                </div>
                            </div>

                        </div>

                        {showWalletSelect ? (
                            <div className="w-100 d-flex flex-column gap-2 align-items-center mb-3 p-3 border rounded bg-light">
                                <h5 className="mb-2">Select E-Wallet</h5>
                                <select
                                    className="form-select w-75 mb-3"
                                    value={selectedWallet}
                                    onChange={(e) => setSelectedWallet(e.target.value)}
                                    disabled={cartLoading}
                                >
                                    <option value="">-- Select Provider --</option>
                                    {WALLET_OPTIONS.map(w => (
                                        <option key={w.key} value={w.key}>{w.label}</option>
                                    ))}
                                </select>
                                <div className="d-flex gap-2">
                                    <button
                                        type="button"
                                        className="btn btn-secondary px-4"
                                        onClick={() => setShowWalletSelect(false)}
                                        disabled={cartLoading}
                                    >
                                        Back
                                    </button>
                                    <button
                                        type="button"
                                        className="btn btn-primary px-4"
                                        disabled={!selectedWallet || cartLoading}
                                        onClick={handleEwalletPayment}
                                    >
                                        {cartLoading ? "Processing..." : "Confirm Payment"}
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <div className=" d-flex flex-row flex-wrap gap-2 justify-content-center mb-3">
                                <button type="button" className="btn btn-light bg-white px-5 py-3 border  border-light-subtle" data-bs-dismiss="modal" onClick={() => setShowPaymentModal(false)}>Cancel</button>
                                <button type="button" className=" btn  bg-success-light px-5 py-3 " disabled={cartLoading} onClick={() => {

                                    createPayment();

                                }}>{cartLoading ? "Loading..." : "Paid"}</button>
                                <button type="button" className=" btn  bg-success-light px-5 py-3 " disabled={cartLoading} onClick={() => {
                                    setCartLoading(true);

                                    // First call ECR API to process payment
                                    processECRPayment(
                                        {
                                            amount: total,
                                            txn_id: activeOrderData?.order_number || null
                                        },
                                        (response, error) => {
                                            if (response && (response.status === 'success') && (response.response_hex !== "06020367")) {
                                                // Payment successful, now call createPayment with transaction_id
                                                console.log("🔍 [TERMINAL PAYMENT] ECR payment successful:", response);

                                                // Call createPayment with transaction_id - using card payment pattern
                                                const payload = {
                                                    payment_method: 'card',
                                                    // payment_status: "paid",
                                                    // transaction_reference_number: response.parsed_data?.transaction_id || response.response_hex // Use txn_id from parsed_data or response_hex as fallback
                                                };

                                                saveOrderAction(payload, (response, err) => {
                                                    if (response) {
                                                        console.log("🔍 [TERMINAL PAYMENT] Order payment saved successfully");
                                                        dispatch(setActiveOrderData(response.data));
                                                        if (response.orders) {
                                                            dispatch(setOrders(response.orders));
                                                        }
                                                        setHidePaymentModal(true);
                                                        setPaymentModalTrigger(prev => prev + 1);
                                                        setCartLoading(false);
                                                        toast.success('Payment processed successfully via terminal');
                                                    } else {
                                                        setCartLoading(false);
                                                        console.error("🔍 [TERMINAL PAYMENT] Error saving order payment:", err);
                                                        toast.error('Payment processed but failed to save order. Please contact support.');
                                                    }
                                                });
                                            } else {
                                                // ECR payment failed
                                                setCartLoading(false);
                                                const errorMessage = error?.message || 'Failed to process payment via terminal';
                                                console.error("🔍 [TERMINAL PAYMENT] ECR payment failed:", errorMessage);

                                                if (error?.timeout) {
                                                    toast.error('Payment request timed out. The terminal may be taking longer than expected. Please try again.');
                                                } else {
                                                    toast.error(errorMessage);
                                                }
                                            }
                                        }
                                    );
                                }}>{cartLoading ? "Loading..." : "Pay with terminal"}</button>
                                <button
                                    type="button"
                                    className="btn bg-success-light px-5 py-3 "
                                    disabled={cartLoading}
                                    onClick={() => setShowWalletSelect(true)}
                                >
                                    Pay with E-Wallet
                                </button>
                            </div>
                        )}
                        {/* <button type="button" className="btn  bg-success-light px-5 py-3" onClick={() => printReceipt()}> test cash drawer</button> */}
                    </div>
                </div>
            </div >
        </Modal >
    )
}
export default PaymentModal;