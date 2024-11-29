import Router from "next/router";
import React, { useState } from "react";
import { toast } from "react-toastify";

const CashReceiptModal = () => {
    const [loading, setLoading] = useState(false);
    const confirmCheckout = () => {
        setLoading(true);
        const button = document.getElementById('completedPaymentRef'); // Access the button by ID
        if (button) {
            button.click(); // Trigger the click event
        }
        setLoading(false);
    }

    return (
        <div class="modal fade modal-xl" id="cashReceiptModal" tabindex="-1" aria-labelledby="paymentModalLabel" aria-hidden="true">
            <div class="modal-dialog ">
                <div class="modal-content p-3  text-center my-auto">
                    <div class="modal-body mb-3 px-5">
                        <i class="bi bi-check2-circle  check-icon"></i>
                        <p className="fs-2">Payment Done</p>
                    </div>
                    <div class=" d-flex flex-row flex-wrap gap-2 justify-content-center mb-4">
                        <button type="button" id="completedPaymentRef" class="btn btn-light bg-white px-5 py-3 border text-body-tertiary border-light-subtle" data-bs-dismiss="modal">Cancel</button>
                        <button type="button" class=" btn  bg-success-light px-5 py-3 " >Print Receipt</button>
                    </div>
                    <div className="mb-5">
                        <button type="button" class="btn btn-light bg-white px-5 py-3 border  border-light-subtle" data-bs-dismiss="modal">Email Receipt</button>
                    </div>
                </div>
            </div>
        </div>
    )
}
export default CashReceiptModal;