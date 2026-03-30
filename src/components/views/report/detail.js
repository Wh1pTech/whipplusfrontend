import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { useRouter } from 'next/router';
import { ViewTransactionAction } from '@/components/actions';
import moment from 'moment';
import { cardTypeOptions, CountryOptions, paymentTypeOptions, processorTypeOptions } from '@/components/constants/AppConstant';
import { useReactToPrint } from 'react-to-print';
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import EmailTransactionModal from '@/components/modals/EmailTransactionModal';
import { GetState } from 'react-country-state-city';
import { airwayInvoicePrintInvoice, printOrderInvoice, thermalPrintInvoice } from '@/components/functions/common-functions';
import canAccess from '@/components/store/can';
import { ItemsDisplay } from '@/components/common';
import LogisticsReportDetailLayout from '@/components/views/report/LogisticsReportDetailLayout';

const ReportDetails = () => {
    const router = useRouter();
    const pathname = usePathname();
    const isLogisticsReportDetail =
        typeof pathname === 'string' && /^\/logistics\/report\/[^/]+/.test(pathname);
    const { id } = router.query;
    const [transaction, setTransaction] = useState(null);
    const [loading, setLoading] = useState(true);
    const token = localStorage.getItem('auth_token');
    const [showAddress, setShowAddress] = useState(false);
    const [logisticsAddressOpen, setLogisticsAddressOpen] = useState(true);
    const [showEmailModal, setShowEmailModal] = useState(false);
    const [stateOptions, setStateOptions] = useState([]);
    const [stateOptions2, setStateOptions2] = useState([]);
    const [orderId, setOrderId] = useState(null);
    const contentRef = useRef(null);

    const loadTransactionDetails = (transactionId) => {
        ViewTransactionAction(transactionId, (response, error) => {
            if (response) {
                setTransaction(response.data);
                setOrderId(response?.data?.order_id);
                setLoading(false);
            } else {
                console.error('Error loading transaction:', error);
                setLoading(false);
            }
        });
    };
    useEffect(() => {
        if (id && token) {
            loadTransactionDetails(id);
        }
    }, [id, token]);

    const printContent = useReactToPrint({
        contentRef: contentRef,
        documentTitle: 'Transaction Details',
        onAfterPrint: () => {
            console.log('Printed');
        }
    });

    const handleDownloadPDF = async () => {
        const content = contentRef.current;
        const canvas = await html2canvas(content, { scale: 2 });
        const imgData = canvas.toDataURL("image/png");

        const pdf = new jsPDF("p", "mm", "a4");
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

        pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
        pdf.save("Transaction_Details.pdf");
    };

    const handleCloseEmailModal = () => {
        setShowEmailModal(false);
    }

    useEffect(() => {
        if (transaction && transaction?.customer_receiving_address && transaction?.customer_receiving_address?.country) {
            let option = CountryOptions.find(item => item.value === transaction?.customer_receiving_address?.country);
            if (option) {
                GetState(parseInt(option.id)).then((result) => {
                    let states = result.map((item) => {
                        return {
                            value: item.name,
                            label: item.name
                        }
                    })
                    setStateOptions2(states);
                });
            }

        }
    }, [transaction?.customer_receiving_address?.country]);
    useEffect(() => {
        if (transaction && transaction?.customer_shipping_address && transaction?.customer_shipping_address?.country) {
            let option = CountryOptions.find(item => item.value === transaction?.customer_shipping_address?.country);
            if (option) {
                GetState(parseInt(option.id)).then((result) => {
                    let states = result.map((item) => {
                        return {
                            value: item.name,
                            label: item.name
                        }
                    })
                    setStateOptions(states);
                });
            }

        }
    }, [transaction?.customer_shipping_address?.country]);


    if (isLogisticsReportDetail) {
        return (
            <>
                {loading ? (
                    <div className="logistics-tx-detail-page logistics-report-detail-page">
                        <div className="d-flex justify-content-center align-items-center py-5 px-3">
                            <div className="spinner-border text-primary" role="status">
                                <span className="visually-hidden">Loading...</span>
                            </div>
                        </div>
                    </div>
                ) : (
                    <LogisticsReportDetailLayout
                        transaction={transaction}
                        contentRef={contentRef}
                        orderId={orderId}
                        onBack={() => router.back()}
                        printContent={printContent}
                        handleDownloadPDF={handleDownloadPDF}
                        onEmail={() => setShowEmailModal(true)}
                        printOrderInvoice={printOrderInvoice}
                        thermalPrintInvoice={thermalPrintInvoice}
                        airwayInvoicePrintInvoice={airwayInvoicePrintInvoice}
                        stateOptions={stateOptions}
                        stateOptions2={stateOptions2}
                        addressOpen={logisticsAddressOpen}
                        setAddressOpen={setLogisticsAddressOpen}
                        loadingActions={loading}
                    />
                )}
                {showEmailModal && (
                    <EmailTransactionModal
                        transactionData={transaction}
                        show={showEmailModal}
                        onClose={handleCloseEmailModal}
                    />
                )}
            </>
        );
    }

    return (
        <div className=" mx-3 mt-4">
            <div className='d-flex flex-row justify-content-between'>
                <div className="d-flex align-items-center mb-4">
                    <button
                        className="btn btn-danger me-2"
                        onClick={() => router.back()}>
                        <i className="bi bi-arrow-left mx-1"></i>Back
                    </button>
                    <h2 className="fs-22 fw-bold mb-0">Details</h2>
                </div>
                <div>
                    <button className='btn btn-danger me-2' disabled={loading} onClick={() => printOrderInvoice(orderId)}>
                        <i className="bi bi-printer mx-1"></i>Print Invoice
                    </button>
                    <button className='btn btn-danger me-2' disabled={loading} onClick={() => thermalPrintInvoice(orderId)}>
                        <i className="bi bi-printer mx-1"></i>Print Thermal Invoice
                    </button>
                    <button className='btn btn-danger me-2' disabled={loading} onClick={() => airwayInvoicePrintInvoice(orderId)}>
                        <i className="bi bi-printer mx-1"></i>Print Airway Invoice
                    </button>
                    <button className='btn btn-danger me-2 ' disabled={loading} onClick={() => setShowAddress(!showAddress)} >
                        {showAddress ? "Address" : "Address"} {showAddress ? <i className="bi bi-eye-slash mx-1"></i> : <i className="bi bi-eye mx-1"></i>}
                    </button>
                    <button className='btn btn-danger me-2 ' disabled={loading} onClick={() => setShowEmailModal(true)}>
                        <i className="bi bi-envelope mx-1"></i>Email
                    </button>
                    {canAccess('access', 'export reports') && <><button className='btn btn-danger me-2' disabled={loading} onClick={() => printContent()}>
                        <i className="bi bi-printer mx-1"></i>Print
                    </button>
                        <button className='btn btn-danger me-2' disabled={loading} onClick={handleDownloadPDF}>
                            <i className="bi bi-download mx-1"></i>Download
                        </button></>}
                </div>

            </div>
            <div className='container py-3' ref={contentRef}>
                {loading ? (
                    <div className="text-center">
                        <div className="spinner-border text-primary" role="status">
                            <span className="visually-hidden">Loading...</span>
                        </div>
                    </div>
                ) : (<div >
                    <div className="d-flex flex-column" >
                        <div className="form-group col-md-8 row mb-3">
                            <label className="col-sm-3 col-form-label text-secondary">Order Number</label>
                            <div className="col-sm-9">
                                <input
                                    type="text"
                                    className="form-control"
                                    value={transaction?.order?.order_number || ''}
                                    readOnly
                                />
                            </div>
                        </div>

                        <div className="form-group col-md-8 row mb-3">
                            <label className="col-sm-3 col-form-label text-secondary">Tracking Number</label>
                            <div className="col-sm-9">
                                <input
                                    type="text"
                                    className="form-control"
                                    value={transaction?.order?.ninja_order_id || ''}
                                    readOnly
                                />
                            </div>
                        </div>
                        <div className="form-group col-md-8 row mb-3">
                            <label className="col-sm-3 col-form-label text-secondary">Weight</label>
                            <div className="col-sm-9">
                                <input
                                    type="text"
                                    className="form-control"
                                    value={transaction?.customer_receiving_address?.parcel_weight || "0"}
                                    readOnly
                                />
                            </div>
                        </div>
                        <div className="form-group col-md-8 row mb-3">
                            <label className="col-sm-3 col-form-label text-secondary">Amount</label>
                            <div className="col-sm-9">
                                <input
                                    type="text"
                                    className="form-control"
                                    value={`RM ${transaction?.amount || ''}`}
                                    readOnly
                                />
                            </div>
                        </div>
                        <div className="form-group col-md-8 row mb-3">
                            <label className="col-sm-3 col-form-label text-secondary">SKU</label>
                            <div className="col-sm-9">
                                <input
                                    type="text"
                                    className="form-control"
                                    value={transaction?.order?.sku || ''}
                                    readOnly
                                />
                            </div>
                        </div>

                        {transaction?.status !== "draft" && <div className="form-group col-md-8 row mb-3">
                            <label className="col-sm-3 col-form-label text-secondary">Payment Method</label>
                            <div className="col-sm-9">
                                <input
                                    type="text"
                                    className="form-control"
                                    value={paymentTypeOptions.find((item) => item.value === transaction?.payment_method)?.label || ''}
                                    readOnly
                                />
                            </div>
                        </div>}
                        {(parseFloat(transaction?.order?.payment_method_amount) > 0) && <> <div className="form-group col-md-8 row mb-3">
                            <label className="col-sm-3 col-form-label text-secondary">Bank Name</label>
                            <div className="col-sm-9">
                                <input
                                    type="text"
                                    className="form-control"
                                    value={transaction?.customer_receiving_address?.bank_name || ''}
                                    readOnly
                                />
                            </div>
                        </div>
                            <div className="form-group col-md-8 row mb-3">
                                <label className="col-sm-3 col-form-label text-secondary">Bank Account Name</label>
                                <div className="col-sm-9">
                                    <input
                                        type="text"
                                        className="form-control"
                                        value={transaction?.customer_receiving_address?.bank_account_name || ''}
                                        readOnly
                                    />
                                </div>
                            </div>
                            <div className="form-group col-md-8 row mb-3">
                                <label className="col-sm-3 col-form-label text-secondary">Bank Account Number</label>
                                <div className="col-sm-9">
                                    <input
                                        type="text"
                                        className="form-control"
                                        value={transaction?.customer_receiving_address?.bank_account_number || ''}
                                        readOnly
                                    />
                                </div>
                            </div>
                            <div className="form-group col-md-8 row mb-3">
                                <label className="col-sm-3 col-form-label text-secondary">Cod Price</label>
                                <div className="col-sm-9">
                                    <input
                                        type="text"
                                        className="form-control"
                                        value={transaction?.customer_receiving_address?.cod_price || ''}
                                        readOnly
                                    />
                                </div>
                            </div>
                            <div className="form-group col-md-8 row mb-3">
                                <label className="col-sm-3 col-form-label text-secondary">Payable Amount</label>
                                <div className="col-sm-9">
                                    <input
                                        type="text"
                                        className="form-control"
                                        value={transaction?.customer_receiving_address?.minimum_payable_amount || ''}
                                        readOnly
                                    />
                                </div>
                            </div>
                        </>}
                        {transaction?.order?.payment_method === "card" && <><div className="form-group col-md-8 row mb-3">
                            <label className="col-sm-3 col-form-label text-secondary">Reference Number</label>
                            <div className="col-sm-9">
                                <input
                                    type="text"
                                    className="form-control"
                                    value={transaction?.order?.transaction_reference || transaction?.transaction_reference_number || ''}
                                    readOnly
                                />
                            </div>
                        </div>
                            <div className="form-group col-md-8 row mb-3">
                                <label className="col-sm-3 col-form-label text-secondary">Card Type</label>
                                <div className="col-sm-9">
                                    <input
                                        type="text"
                                        className="form-control"
                                        value={cardTypeOptions.find((item) => item.value === transaction?.order?.card_type)?.label || ''}
                                        readOnly
                                    />
                                </div>
                            </div>
                            <div className="form-group col-md-8 row mb-3">
                                <label className="col-sm-3 col-form-label text-secondary">Processor Type</label>
                                <div className="col-sm-9">
                                    <input
                                        type="text"
                                        className="form-control"
                                        value={processorTypeOptions.find((item) => item.value === transaction?.order?.processor_type)?.label || ''}
                                        readOnly
                                    />
                                </div>
                            </div>
                        </>
                        }
                        <div className="form-group col-md-8 row mb-3">
                            <label className="col-sm-3 col-form-label text-secondary">Customer Name</label>
                            <div className="col-sm-9">
                                <input
                                    type="text"
                                    className="form-control"
                                    value={transaction?.customer?.name || transaction?.customer_shipping_address?.name || ""}
                                    readOnly
                                />
                            </div>
                        </div>

                        <div className="form-group col-md-8 row mb-3">
                            <label className="col-sm-3 col-form-label text-secondary">Branch</label>
                            <div className="col-sm-9">
                                <input
                                    type="text"
                                    className="form-control"
                                    value={transaction?.user?.branch?.business_name || ''}
                                    readOnly
                                />
                            </div>
                        </div>

                        <div className="form-group col-md-8 row mb-3">
                            <label className="col-sm-3 col-form-label text-secondary">Date</label>
                            <div className="col-sm-9">
                                <input
                                    type="text"
                                    className="form-control"
                                    value={moment(transaction?.created_at).format('DD/MM/YYYY')}
                                    readOnly
                                />
                            </div>
                        </div>

                        <div className="form-group col-md-8 row mb-3">
                            <label className="col-sm-3 col-form-label text-secondary">Time</label>
                            <div className="col-sm-9">
                                <input
                                    type="text"
                                    className="form-control"
                                    value={moment(transaction?.created_at).format('HH:mm:ss')}
                                    readOnly
                                />
                            </div>
                        </div>
                    </div>
                    {showAddress ?
                        <div>
                            <div className='d-flex flex-row justify-content-between mt-3'>
                                <div className='col-md-5'>
                                    <h5 className='mb-3'> Shipping Address</h5>
                                    <div className="form-group row mb-3">
                                        <label className="col-sm-3 col-form-label text-secondary">Name</label>
                                        <div className="col-sm-9">
                                            <input
                                                type="text"
                                                className="form-control"
                                                value={transaction?.customer_shipping_address?.name || 'N/A'}
                                                readOnly
                                            />
                                        </div>
                                    </div>
                                    <div className="form-group row mb-3">
                                        <label className="col-sm-3 col-form-label text-secondary">Phone Number</label>
                                        <div className="col-sm-9">
                                            <input
                                                type="text"
                                                className="form-control"
                                                value={transaction?.customer_shipping_address?.mobile_number || 'N/A'}
                                                readOnly
                                            />
                                        </div>
                                    </div>
                                    <div className="form-group row mb-3">
                                        <label className="col-sm-3 col-form-label text-secondary">Email</label>
                                        <div className="col-sm-9">
                                            <input
                                                type="text"
                                                className="form-control"
                                                value={transaction?.customer_shipping_address?.email || 'N/A'}
                                                readOnly
                                            />
                                        </div>
                                    </div>
                                    <div className="form-group row mb-3">
                                        <label className="col-sm-3 col-form-label text-secondary">Address 1</label>
                                        <div className="col-sm-9">
                                            <input
                                                type="text"
                                                className="form-control"
                                                value={transaction?.customer_shipping_address?.street_name || 'N/A'}
                                                readOnly
                                            />
                                        </div>
                                    </div>
                                    <div className="form-group row mb-3">
                                        <label className="col-sm-3 col-form-label text-secondary">Address 2</label>
                                        <div className="col-sm-9">
                                            <input
                                                type="text"
                                                className="form-control"
                                                value={transaction?.customer_shipping_address?.street_name_2 || 'N/A'}
                                                readOnly
                                            />
                                        </div>
                                    </div>
                                    <div className="form-group row mb-3">
                                        <label className="col-sm-3 col-form-label text-secondary">Area</label>
                                        <div className="col-sm-9">
                                            <input
                                                type="text"
                                                className="form-control"
                                                value={transaction?.customer_shipping_address?.area || 'N/A'}
                                                readOnly
                                            />
                                        </div>
                                    </div>
                                    <div className="form-group row mb-3">
                                        <label className="col-sm-3 col-form-label text-secondary">City</label>
                                        <div className="col-sm-9">
                                            <input
                                                type="text"
                                                className="form-control"
                                                value={transaction?.customer_shipping_address?.city || 'N/A'}
                                                readOnly
                                            />
                                        </div>
                                    </div>
                                    <div className="form-group row mb-3">
                                        <label className="col-sm-3 col-form-label text-secondary">Postcode</label>
                                        <div className="col-sm-9">
                                            <input
                                                type="text"
                                                className="form-control"
                                                value={transaction?.customer_shipping_address?.postcode || 'N/A'}
                                                readOnly
                                            />
                                        </div>
                                    </div>
                                    <div className="form-group row mb-3">
                                        <label className="col-sm-3 col-form-label text-secondary">State</label>
                                        <div className="col-sm-9">
                                            <input
                                                type="text"
                                                className="form-control"
                                                value={stateOptions?.find(item => item.value === transaction?.customer_shipping_address?.state)?.label || 'N/A'}
                                                readOnly
                                            />
                                        </div>
                                    </div>
                                    <div className="form-group row mb-3">
                                        <label className="col-sm-3 col-form-label text-secondary">Country</label>
                                        <div className="col-sm-9">
                                            <input
                                                type="text"
                                                className="form-control"
                                                value={CountryOptions?.find(item => item.value === transaction?.customer_shipping_address?.country)?.label || 'N/A'}
                                                readOnly
                                            />
                                        </div>
                                    </div>
                                </div>
                                <div className='col-md-5'>
                                    <h5 className='mb-3'> Receiver Address</h5>
                                    <div className="form-group row mb-3">
                                        <label className="col-sm-3 col-form-label text-secondary">Name</label>
                                        <div className="col-sm-9">
                                            <input
                                                type="text"
                                                className="form-control"
                                                value={transaction?.customer_receiving_address?.name || 'N/A'}
                                                readOnly
                                            />
                                        </div>
                                    </div>
                                    <div className="form-group row mb-3">
                                        <label className="col-sm-3 col-form-label text-secondary">Phone Number</label>
                                        <div className="col-sm-9">
                                            <input
                                                type="text"
                                                className="form-control"
                                                value={transaction?.customer_receiving_address?.mobile_number || 'N/A'}
                                                readOnly
                                            />
                                        </div>
                                    </div>
                                    <div className="form-group row mb-3">
                                        <label className="col-sm-3 col-form-label text-secondary">Email</label>
                                        <div className="col-sm-9">
                                            <input
                                                type="text"
                                                className="form-control"
                                                value={transaction?.customer_receiving_address?.email || 'N/A'}
                                                readOnly
                                            />
                                        </div>
                                    </div>
                                    <div className="form-group row mb-3">
                                        <label className="col-sm-3 col-form-label text-secondary">Address 1</label>
                                        <div className="col-sm-9">
                                            <input
                                                type="text"
                                                className="form-control"
                                                value={transaction?.customer_receiving_address?.street_name || 'N/A'}
                                                readOnly
                                            />
                                        </div>
                                    </div>
                                    <div className="form-group row mb-3">
                                        <label className="col-sm-3 col-form-label text-secondary">Address 2</label>
                                        <div className="col-sm-9">
                                            <input
                                                type="text"
                                                className="form-control"
                                                value={transaction?.customer_receiving_address?.street_name_2 || 'N/A'}
                                                readOnly
                                            />
                                        </div>
                                    </div>
                                    <div className="form-group row mb-3">
                                        <label className="col-sm-3 col-form-label text-secondary">Area</label>
                                        <div className="col-sm-9">
                                            <input
                                                type="text"
                                                className="form-control"
                                                value={transaction?.customer_receiving_address?.area || 'N/A'}
                                                readOnly
                                            />
                                        </div>
                                    </div>
                                    <div className="form-group row mb-3">
                                        <label className="col-sm-3 col-form-label text-secondary">City</label>
                                        <div className="col-sm-9">
                                            <input
                                                type="text"
                                                className="form-control"
                                                value={transaction?.customer_receiving_address?.city || 'N/A'}
                                                readOnly
                                            />
                                        </div>
                                    </div>
                                    <div className="form-group row mb-3">
                                        <label className="col-sm-3 col-form-label text-secondary">Postcode</label>
                                        <div className="col-sm-9">
                                            <input
                                                type="text"
                                                className="form-control"
                                                value={transaction?.customer_receiving_address?.postcode || 'N/A'}
                                                readOnly
                                            />
                                        </div>
                                    </div>
                                    <div className="form-group row mb-3">
                                        <label className="col-sm-3 col-form-label text-secondary">State</label>
                                        <div className="col-sm-9">
                                            <input
                                                type="text"
                                                className="form-control"
                                                value={stateOptions2?.find(item => item.value === transaction?.customer_receiving_address?.state)?.label || 'N/A'}
                                                readOnly
                                            />
                                        </div>
                                    </div>
                                    <div className="form-group row mb-3">
                                        <label className="col-sm-3 col-form-label text-secondary">Country</label>
                                        <div className="col-sm-9">
                                            <input
                                                type="text"
                                                className="form-control"
                                                value={CountryOptions?.find(item => item.value === transaction?.customer_receiving_address?.country)?.label || 'N/A'}
                                                readOnly
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>
                            {/* Declaration Form Section */}
                            {transaction?.customer_receiving_address?.declaration_form && (
                                <div className='mt-4 mb-4'>
                                    <div className="card">
                                        <div className="card-header bg-primary text-white">
                                            <h5 className='mb-0'>Declaration Form</h5>
                                        </div>
                                        <div className="card-body">
                                            <div className="row">
                                                <div className="col-md-6">
                                                    <div className="form-group row mb-3">
                                                        <label className="col-sm-4 col-form-label text-secondary fw-bold">Declaration Name</label>
                                                        <div className="col-sm-8">
                                                            <input
                                                                type="text"
                                                                className="form-control"
                                                                value={transaction?.customer_receiving_address?.declaration_name || 'N/A'}
                                                                readOnly
                                                            />
                                                        </div>
                                                    </div>
                                                    <div className="form-group row mb-3">
                                                        <label className="col-sm-4 col-form-label text-secondary fw-bold">Product Name</label>
                                                        <div className="col-sm-8">
                                                            <input
                                                                type="text"
                                                                className="form-control"
                                                                value={transaction?.customer_receiving_address?.product_item || 'N/A'}
                                                                readOnly
                                                            />
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="col-md-6">
                                                    {transaction?.customer_receiving_address?.item_image_url && (
                                                        <div className="form-group row mb-3">
                                                            <label className="col-sm-4 col-form-label text-secondary fw-bold">Item Image</label>
                                                            <div className="col-sm-8">
                                                                <img
                                                                    src={transaction?.customer_receiving_address?.item_image_url}
                                                                    alt="Item"
                                                                    className="img-fluid rounded"
                                                                    style={{ maxWidth: '200px', maxHeight: '150px' }}
                                                                />
                                                            </div>
                                                        </div>
                                                    )}
                                                    {transaction?.customer_receiving_address?.authorzie_letter_url && (
                                                        <div className="form-group row mb-3">
                                                            <label className="col-sm-4 col-form-label text-secondary fw-bold">MSGS/ Commercial Invoice/ Packing List</label>
                                                            <div className="col-sm-8">
                                                                <a
                                                                    href={transaction?.customer_receiving_address?.authorzie_letter_url}
                                                                    target="_blank"
                                                                    rel="noopener noreferrer"
                                                                    className="btn btn-outline-primary btn-sm"
                                                                >
                                                                    <i className="bi bi-file-earmark-text me-1"></i>
                                                                    View MSGS/ Commercial Invoice/ Packing List
                                                                </a>
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                            <div className="row">
                                                <div className="col-12">
                                                    <div className="form-group row mb-3">
                                                        <label className="col-sm-2 col-form-label text-secondary fw-bold">Item Description</label>
                                                        <div className="col-sm-10">
                                                            <textarea
                                                                className="form-control"
                                                                rows="3"
                                                                value={transaction?.customer_receiving_address?.item_description || 'N/A'}
                                                                readOnly
                                                            />
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                            {/* Items Section */}
                                            <div className="row mt-3">
                                                <div className="col-12">
                                                    <div className="form-group">
                                                        <label className="col-sm-12 col-form-label text-secondary fw-bold mb-2">Items</label>
                                                        <div className="col-sm-12">
                                                            <ItemsDisplay items={transaction?.customer_receiving_address?.items} />
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                        : null}
                </div>
                )}
            </div>
            {showEmailModal && <EmailTransactionModal transactionData={transaction} show={showEmailModal} onClose={handleCloseEmailModal} />}
        </div >
    );
};

export default ReportDetails;