import Router from "next/router";
import React, { useState } from "react";
import { useDispatch } from "react-redux";
import { setActiveOrderData } from "@/redux/auth/user.slice";
import { toast } from "react-toastify";

const CashReceiptModal = ({ setEmailReceiptModal }) => {
    const [loading, setLoading] = useState(false);
    const dispatch = useDispatch();
    const confirmCheckout = () => {
        setLoading(true);
        // const button = document.getElementById('completedPaymentRef'); // Access the button by ID
        // if (button) {
        //     button.click(); // Trigger the click event
        // }
        setEmailReceiptModal(true)
        setLoading(false);

    }

    const cancel = () => {
        if (!loading) {
            dispatch(setActiveOrderData({}));
            Router.push('/logistics/menu');
        }
    }

    return (
        <div className="modal fade modal-xl" id="cashReceiptModal" tabIndex="-1" aria-labelledby="paymentModalLabel" >
            <div className="modal-dialog ">
                <div className="modal-content p-3  text-center my-auto">
                    <div className="modal-body mb-3 px-5">
                        <i className="bi bi-check2-circle  check-icon"></i>
                        <p className="fs-2">Payment Done</p>
                    </div>
                    <div className=" d-flex flex-row flex-wrap gap-2 justify-content-center mb-4">
                        <button type="button" id="completedPaymentRef" className="btn btn-light bg-white px-5 py-3 border  border-light-subtle" data-bs-dismiss="modal" onClick={() => cancel()}>Cancel</button>
                        <button type="button" className=" btn  bg-success-light px-5 py-3 " data-bs-dismiss="modal">Print Receipt</button>
                    </div>
                    <div className="mb-5">
                        <button type="button" disabled={loading} className="btn btn-light bg-white px-5 py-3 border  border-light-subtle" data-bs-dismiss="modal" onClick={() => confirmCheckout()}>Email Receipt</button>
                    </div>
                </div>
            </div>
        </div>
    )
}
export default CashReceiptModal;