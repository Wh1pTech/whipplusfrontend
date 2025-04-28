import Router from "next/router";
import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { setActiveOrderData, setIsCashModalOpen, setOrders } from "@/redux/auth/user.slice";
import { toast } from "react-toastify";
import Modal from "react-bootstrap/Modal";
import { printAirwayInvoiceAction, printOrderAirwayInvoiceMultiAction, printOrderInvoiceAction, printOrderThermalInvoiceAction, printOrderThermalInvoiceMultiAction, ViewAddedCartAction } from "../actions";

const CashReceiptModal = ({ isCashModalOpen, setEmailReceiptModal, isSingleOrder,orders, setEinvoiceReceiptModal }) => {
    const [loading, setLoading] = useState(false);
    const dispatch = useDispatch();
    const activeOrderData = useSelector(state => state.data.activeOrderData);
    const allOrders = useSelector(state => state.data.orders);
    const token = localStorage.getItem('auth_token');
    const [orderId, setOrderId] = useState(activeOrderData?.id);
    const [ordersList, setOrdersList] = useState([]);

    const success = () => {
        const modalReferenceElement = document.getElementById('cashReceiptModal');
        if (modalReferenceElement) {
            const modal = bootstrap.Modal.getInstance(modalReferenceElement);
            if (modal) {
                modal.hide();
            }
        }
    }

    const confirmCheckout = () => {
        setLoading(true);
        success(); // Close the current modal
        setEmailReceiptModal(true);
        setLoading(false);
    }

    const sendEinvoice = () => {
        setLoading(true);
        success(); // Close the current modal
        setEinvoiceReceiptModal(true);
        setLoading(false);
    }

    useEffect(() => {
        if (token && allOrders.length > 0) {
            const orderResponse = allOrders.map(order => ({ label: order.order_number, value: order.id }));
            setOrdersList(orderResponse);
        }
    }, [token, allOrders]);
    const cancel = () => {
        if (!loading) {
            dispatch(setIsCashModalOpen(false));
            dispatch(setActiveOrderData({}));
            dispatch(setOrders([]));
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
        }, 500);
    }
    function printThermalInvoice(invoice) {
        // Define your invoice HTML as a string
        let cashDrawerCommand = `<div style="display: none;">\x1B\x70\x00\x19\xFA</div>`;
        var invoiceHtml = cashDrawerCommand + invoice;
        // Open a new window
        var printWindow = window.open('', '', 'width=58');

        // Write the HTML content to the new window
        printWindow.document.write(invoiceHtml);

        // // Close the document to render the content
        printWindow.document.close();
        setTimeout(() => {
            // Call the print method
            printWindow.print();
        }, 500);
    }
    const printOrderInvoice = () => {
        const payload = {
            order_id: orderId || '',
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
            order_id: orderId || '',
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
    const thermalPrintInvoicemulti = () => {
        const payload = {
            order_ids: orders || [],
        }
        printOrderThermalInvoiceMultiAction(payload, (response, error) => {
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
    const airwayInvoicePrintInvoicemulti = () => {
        const payload = {
            order_ids: orders || [],
        }
        printOrderAirwayInvoiceMultiAction(payload, (response, error) => {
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
            order_id: orderId || '',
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
        <Modal
        show={isCashModalOpen}
        onHide={() => onclose()}
        backdrop="static"
        keyboard={false}
        size="lg"
        id="cashReceiptModal"
        centered

    >
        {/* <div className="modal fade modal-xl"  tabIndex="-1" aria-labelledby="paymentModalLabel" > */}
            <div className=" ">
                <div className="p-3  text-center my-auto">
                    <div className="modal-body mb-3 px-5">
                        <i className="bi bi-check2-circle  check-icon"></i>
                        <p className="fs-2">Payment Done</p>
                    </div>
                    {!isSingleOrder && ordersList.length > 1 && <>
                        <div className="d-flex flex-row flex-wrap justify-content-center align-items-center mb-4">
                            <p className="fs-6 fw-bold mb-0 me-3">Select Order</p>
                            <select className="form-select px-5 py-3" defaultValue={orderId} onChange={(e) => setOrderId(e.target.value)} style={{ maxWidth: '400px' }}>
                                {ordersList.map((order) => (
                                    <option value={order.value} selected={order.value === orderId}>{order.label}</option>
                                ))}
                            </select>

                        </div>
                        <div className="d-flex flex-row flex-wrap gap-2 justify-content-center mb-4">
                            <div className="flex-fill" style={{ maxWidth: '520px' }}><hr /></div>
                        </div>
                    </>
                    }
                    <div className=" d-flex flex-row flex-wrap gap-2 justify-content-center mb-4">
                        <button type="button" disabled={loading} className=" btn btn-light flex-fill bg-white px-5 py-3 border  border-light-subtle " style={{ maxWidth: '250px' }} onClick={() => printOrderInvoice()}>Print Receipt</button>
                        {!isSingleOrder && ordersList.length > 1&&<button type="button" disabled={loading} className=" btn btn-light flex-fill bg-white px-5 py-3 border  border-light-subtle " style={{ maxWidth: '250px' }} onClick={() => thermalPrintInvoicemulti()}>All order Thermal Print</button>}
                        <button type="button" disabled={loading} className=" btn btn-light flex-fill bg-white px-5 py-3 border  border-light-subtle" style={{ maxWidth: '250px' }} onClick={() => thermalPrintInvoice()}>Thermal Print</button>
                    </div>
                    <div className="d-flex flex-row flex-wrap gap-2 justify-content-center mb-4">
                        <button type="button" disabled={loading} className="btn btn-light flex-fill bg-white px-5 py-3 border  border-light-subtle" style={{ maxWidth: '250px' }} data-bs-dismiss="modal" onClick={() => confirmCheckout()}>Email Receipt</button>
                        <button type="button" disabled={loading} className=" btn btn-light flex-fill bg-white px-5 py-3 border  border-light-subtle " style={{ maxWidth: '250px' }} data-bs-dismiss="modal" onClick={() => sendEinvoice()}>Einvoice Receipt</button>
                        {allOrders.find(order => order.id == orderId)?.ninja_order_id && <button type="button" disabled={loading} className=" btn btn-light flex-fill bg-white px-5 py-3 border  border-light-subtle " style={{ maxWidth: '250px' }} onClick={() => airwayInvoicePrintInvoice()}>Airway Invoice</button>}
                        {!isSingleOrder && ordersList.length > 1&&<button type="button" disabled={loading} className=" btn btn-light flex-fill bg-white px-5 py-3 border  border-light-subtle " style={{ maxWidth: '250px' }} onClick={() => airwayInvoicePrintInvoicemulti()}>All Airway Invoices</button>}
                    </div>
                    <div className="d-flex flex-row flex-wrap gap-2 justify-content-center mb-4">

                        <button type="button" id="completedPaymentRef" className="btn btn-primary flex-fill px-5 py-3" data-bs-dismiss="modal" style={{ maxWidth: '250px' }} onClick={() => cancel()}>Done</button>
                    </div>
                </div>
            </div>
            </Modal>
    )
}
export default CashReceiptModal;