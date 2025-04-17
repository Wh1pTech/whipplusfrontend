import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { saveOrderAction } from "../actions/OrderActions";
import { setActiveOrderData, setOrders } from "@/redux/auth/user.slice";
import { useDispatch } from "react-redux";
import Modal from 'react-bootstrap/Modal';

const PaymentModal = ({ type, showPaymentModal, setShowPaymentModal, setHidePaymentModal, activeOrderData, orderId }) => {
    const [display, setDisplay] = useState("");
    const [cartLoading, setCartLoading] = useState(false);
    const [total, setTotal] = useState(0);
    const dispatch = useDispatch();

    useEffect(() => {
        if (type == 'cod') {
            setTotal(activeOrderData?.cod_total_amount || 0);
        } else {
            if (activeOrderData && activeOrderData?.total_amount_with_tax) {
                setTotal(activeOrderData?.total_amount_with_tax);
            } else {
                setTotal(0);
            }
        }
    }, [activeOrderData, type]);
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
        setCartLoading(true);
        if (type === 'card') {
            const payload = {
                payment_method: type,
            }
            // if (orderId) {
            //     payload.order_id = orderId;
            // }
            saveOrderAction(payload, (response, err) => {
                if (response) {
                    dispatch(setActiveOrderData(response.data));
                    if (response.orders) {
                        dispatch(setOrders(response.orders));
                    }
                    setHidePaymentModal(true)
                    setCartLoading(false);
                } else {
                    setCartLoading(false);
                    console.log(err);
                }
            }
            )
        } else {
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
                    dispatch(setActiveOrderData(response.data));
                    if (response.orders) {
                        dispatch(setOrders(response.orders));
                    }
                    setHidePaymentModal(true)
                    setCartLoading(false);
                } else {
                    setCartLoading(false);
                    console.log(err);
                }
            }
            )
        }
    }

    return (
        <Modal
            show={showPaymentModal} onHide={() => setShowPaymentModal(false)}
            size="xl"
            aria-labelledby="contained-modal-title-vcenter"
            centered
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
                        <div className=" d-flex flex-row flex-wrap gap-2 justify-content-center mb-3">
                            <button type="button" className="btn btn-light bg-white px-5 py-3 border  border-light-subtle" data-bs-dismiss="modal" onClick={() => setShowPaymentModal(false)}>Cancel</button>
                            <button type="button" className=" btn  bg-success-light px-5 py-3 " disabled={cartLoading} onClick={() => {
                                if (Number(display) >= total) {
                                    createPayment();
                                } else {
                                    toast.warning("Kindly complete the payment for this order. Thank you! 😊");
                                }
                            }}>{cartLoading ? "Loading..." : "Paid"}</button>
                        </div>
                        {/* <button type="button" className="btn  bg-success-light px-5 py-3" onClick={() => printReceipt()}> test cash drawer</button> */}
                    </div>
                </div>
            </div >
        </Modal>
    )
}
export default PaymentModal;