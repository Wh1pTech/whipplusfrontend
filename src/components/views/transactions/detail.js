import React, { useEffect, useRef, useState, useCallback } from 'react';
import { useRouter } from 'next/router';
import { useFormik } from 'formik';
import * as yup from "yup";
import { useReactToPrint } from 'react-to-print';
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import { GetState } from 'react-country-state-city';

// --- Actions & Store ---
import { updateCustomerTransactionAddressAction, updateTransactionAction, ViewTransactionAction } from '@/components/actions';
import { airwayInvoicePrintInvoice, printOrderInvoice, thermalPrintInvoice } from '@/components/functions/common-functions';
import { CountryOptions } from '@/components/constants/AppConstant';
import can from '@/components/store/can';

// --- Components ---
import TransactionHeader from '@/components/common/TransactionHeader';
import AddressDetails from '@/components/common/AddressDetails';
import TransactionForm from '@/components/common/TransactionForm';
import UpsellItems from '@/components/common/UpsellItems';
import EmailTransactionModal from '@/components/modals/EmailTransactionModal';

// --- Constants & Styles ---
const customStyles = {
    control: (styles) => ({ ...styles, minHeight: '42px', borderColor: '#e5e5e5' }),
};

const addressSchema = yup.object().shape({
    mobile_number: yup.string().required('Mobile Number is required'),
    name: yup.string().required('Name is required'),
    street_name: yup.string().required("Address 1 is required"),
    postcode: yup.string().required("Post Code is required"),
    city: yup.string().required('City is required'),
    state: yup.string().required('State is required'),
    country: yup.string().required('Country is required'),
});

export default function TransactionDetails() {
    const router = useRouter();
    const { id } = router.query;
    const contentRef = useRef(null);

    // --- State Management ---
    const [loading, setLoading] = useState(true);
    const [transaction, setTransaction] = useState(null);
    
    // UI Toggles
    const [showAddress, setShowAddress] = useState(false);
    const [editAddress, setEditAddress] = useState(false);
    const [editTransaction, setEditTransaction] = useState(false);
    const [showEmailModal, setShowEmailModal] = useState(false);

    // Dropdown Data
    const [shippingStates, setShippingStates] = useState([]); // Read-only view
    const [receiverStates, setReceiverStates] = useState([]); // Editable form

    // --- 1. Data Fetching ---
    
    const loadTransactionDetails = useCallback((transactionId) => {
        ViewTransactionAction(transactionId, (response) => {
            if (response?.data) {
                setTransaction(response.data);
                
                // Pre-fetch states for Read-Only Shipping Address
                const shippingCountry = response.data.customer_shipping_address?.country;
                if (shippingCountry) fetchStates(shippingCountry, setShippingStates);

                // Pre-fetch states for Editable Receiver Address
                const receiverCountry = response.data.customer_receiving_address?.country;
                if (receiverCountry) fetchStates(receiverCountry, setReceiverStates);
            }
            setLoading(false);
        });
    }, []);

    useEffect(() => {
        const token = localStorage.getItem('auth_token');
        if (id && token) {
            loadTransactionDetails(id);
        }
    }, [id, loadTransactionDetails]);

    // Helper to fetch states based on Country ID
    const fetchStates = async (countryCode, setOptions) => {
        const countryOption = CountryOptions.find(c => c.value === countryCode);
        if (countryOption) {
            const result = await GetState(parseInt(countryOption.id));
            setOptions(result.map(item => ({ value: item.name, label: item.name })));
        }
    };

    

    // --- 2. Form Handling (Address) ---

    const getInitialAddressValues = () => {
        const addr = transaction?.customer_receiving_address || {};
        
        // Parse items JSON string to array
        let itemsArray = [];
        if (addr.items) {
            try {
                itemsArray = typeof addr.items === 'string' ? JSON.parse(addr.items) : addr.items;
                if (!Array.isArray(itemsArray)) {
                    itemsArray = [];
                }
            } catch (e) {
                console.error('Error parsing items:', e);
                itemsArray = [];
            }
        }
        
        return {
            mobile_number: addr.mobile_number || '',
            name: addr.name || '',
            email: addr.email || '',
            area: addr.area || '',
            street_name: addr.street_name || '',
            street_name_2: addr.street_name_2 || '',
            postcode: addr.postcode || '',
            city: addr.city || '',
            state: addr.state || '',
            country: addr.country || 'MY',
            // Declaration form fields
            declaration_form: addr.declaration_form === 1 || addr.declaration_form === "1" || addr.declaration_form === true ? 1 : 0,
            declaration_name: addr.declaration_name || '',
            product_item: addr.product_item || '',
            item_description: addr.item_description || '',
            item_image: '',
            item_image_url: addr.item_image_url || '',
            authorize_letter: '',
            authorize_letter_url: addr.authorzie_letter_url || '',
            items: itemsArray,
        };
    };

    const addressFormik = useFormik({
        initialValues: getInitialAddressValues(),
        enableReinitialize: true,
        validationSchema: addressSchema,
        onSubmit: (values, actions) => {
            const addressId = transaction?.customer_receiving_address?.id;
            if (!addressId) return;

            // Convert items array back to JSON string
            const submitValues = {
                ...values,
                items: Array.isArray(values.items) ? JSON.stringify(values.items) : values.items || '[]'
            };

            updateCustomerTransactionAddressAction(addressId, submitValues, (response) => {
                if (response) {
                    setEditAddress(false);
                    // Optional: Reload data to reflect changes
                    loadTransactionDetails(id); 
                }
                actions.setSubmitting(false);
            });
        }
    });

    // Watch for Country Change in Form to update State Options
    useEffect(() => {
        if (addressFormik.values.country) {
            fetchStates(addressFormik.values.country, setReceiverStates);
        }
    }, [addressFormik.values.country]);


    // --- 3. Form Handling (Transaction Details) ---

    const transactionFormik = useFormik({
        initialValues: {
            payment_method: transaction?.payment_method || "",
        },
        enableReinitialize: true,
        onSubmit: (values, actions) => {
            if (!transaction?.id) return;

            updateTransactionAction(transaction?.id, values, (response) => {
                if (response) {
                    setEditTransaction(false);
                }
                actions.setSubmitting(false);
            });
        }
    });

    // --- 4. Print & Download Utilities ---

    const printContent = useReactToPrint({
        contentRef: contentRef,
        documentTitle: `Transaction_${transaction?.order?.order_number || id}`,
    });

    const handleDownloadPDF = async () => {
        if (!contentRef.current) return;
        
        try {
            const canvas = await html2canvas(contentRef.current, { scale: 2 });
            const imgData = canvas.toDataURL("image/png");
            
            // Standard A4 dimensions in mm
            const pdf = new jsPDF("p", "mm", "a4"); 
            const pdfWidth = pdf.internal.pageSize.getWidth();
            const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

            pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
            pdf.save(`Transaction_${transaction?.order?.order_number || id}.pdf`);
        } catch (error) {
            console.error("PDF Generation Error", error);
        }
    };

    // --- 5. Render ---

    if (loading) {
        return (
            <div className="d-flex justify-content-center align-items-center min-vh-100 bg-theme">
                <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Loading...</span>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-theme min-vh-100">
            
            <TransactionHeader
                router={router}
                loading={loading}
                orderId={transaction?.order_id}
                can={can}
                printOrderInvoice={printOrderInvoice}
                thermalPrintInvoice={thermalPrintInvoice}
                airwayInvoicePrintInvoice={airwayInvoicePrintInvoice}
                editTransaction={editTransaction}
                setEditTransaction={setEditTransaction}
                formik1={transactionFormik}
                showAddress={showAddress}
                setShowAddress={setShowAddress}
                editAddress={editAddress}
                setEditAddress={setEditAddress}
                setShowEmailModal={setShowEmailModal}
                printContent={printContent}
                handleDownloadPDF={handleDownloadPDF}
            />

            <div className='container py-4' ref={contentRef}>
                <div className="d-flex flex-column gap-4">
                    
                    {/* Main Transaction Form */}
                    <div className="bg-white p-4 rounded shadow-sm">
                        <TransactionForm
                            formik1={transactionFormik}
                            transaction={transaction}
                            editTransaction={editTransaction}
                        />
                    </div>

                    {/* Address Details (Conditional) */}
                    {showAddress && (
                        <div className="bg-white p-4 rounded shadow-sm">
                            <AddressDetails
                                showAddress={showAddress}
                                transaction={transaction}
                                formik={addressFormik}
                                editAddress={editAddress}
                                stateOptions={shippingStates} // Read only options
                                CountryOptions={CountryOptions}
                                stateOptions2={receiverStates} // Editable options
                                customStyles={customStyles}
                            />
                        </div>
                    )}

                    {/* Upsell Items */}
                    <UpsellItems transaction={transaction} />
                </div>
            </div>

            {/* Modals */}
            {showEmailModal && (
                <EmailTransactionModal 
                    transactionData={transaction} 
                    show={showEmailModal} 
                    onClose={() => setShowEmailModal(false)} 
                />
            )}
        </div>
    );
};