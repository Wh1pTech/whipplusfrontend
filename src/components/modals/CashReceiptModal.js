import Router from "next/router";
import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { setActiveOrderData, setIsCashModalOpen, setOrders } from "@/redux/auth/user.slice";
import { toast } from "react-toastify";
import Modal from "react-bootstrap/Modal";
import { getUpsInternationalFormsPdfAction, printAirwayInvoiceAction, printOrderAirwayInvoiceMultiAction, printOrderInvoiceAction, printOrderThermalInvoiceAction, printOrderThermalInvoiceMultiAction, ViewAddedCartAction } from "../actions";


const CashReceiptModal = ({ isCashModalOpen, setEmailReceiptModal, isSingleOrder, orders, setEinvoiceReceiptModal }) => {
    const [loading, setLoading] = useState(false);
    const dispatch = useDispatch();
    const activeOrderData = useSelector(state => state.data.activeOrderData);
    const allOrders = useSelector(state => state.data.orders);
    const token = localStorage.getItem('auth_token');
    const [orderId, setOrderId] = useState(activeOrderData?.id);
    const [ordersList, setOrdersList] = useState([]);
    const selectedOrder = allOrders.find(order => order.id == orderId) || activeOrderData;
    const shippingCountry = selectedOrder?.shipping_address?.country;
    const receivingCountry = selectedOrder?.receiving_address?.country;
    const isUPS = selectedOrder?.receiving_address?.service_provider === 'UPS';
    
    const showUpsDocsButton =
      shippingCountry &&
      receivingCountry &&
      shippingCountry !== receivingCountry &&
      isUPS;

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
            Router.push('/logistics/menu?refresh=1');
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
        setLoading(false);
    }

    function printThermalInvoice(base64HtmlContent) {
        const printWindow = window.open('', '_blank', 'width=58mm');
    
        // 🛡️ Protect against popup-blocked
        if (!printWindow || !printWindow.document) {
            console.error("Popup blocked or failed to open.");
            alert("Unable to open print window. Please allow popups for this site.");
            setLoading(false);
            return;
        }
    
        printWindow.document.open();
        printWindow.document.write(`
            <html>
            <head>
                <title>Invoice</title>
                <meta charset="UTF-8">
                <style>
                </style>
            </head>
            <body>
                ${base64HtmlContent}
                <script>
                    function waitForImagesToLoad(callback) {
                        const images = document.images;
                        let loaded = 0;
                        if (images.length === 0) {
                            callback();
                            return;
                        }
                        for (let i = 0; i < images.length; i++) {
                            if (images[i].complete) {
                                loaded++;
                            } else {
                                images[i].addEventListener('load', () => {
                                    loaded++;
                                    if (loaded === images.length) callback();
                                });
                                images[i].addEventListener('error', () => {
                                    loaded++;
                                    if (loaded === images.length) callback();
                                });
                            }
                        }
                        if (loaded === images.length) callback();
                    }
    
                    window.onload = function () {
                        waitForImagesToLoad(() => {
                            setTimeout(() => {
                                window.print();
                                window.close();
                                window.opener.postMessage('printComplete', '*');
                            }, 300);
                        });
                    };
                </script>
            </body>
            </html>
        `);
        printWindow.document.close();

        // Listen for the print completion message
        window.addEventListener('message', function handler(event) {
            if (event.data === 'printComplete') {
                setLoading(false);
                window.removeEventListener('message', handler);
            }
        });
    }
    
    
    
    const printOrderInvoice = () => {
        setLoading(true);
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
            } else {
                setLoading(false);

            }
        })
    }

    const thermalPrintInvoice = () => {
        setLoading(true);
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
            } else {
                setLoading(false);

            }
        })
    }
    const thermalPrintInvoicemulti = () => {
        setLoading(true);
        console.log(orders);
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
            } else {
                setLoading(false);

            }
        })
    }
    const airwayInvoicePrintInvoicemulti = () => {
        const payload = {
            order_ids: orders || [],
        }
        setLoading(true);
        printOrderAirwayInvoiceMultiAction(payload, (response, error) => {
            if (response) {
                // dispatch(setActiveOrderData({}));
                // const button = document.getElementById('completedPaymentRef'); // Access the button by ID
                // if (button) {
                //     button.click(); // Trigger the click event
                // }
                printThermalInvoice(response.invoice_html);
            } else {
                setLoading(false);

            }
        })
    }
    const airwayInvoicePrintInvoice = () => {
        setLoading(true);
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
            } else {
                setLoading(false);

            }
        })
    }

    const viewUpsInternationalForms = () => {
        setLoading(true);
        if (!orderId) {
            toast.error("Order not selected");
            setLoading(false);
            return;
        }

        getUpsInternationalFormsPdfAction(orderId, (blob, error) => {
            if (!blob) {
                setLoading(false);
                return;
            }
            const url = window.URL.createObjectURL(blob);
            const w = window.open(url, "_blank");
            if (!w) {
                toast.error("Popup blocked. Please allow popups to view PDF.");
            }
            setTimeout(() => window.URL.revokeObjectURL(url), 60_000);
            setLoading(false);
        });
    };
    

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
                        <p className="fs-2">Payment {loading == true ? "loading" : "Done"}</p>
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
                    {loading}
                    <div className="d-flex flex-row flex-wrap gap-2 justify-content-center mb-4" >
                        {loading && (
                            <div className="skeleton-loader">
                                <div className="skeleton-button"></div>
                                <div className="skeleton-button"></div>
                                <div className="skeleton-button"></div>
                                <div className="skeleton-button"></div>
                                <div className="skeleton-button"></div>
                                <div className="skeleton-button"></div>
                            </div>
                        )}
                    </div>
                    {!loading && <><div className=" d-flex flex-row flex-wrap gap-2 justify-content-center mb-4">
                        <button type="button" disabled={loading} className=" btn btn-light flex-fill bg-white px-5 py-3 border  border-light-subtle " style={{ maxWidth: '250px' }} onClick={() => printOrderInvoice()}>A4 Receipt</button>
                        {!isSingleOrder && ordersList.length > 1&&<button type="button" disabled={loading} className=" btn btn-light flex-fill bg-white px-5 py-3 border  border-light-subtle " style={{ maxWidth: '250px' }} onClick={() => thermalPrintInvoicemulti()}>80MM Receipt (All)</button>}
                        <button type="button" disabled={loading} className=" btn btn-light flex-fill bg-white px-5 py-3 border  border-light-subtle" style={{ maxWidth: '250px' }} onClick={() => thermalPrintInvoice()}>80MM Receipt</button>
                    </div>
                    <div className="d-flex flex-row flex-wrap gap-2 justify-content-center mb-4">
                        <button type="button" disabled={loading} className="btn btn-light flex-fill bg-white px-5 py-3 border  border-light-subtle" style={{ maxWidth: '250px' }} data-bs-dismiss="modal" onClick={() => confirmCheckout()}>Email Receipt</button>
                        {allOrders.find(order => order.id == orderId)?.ninja_order_id && <button type="button" disabled={loading} className=" btn btn-light flex-fill bg-white px-5 py-3 border  border-light-subtle " style={{ maxWidth: '250px' }} onClick={() => airwayInvoicePrintInvoice()}>Airway</button>}
                        {!isSingleOrder && ordersList.length > 1&&<button type="button" disabled={loading} className=" btn btn-light flex-fill bg-white px-5 py-3 border  border-light-subtle " style={{ maxWidth: '250px' }} onClick={() => airwayInvoicePrintInvoicemulti()}>Airway (All)</button>}
                    </div>
                    {showUpsDocsButton && (
                        <div className="d-flex flex-row flex-wrap gap-2 justify-content-center mb-4">
                            <button type="button" disabled={loading} className="btn btn-light flex-fill bg-white px-5 py-3 border  border-light-subtle" style={{ maxWidth: '250px' }} onClick={() => viewUpsInternationalForms()}>UPS Docs (PDF)</button>
                        </div>
                    )}
                    <div className="d-flex flex-row flex-wrap gap-2 justify-content-center mb-4">

                        <button type="button" id="completedPaymentRef" className="btn btn-primary flex-fill px-5 py-3" data-bs-dismiss="modal" style={{ maxWidth: '250px' }} onClick={() => cancel()}>Done</button>
                    </div></>}
                </div>
            </div>
            </Modal>
    )
}
export default CashReceiptModal;
