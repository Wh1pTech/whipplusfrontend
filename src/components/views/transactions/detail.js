import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/router';
import { printAirwayInvoiceAction, updateCustomerTransactionAddressAction, updateTransactionAction, ViewTransactionAction } from '@/components/actions';
import { ViewUserBillingAction } from '@/components/actions/AdminActions';
import moment from 'moment';
import { cardTypeOptions, CountryOptions, paymentTypeOptions, processorTypeOptions } from '@/components/constants/AppConstant';
import { useReactToPrint } from 'react-to-print';
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import EmailTransactionModal from '@/components/modals/EmailTransactionModal';
import { GetState } from 'react-country-state-city';
import { useFormik } from 'formik';
import Select from "react-select";
import { airwayInvoicePrintInvoice, printOrderInvoice, thermalPrintInvoice } from '@/components/functions/common-functions';
import * as yup from "yup";
import can from '@/components/store/can';

const customStyles = {
    control: (styles) => ({
        ...styles,
        minHeight: '42px',
        borderColor: '#e5e5e5'

    }),
};
const schema = yup.object().shape({
    mobile_number: yup.string().required('Mobile Number is  required'),
    name: yup.string().required('Name is  required '),
    street_name: yup.string().required("Address 1 is required"),
    postcode: yup.string().required("Post Code is required"),
    city: yup.string().required('City is  required '),
    state: yup.string().required('State is  required '),
    country: yup.string().required('Country is  required '),
});
const TransactionDetails = () => {
    const router = useRouter();
    const { id } = router.query;
    const [transaction, setTransaction] = useState(null);
    const [loading, setLoading] = useState(true);
    const token = localStorage.getItem('auth_token');
    const [showAddress, setShowAddress] = useState(false);
    const [editAddress, setEditAddress] = useState(false);
    const [editTransaction, setEditTransaction] = useState(false);
    const [showEmailModal, setShowEmailModal] = useState(false);
    const [orderId, setOrderId] = useState(null);
    const contentRef = useRef(null);
    const [stateOptions, setStateOptions] = useState([]);
    const [stateOptions2, setStateOptions2] = useState([]);

    const loadTransactionDetails = (transactionId) => {
        ViewTransactionAction(transactionId, (response, error) => {
            if (response) {
                console.log("response", response);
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

    const formik = useFormik({
        initialValues: {
            mobile_number: transaction?.customer_receiving_address && transaction?.customer_receiving_address.mobile_number ? transaction?.customer_receiving_address.mobile_number : '',
            name: transaction?.customer_receiving_address && transaction?.customer_receiving_address.name ? transaction?.customer_receiving_address.name : '',
            email: transaction?.customer_receiving_address && transaction?.customer_receiving_address.email ? transaction?.customer_receiving_address.email : '',
            area: transaction?.customer_receiving_address && transaction?.customer_receiving_address.area ? transaction?.customer_receiving_address.area : '',
            street_name: transaction?.customer_receiving_address && transaction?.customer_receiving_address.street_name ? transaction?.customer_receiving_address.street_name : '',
            street_name_2: transaction?.customer_receiving_address && transaction?.customer_receiving_address.street_name_2 ? transaction?.customer_receiving_address.street_name_2 : '',
            postcode: transaction?.customer_receiving_address && transaction?.customer_receiving_address.postcode ? transaction?.customer_receiving_address.postcode : '',
            city: transaction?.customer_receiving_address && transaction?.customer_receiving_address.city ? transaction?.customer_receiving_address.city : '',
            state: transaction?.customer_receiving_address && transaction?.customer_receiving_address.state ? transaction?.customer_receiving_address.state : '',
            country: transaction?.customer_receiving_address && transaction?.customer_receiving_address.country ? transaction?.customer_receiving_address.country : 'MY',
        },
        enableReinitialize: true,
        // validationSchema: schema,
        onSubmit: (values, actions) => {
            let payload = values;
            actions.setSubmitting(true);
            let id = transaction?.customer_receiving_address.id || ""
            updateCustomerTransactionAddressAction(id, payload, (response, err) => {
                if (response) {
                    actions.setSubmitting(false);
                    setEditAddress(false);
                }
            });
            actions.setSubmitting(false);
        }
    });

    const formik1 = useFormik({
        initialValues: {
            payment_method: transaction?.payment_method || "",
        },
        enableReinitialize: true,
        // validationSchema: schema,
        onSubmit: (values, actions) => {
            let payload = values;
            actions.setSubmitting(true);
            let id = transaction?.id || ""
            console.log("payload", payload, transaction);
            updateTransactionAction(id, payload, (response, err) => {
                if (response) {
                    actions.setSubmitting(false);
                    setEditTransaction(false);
                }
            });
            actions.setSubmitting(false);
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


    return (
        <div className="bg-theme min-vh-100">
            {/* Header Section */}
            <div className="bg-white shadow-sm border-bottom">
                <div className="container-fluid py-3">
                    <div className='d-flex flex-row justify-content-between align-items-center'>
                        <div className="d-flex align-items-center">
                            <button
                                className="btn btn-outline-primary me-3 d-flex align-items-center"
                                onClick={() => router.back()}
                                style={{ 
                                    borderColor: 'var(--default-color)', 
                                    color: 'var(--default-color)',
                                    borderRadius: '8px',
                                    padding: '8px 16px'
                                }}>
                                <i className="bi bi-arrow-left me-2"></i>Back
                            </button>
                            <div>
                                <h1 className="fs-22 fw-bold mb-0 text-dark">Kedai Logistic</h1>
                                <h2 className="fs-18 fw-semibold mb-0 text-secondary">Transaction Details</h2>
                            </div>
                        </div>
                        <div className="d-flex flex-wrap gap-2">
                            <button 
                                className='btn btn-primary d-flex align-items-center' 
                                disabled={loading} 
                                onClick={() => printOrderInvoice(orderId)}
                                style={{ borderRadius: '8px', padding: '8px 16px' }}>
                                <i className="bi bi-printer me-2"></i>Print Invoice
                            </button>
                            <button 
                                className='btn btn-primary d-flex align-items-center' 
                                disabled={loading} 
                                onClick={() => thermalPrintInvoice(orderId)}
                                style={{ borderRadius: '8px', padding: '8px 16px' }}>
                                <i className="bi bi-printer me-2"></i>Print Thermal Invoice
                            </button>
                            <button 
                                className='btn btn-primary d-flex align-items-center' 
                                disabled={loading} 
                                onClick={() => airwayInvoicePrintInvoice(orderId)}
                                style={{ borderRadius: '8px', padding: '8px 16px' }}>
                                <i className="bi bi-printer me-2"></i>Print Airway Invoice
                            </button>
                            {can("access", "update orders") && <>
                                <button 
                                    className='btn btn-outline-primary d-flex align-items-center' 
                                    disabled={loading} 
                                    onClick={() => {
                                        if (editTransaction) {
                                            formik1.handleSubmit();
                                        } else {
                                            setEditTransaction(true);
                                        }
                                    }}
                                    style={{ borderRadius: '8px', padding: '8px 16px' }}>
                                    {editTransaction ? <i className="bi bi-pencil me-2"></i> : <i className="bi bi-lock-fill me-2"></i>} 
                                    {editTransaction ? "Edit Transaction" : "Transaction"}
                                </button>

                                {showAddress && <button 
                                    className='btn btn-outline-primary d-flex align-items-center' 
                                    disabled={loading} 
                                    onClick={() => setEditAddress(!editAddress)}
                                    style={{ borderRadius: '8px', padding: '8px 16px' }}>
                                    {editAddress ? <i className="bi bi-pencil me-2"></i> : <i className="bi bi-lock-fill me-2"></i>} 
                                    Address
                                </button>}
                                <button 
                                    className='btn btn-outline-primary d-flex align-items-center' 
                                    disabled={loading} 
                                    onClick={() => setShowAddress(!showAddress)}
                                    style={{ borderRadius: '8px', padding: '8px 16px' }}>
                                    {showAddress ? <i className="bi bi-eye-slash me-2"></i> : <i className="bi bi-eye me-2"></i>}
                                    Address
                                </button>
                            </>}
                            <button 
                                className='btn btn-outline-primary d-flex align-items-center' 
                                disabled={loading} 
                                onClick={() => setShowEmailModal(true)}
                                style={{ borderRadius: '8px', padding: '8px 16px' }}>
                                <i className="bi bi-envelope me-2"></i>Email
                            </button>
                            <button 
                                className='btn btn-outline-primary d-flex align-items-center' 
                                disabled={loading} 
                                onClick={() => printContent()}
                                style={{ borderRadius: '8px', padding: '8px 16px' }}>
                                <i className="bi bi-printer me-2"></i>Print
                            </button>
                            <button 
                                className='btn btn-outline-primary d-flex align-items-center' 
                                disabled={loading} 
                                onClick={handleDownloadPDF}
                                style={{ borderRadius: '8px', padding: '8px 16px' }}>
                                <i className="bi bi-download me-2"></i>Download
                            </button>
                        </div>
                    </div>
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
                    <form onSubmit={formik1.handleSubmit}>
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
                                        name="parcel_weight"
                                        value={transaction?.order?.parcel_weight || transaction?.customer_receiving_address?.parcel_weight || ''}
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
                                        name="amount"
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
                                        name="sku"
                                        value={transaction?.order?.sku || ''}
                                        readOnly
                                    />
                                </div>
                            </div>

                            {transaction?.status !== "draft" && <div className="form-group col-md-8 row mb-3">
                                <label className="col-sm-3 col-form-label text-secondary">Payment Method</label>
                                <div className="col-sm-9">
                                    <select className="form-control" name="payment_method" onChange={formik1.handleChange} value={formik1.values.payment_method} readOnly={!editTransaction} disabled={!editTransaction}>
                                        <option value="cod">Cash On Delivery</option>
                                        <option value="cash">Cash</option>
                                        <option value="card">Card</option>
                                        <option value="wallet">Wallet</option>
                                    </select>
                                </div>
                            </div>}
                            {(transaction?.order?.payment_method_amount > 0) && <> <div className="form-group col-md-8 row mb-3">
                                <label className="col-sm-3 col-form-label text-secondary">Bank Name</label>
                                <div className="col-sm-9">
                                    <input
                                        type="text"
                                        className="form-control"
                                        name="bank_name"
                                        value={transaction?.customer_receiving_address?.bank_name}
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
                                            name="bank_account_name"
                                            value={transaction?.customer_receiving_address?.bank_account_name}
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
                                            name="bank_account_number"
                                            value={transaction?.customer_receiving_address?.bank_account_number}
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
                                            name="cod_price"
                                            value={transaction?.order?.cod_price || ''}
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
                                            name="minimum_payable_amount"
                                            value={transaction?.order?.minimum_payable_amount || ''}
                                            readOnly
                                        />
                                    </div>
                                </div>
                            </>}
                            {transaction?.order?.payment_method === "card" && <> <div className="form-group col-md-8 row mb-3">
                                <label className="col-sm-3 col-form-label text-secondary">Reference Number</label>
                                <div className="col-sm-9">
                                    <input
                                        type="text"
                                        className="form-control"
                                        name="transaction_reference_number"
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
                                            name="card_type"
                                            value={transaction?.order?.card_type || ''}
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
                                            name="processor_type"
                                            value={transaction?.order?.processor_type || ''}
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
                                        name="branch_business_name"
                                        value={transaction?.branch?.business_name || ''}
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
                                        name="updated_at"
                                        value={moment(transaction?.updated_at).format('DD/MM/YYYY')}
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
                                        name="updated_at"
                                        value={moment(transaction?.updated_at).format('HH:mm:ss')}
                                        readOnly
                                    />
                                </div>
                            </div>
                        </div>

                        {editTransaction && <div className='text-end'><button className='btn btn-primary' disabled={formik1.isSubmitting}>{formik1.isSubmitting ? "Loading..." : "Save"}</button></div>}
                    </form>


                    {showAddress ? <div>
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
                                <form onSubmit={formik.handleSubmit}>
                                    <div className="form-group row mb-3">
                                        <label className="col-sm-3 col-form-label text-secondary">Name</label>
                                        <div className="col-sm-9">
                                            <input
                                                type="text"
                                                name='name'
                                                id='name'
                                                className="form-control"
                                                value={formik.values.name}
                                                onChange={formik.handleChange}
                                                readOnly={!editAddress}
                                            />
                                            {formik.errors.name && formik.touched.name && (
                                                <p className=" text-danger">{formik.errors.name}</p>
                                            )}
                                        </div>
                                    </div>
                                    <div className="form-group row mb-3">
                                        <label className="col-sm-3 col-form-label text-secondary">Phone Number</label>
                                        <div className="col-sm-9">
                                            <input
                                                type="text"
                                                name="mobile_number"
                                                id="mobile_number"
                                                onChange={formik.handleChange}
                                                className="form-control"
                                                value={formik.values.mobile_number}
                                                readOnly={!editAddress}
                                            />
                                            {formik.errors.mobile_number && formik.touched.mobile_number && (
                                                <p className=" text-danger">{formik.errors.mobile_number}</p>
                                            )}
                                        </div>
                                    </div>
                                    <div className="form-group row mb-3">
                                        <label className="col-sm-3 col-form-label text-secondary">Email</label>
                                        <div className="col-sm-9">
                                            <input
                                                type="text"
                                                className="form-control"
                                                name="email"
                                                id="email"
                                                onChange={formik.handleChange}
                                                value={formik.values?.email}
                                                readOnly={!editAddress}
                                            />
                                            {formik.errors.email && formik.touched.email && (
                                                <p className=" text-danger">{formik.errors.country}</p>
                                            )}
                                        </div>
                                    </div>
                                    <div className="form-group row mb-3">
                                        <label className="col-sm-3 col-form-label text-secondary">Address 1</label>
                                        <div className="col-sm-9">
                                            <input
                                                type="text"
                                                className="form-control"
                                                name="street_name"
                                                id="street_name"
                                                onChange={formik.handleChange}
                                                value={formik.values?.street_name}
                                                readOnly={!editAddress}
                                            />
                                            {formik.errors.street_name && formik.touched.street_name && (
                                                <p className=" text-danger">{formik.errors.street_name}</p>
                                            )}
                                        </div>
                                    </div>
                                    <div className="form-group row mb-3">
                                        <label className="col-sm-3 col-form-label text-secondary">Address 2</label>
                                        <div className="col-sm-9">
                                            <input
                                                type="text"
                                                className="form-control"
                                                name="street_name_2"
                                                id="street_name_2"
                                                onChange={formik.handleChange}
                                                value={formik.values?.street_name_2}
                                                readOnly={!editAddress}
                                            />
                                            {formik.errors.street_name_2 && formik.touched.street_name_2 && (
                                                <p className=" text-danger">{formik.errors.street_name_2}</p>
                                            )}
                                        </div>
                                    </div>
                                    <div className="form-group row mb-3">
                                        <label className="col-sm-3 col-form-label text-secondary">Area</label>
                                        <div className="col-sm-9">
                                            <input
                                                type="text"
                                                className="form-control"
                                                name="area"
                                                id="area"
                                                onChange={formik.handleChange}
                                                value={formik.values?.area}
                                                readOnly={!editAddress}
                                            />
                                            {formik.errors.area && formik.touched.area && (
                                                <p className=" text-danger">{formik.errors.area}</p>
                                            )}
                                        </div>
                                    </div>
                                    <div className="form-group row mb-3">
                                        <label className="col-sm-3 col-form-label text-secondary">City</label>
                                        <div className="col-sm-9">
                                            <input
                                                type="text"
                                                className="form-control"
                                                name="city"
                                                id="city"
                                                onChange={formik.handleChange}
                                                value={formik.values?.city}
                                                readOnly={!editAddress}
                                            />
                                            {formik.errors.city && formik.touched.city && (
                                                <p className=" text-danger">{formik.errors.city}</p>
                                            )}
                                        </div>
                                    </div>
                                    <div className="form-group row mb-3">
                                        <label className="col-sm-3 col-form-label text-secondary">Postcode</label>
                                        <div className="col-sm-9">
                                            <input
                                                type="text"
                                                className="form-control"
                                                name="postcode"
                                                id="postcode"
                                                onChange={formik.handleChange}
                                                value={formik.values?.postcode}
                                                readOnly={!editAddress}
                                            />
                                            {formik.errors.postcode && formik.touched.postcode && (
                                                <p className=" text-danger">{formik.errors.postcode}</p>
                                            )}
                                        </div>
                                    </div>
                                    <div className="form-group row mb-3">
                                        <label className="col-sm-3 col-form-label text-secondary">State</label>
                                        <div className="col-sm-9">
                                            <Select
                                                type="text"
                                                styles={customStyles}
                                                readOnly={!editAddress}
                                                name="state"
                                                className={`form-control-  p-2-  ${formik.errors.state && formik.touched.state && "error"}`}
                                                id="state"
                                                placeholder="Select State"
                                                value={stateOptions2.filter(e => e.value == formik?.values?.state)}
                                                onChange={(e) => {
                                                    formik.setFieldValue('state', e.value)
                                                }}
                                                options={stateOptions2}
                                            />
                                            {formik.errors.state && formik.touched.state && (
                                                <p className=" text-danger">{formik.errors.state}</p>
                                            )}
                                        </div>
                                    </div>
                                    <div className="form-group row mb-3">
                                        <label className="col-sm-3 col-form-label text-secondary">Country</label>
                                        <div className="col-sm-9">
                                            <Select
                                                type="text"
                                                readOnly={!editAddress}
                                                styles={customStyles}
                                                name="country"
                                                className={`form-control-  p-2-  ${formik.errors.country && formik.touched.country && "error"}`}
                                                id="country"
                                                placeholder="Select Country"
                                                value={CountryOptions.filter(e => e.value == formik?.values?.country)}
                                                onChange={(e) => {
                                                    formik.setFieldValue('country', e.value)
                                                }}
                                                options={CountryOptions}
                                            />
                                            {formik.errors.country && formik.touched.country && (
                                                <p className=" text-danger">{formik.errors.country}</p>
                                            )}
                                        </div>
                                    </div>
                                    {editAddress && <div className='text-end'><button className='btn btn-primary' disabled={formik.isSubmitting}>{formik.isSubmitting ? "Loading..." : "Save"}</button></div>}
                                </form>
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
                                    </div>
                                </div>
                            </div>
                        )}
                    </div> : null}

                    {/* Upsell Items Section */}
                    {transaction?.order?.carts && transaction.order.carts.length > 0 && (
                        <div className='mt-4 mb-4'>
                            <div className="card">
                                <div className="card-header bg-primary text-white">
                                    <h5 className='mb-0'>
                                        <i className="bi bi-tags me-2"></i>
                                        Upsell Items
                                    </h5>
                                </div>
                                <div className="card-body">
                                    <div className="table-responsive">
                                        <table className="table table-striped">
                                            <thead>
                                                <tr>
                                                    <th>Product Name</th>
                                                    <th>Quantity</th>
                                                    <th>Amount</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {transaction.order.carts
                                                    .filter(cart => 
                                                        cart.product && 
                                                        cart.product.categories && 
                                                        cart.product.categories.some(category => category.is_upsell === 1)
                                                    )
                                                    .map((cart, index) => (
                                                        <tr key={index}>
                                                            <td>
                                                                <div className="d-flex align-items-center">
                                                                    <div>
                                                                        <strong>{cart.product_name || cart.product?.title}</strong>
                                                                        {cart.note && (
                                                                            <div className="text-muted small">
                                                                                <i className="bi bi-chat-text me-1"></i>
                                                                                {cart.note}
                                                                            </div>
                                                                        )}
                                                                    </div>
                                                                </div>
                                                            </td>
                                                            <td>
                                                                <span className="badge bg-primary">
                                                                    {cart.quantity}
                                                                </span>
                                                            </td>
                                                            <td>
                                                                <strong className="text-danger">
                                                                    RM {cart.amount}
                                                                </strong>
                                                            </td>
                                                        </tr>
                                                    ))
                                                }
                                            </tbody>
                                        </table>
                                    </div>
                                    
                            
                                    
                                    {/* Show message if no upsell items */}
                                    {transaction.order.carts
                                        .filter(cart => 
                                            cart.product && 
                                            cart.product.categories && 
                                            cart.product.categories.some(category => category.is_upsell === 1)
                                        ).length === 0 && (
                                        <div className="text-center py-4">
                                            <i className="bi bi-tags text-muted" style={{ fontSize: '3rem' }}></i>
                                            <p className="text-muted mt-2">No upsell items found in this transaction</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}
                </div>
                )}
            </div>
            {showEmailModal && <EmailTransactionModal transactionData={transaction} show={showEmailModal} onClose={handleCloseEmailModal} />}
        </div >
    );
};

export default TransactionDetails;