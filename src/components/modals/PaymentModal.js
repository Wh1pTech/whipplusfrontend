import React from "react";

const PaymentModal = ({ type }) => {
    return (
        <div class="modal fade modal-lg" id="paymentModal" tabindex="-1" aria-labelledby="paymentModalLabel" aria-hidden="true">
            <div class="modal-dialog">
                <div class="modal-content p-3  text-center">

                    <div class="modal-body mb-3">
                        <p className="fs-2">Payment {type}</p>

                    </div>
                    <div class=" d-flex flex-row flex-wrap gap-2 justify-content-center mb-3">
                        <button type="button" class="btn btn-light bg-white px-5 border text-body-tertiary border-light-subtle" data-bs-dismiss="modal">Cancel</button>
                        <button type="button" class=" btn  bg-success-light px-5">Paid</button>
                    </div>
                </div>
            </div>
        </div>
    )
}
export default PaymentModal;