import Router from "next/router";
import React, { useState } from "react";
import { toast } from "react-toastify";

const PaymentReferenceModal = () => {
    const [loading, setLoading] = useState(false);
    const confirmCheckout = () => {
        setLoading(true);
        const button = document.getElementById('cancelPaymentRef'); // Access the button by ID
        if (button) {
            button.click(); // Trigger the click event
        }
        toast.success("Thank you! Your order is confirmed. 😊");
        Router.push('/logistics/menu');
        setLoading(false);
    }

    return (
        <div class="modal fade modal-xl" id="paymentReferenceModal" tabindex="-1" aria-labelledby="paymentModalLabel" aria-hidden="true">
            <div class="modal-dialog ">
                <div class="modal-content p-3  text-center">

                    <div class="modal-body mb-3 px-5">
                        <p className="fs-2">Please insert the reference Number</p>
                        <div className='d-flex flex-column flex-wrap text-start mb-4'>
                            <label className="mb-2">Reference Number</label>
                            <input type="text" className='form-control w-100 payment-key-box fs-4' style={{ maxWidth: "100%", textAlign: 'center' }} />
                        </div>
                    </div>
                    <div class=" d-flex flex-row flex-wrap gap-2 justify-content-center mb-3">
                        <button type="button" id="cancelPaymentRef" class="btn btn-light bg-white px-5 py-3 border text-body-tertiary border-light-subtle" data-bs-dismiss="modal">Cancel</button>
                        <button type="button" disabled={loading} class=" btn  bg-success-light px-5 py-3 " onClick={() => confirmCheckout()}>{loading ? "Loading..." : "Confirm"}</button>
                    </div>
                </div>
            </div>
        </div>
    )
}
export default PaymentReferenceModal;