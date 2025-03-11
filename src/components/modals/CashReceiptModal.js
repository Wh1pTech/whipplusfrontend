import Router from "next/router";
import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { setActiveOrderData } from "@/redux/auth/user.slice";
import { toast } from "react-toastify";
import { printAirwayInvoiceAction, printOrderInvoiceAction, printOrderThermalInvoiceAction } from "../actions";

const CashReceiptModal = ({ setEmailReceiptModal }) => {
    const [loading, setLoading] = useState(false);
    const dispatch = useDispatch();
    const activeOrderData = useSelector(state => state.data.activeOrderData);
    const confirmCheckout = () => {
        setLoading(true);
        // const button = document.getElementById('completedPaymentRef'); // Access the button by ID
        // if (button) {
        //     button.click(); // Trigger the click event
        // }
        setEmailReceiptModal(true)
        setLoading(false);

    }
    console.log("*****activeOrderData", activeOrderData);

    const cancel = () => {
        if (!loading) {
            dispatch(setActiveOrderData({}));
            window.location.href = '/logistics/menu';
        }
    };
    function printInvoice(invoice) {
        // Define your invoice HTML as a string
        var invoiceHtml = invoice;

        // Open a new window
        var printWindow = window.open('', '', 'width=1200,height=600');

        // Write the HTML content to the new window
        printWindow.document.write(invoiceHtml);

        // // Close the document to render the content
        printWindow.document.close();
        setTimeout(() => {
            // Call the print method
            printWindow.print();
        }, 100);
    }
    function printThermalInvoice(invoice) {
        // Define your invoice HTML as a string
        var invoiceHtml = invoice;

        // Open a new window
        var printWindow = window.open('', '', 'width=58');

        // Write the HTML content to the new window
        printWindow.document.write(invoiceHtml);

        // // Close the document to render the content
        printWindow.document.close();
        setTimeout(() => {
            // Call the print method
            printWindow.print();
        }, 100);
    }
    const printOrderInvoice = () => {
        const payload = {
            order_id: activeOrderData ? activeOrderData.id : '',
        }
        printOrderInvoiceAction(payload, (response, error) => {
            if (response) {
                // dispatch(setActiveOrderData({}));
                // const button = document.getElementById('completedPaymentRef'); // Access the button by ID
                // if (button) {
                //     button.click(); // Trigger the click event
                // }
                printInvoice(response.invoice_html);
                setLoading(false);
            } else {
                setLoading(false);

            }
        })
    }

    const thermalPrintInvoice = () => {
        const payload = {
            order_id: activeOrderData ? activeOrderData.id : '',
        }
        printOrderThermalInvoiceAction(payload, (response, error) => {
            if (response) {
                // dispatch(setActiveOrderData({}));
                // const button = document.getElementById('completedPaymentRef'); // Access the button by ID
                // if (button) {
                //     button.click(); // Trigger the click event
                // }
                printThermalInvoice(response.invoice_html);
                setLoading(false);
            } else {
                setLoading(false);

            }
        })
    }
    const airwayInvoicePrintInvoice = () => {
        const payload = {
            order_id: activeOrderData ? activeOrderData.id : '',
        }
        printAirwayInvoiceAction(payload, (response, error) => {
            if (response) {
                // dispatch(setActiveOrderData({}));
                // const button = document.getElementById('completedPaymentRef'); // Access the button by ID
                // if (button) {
                //     button.click(); // Trigger the click event
                // }
                printInvoice(response.airway_bill_html);
                setLoading(false);
            } else {
                setLoading(false);

            }
        })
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
                        <button type="button" disabled={loading} className=" btn btn-light flex-fill bg-white px-5 py-3 border  border-light-subtle " style={{ maxWidth: '250px' }} onClick={() => printOrderInvoice()}>Print Receipt</button>
                        <button type="button" disabled={loading} className=" btn btn-light flex-fill bg-white px-5 py-3 border  border-light-subtle" style={{ maxWidth: '250px' }} onClick={() => thermalPrintInvoice()}>Thermal Print</button>
                    </div>
                    <div className="d-flex flex-row flex-wrap gap-2 justify-content-center mb-4">
                        <button type="button" disabled={loading} className="btn btn-light flex-fill bg-white px-5 py-3 border  border-light-subtle" style={{ maxWidth: '250px' }} data-bs-dismiss="modal" onClick={() => confirmCheckout()}>Email Receipt</button>
                        <button type="button" disabled={loading} className=" btn btn-light flex-fill bg-white px-5 py-3 border  border-light-subtle " style={{ maxWidth: '250px' }} onClick={() => airwayInvoicePrintInvoice()}>Airway Invoice</button>
                    </div>
                    <div className="d-flex flex-row flex-wrap gap-2 justify-content-center mb-4">

                        <button type="button" id="completedPaymentRef" className="btn btn-primary flex-fill px-5 py-3" data-bs-dismiss="modal" style={{ maxWidth: '250px' }} onClick={() => cancel()}>Done</button>
                    </div>
                </div>
            </div>
        </div>
    )
}
export default CashReceiptModal;