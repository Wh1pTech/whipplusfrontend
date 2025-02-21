import Router from "next/router";
import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import { CardDetailsAction } from "../actions";
import { saveOrderAction } from "../actions/OrderActions";

const PaymentReferenceModal = () => {
    const [loading, setLoading] = useState(false);
    const dispatch = useDispatch();
    const [referenceNumber, setReferenceNumber] = useState('');
    const activeOrderData = useSelector(state => state.data.activeOrderData);
    const handleSubmit = () => {
        setLoading(true);
        if (referenceNumber === '') {
            toast.error('Please enter the reference number');
            setLoading(false);
            return;
        } else {

            const payload = {
                transaction_reference_number: referenceNumber,
                order_id: activeOrderData.id,
                payment_status: "paid",
                payment_method: "card",
            }
            saveOrderAction(payload, (response) => {
                if (response) {

                    const button = document.getElementById('cancelPaymentRef'); // Access the button by ID
                    if (button) {
                        button.click(); // Trigger the click event
                    }
                    const modalReferenceElement = document.getElementById('cashReceiptModal');
                    const referencemodal = new bootstrap.Modal(modalReferenceElement);// Retrieve the modal instance
                    if (referencemodal) {
                        referencemodal.show();
                    }
                    setLoading(false);
                }
            })

        }
    }

    return (
        <div className="modal fade modal-xl" id="paymentReferenceModal" tabIndex="-1" aria-labelledby="paymentModalLabel" >
            <div className="modal-dialog ">
                <div className="modal-content p-3  text-center">
                    <div className="modal-body mb-3 px-5">
                        <p className="fs-2">Please insert the reference Number</p>
                        <div className='d-flex flex-column flex-wrap text-start mb-4'>
                            <label className="mb-2">Reference Number</label>
                            <input type="text" id="reference_number" className='form-control w-100 payment-key-box fs-4' style={{ maxWidth: "100%", textAlign: 'center' }} onChange={(e) => setReferenceNumber(e.target.value)} />
                        </div>
                    </div>
                    <div className=" d-flex flex-row flex-wrap gap-2 justify-content-center mb-3">
                        <button type="button" id="cancelPaymentRef" className="btn btn-light bg-white px-5 py-3 border  border-light-subtle" data-bs-dismiss="modal">Cancel</button>
                        <button type="button" disabled={loading} className=" btn  bg-success-light px-5 py-3 " onClick={() => handleSubmit()}>{loading ? "Loading..." : "Confirm"}</button>
                    </div>
                </div>
            </div>
        </div >
    )
}
export default PaymentReferenceModal;