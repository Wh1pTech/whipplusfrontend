import { useEffect,useState } from 'react';
import { useRouter } from 'next/router';
import moment from 'moment';
import { ViewTransactionAction,customerAddressSummaryAction } from '@/components/actions';

const TransactionDetails=() => {
    const router=useRouter();
    const { id }=router.query;
    const [transaction,setTransaction]=useState(null);
    const [addressDetails,setAddressDetails]=useState(null);
    const [loading,setLoading]=useState(true);

    useEffect(() => {
        if (id) {
            loadTransactionDetails();
            customerAddressSummaryAction((addressResponse,addressError) => {
                if (addressResponse) {
                    setAddressDetails(addressResponse.data);
                } else {
                    console.error('Error loading address details:',addressError);
                }
                setLoading(false);
            });
        }
    },[id]);




    const loadTransactionDetails=() => {
        ViewTransactionAction(id,(response,error) => {
            if (response) {
                console.log("response",response);
                setTransaction(response);
                setLoading(false);
            } else {
                console.error('Error loading transaction:',error);
                setLoading(false);
            }
        });
    };

    if (loading) {
        return (
            <div className="container mt-5">
                <div className="text-center">
                    <div className="spinner-border text-primary" role="status">
                        <span className="visually-hidden">Loading...</span>
                    </div>
                </div>
            </div>
        );
    }

    // Parse ninja order data
    const ninjaOrderData=transaction?.order?.ninja_order? JSON.parse(transaction.order.ninja_order):null;

    return (
        <div className="container mt-4">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h2 className="fs-22 fw-bold">Transaction Details</h2>
                <button
                    className="btn btn-danger"
                    onClick={() => router.back()}
                >
                    <i className="bi bi-arrow-left mx-1"></i>Back
                </button>
            </div>

            <div className="row">
                {/* Transaction Information */}
                <div className="col-12 mb-4">
                    <div className="card">
                        <div className="card-header bg-light">
                            <h3 className="fs-18 mb-0">Transaction Information</h3>
                        </div>
                        <div className="card-body">
                            <div className="row">
                                <div className="col-md-6">
                                    <p><strong>Transaction Reference:</strong> {transaction?.transaction_reference_number}</p>
                                    <p><strong>Order Number:</strong> {transaction?.order?.order_number}</p>
                                    <p><strong>Tracking Number:</strong> {transaction?.order?.ninja_order_id}</p>
                                    <p><strong>Amount:</strong> RM {transaction?.amount}</p>
                                    <p><strong>Payment Method:</strong> {transaction?.order?.payment_method?.toUpperCase()}</p>
                                    <p><strong>Payment Status:</strong> {transaction?.order?.payment_status?.toUpperCase()}</p>
                                </div>
                                <div className="col-md-6">
                                    <p><strong>Status:</strong> {transaction?.status?.toUpperCase()}</p>
                                    <p><strong>Date:</strong> {moment(transaction?.created_at).format('DD/MM/YYYY HH:mm:ss')}</p>
                                    <p><strong>Customer:</strong> {transaction?.customer?.name}</p>
                                    <p><strong>Logistics Partner:</strong> {transaction?.user?.name}</p>
                                    <p><strong>Sub Total:</strong> RM {transaction?.order?.sub_total}</p>
                                    <p><strong>Total with Tax:</strong> RM {transaction?.order?.total_amount_with_tax}</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Order Details */}
                <div className="col-12 mb-4">
                    <div className="card">
                        <div className="card-header bg-light">
                            <h3 className="fs-18 mb-0">Order Details</h3>
                        </div>
                        <div className="card-body">
                            <div className="row">
                                <div className="col-md-6">
                                    <p><strong>Order Type:</strong> {transaction?.order?.type}</p>
                                    <p><strong>Quantity:</strong> {transaction?.order?.quantity}</p>
                                    <p><strong>Tax Amount:</strong> RM {transaction?.order?.tax_amount}</p>
                                    <p><strong>Shipping Price:</strong> RM {transaction?.order?.shipping_price}</p>
                                </div>
                                <div className="col-md-6">
                                    <p><strong>Insurance Amount:</strong> RM {transaction?.order?.insurance_amount}</p>
                                    <p><strong>Discount Amount:</strong> RM {transaction?.order?.discount_amount}</p>
                                    <p><strong>Payment Method Amount:</strong> RM {transaction?.order?.payment_method_amount}</p>
                                    <p><strong>Order Status:</strong> {transaction?.order?.status?.toUpperCase()}</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Sender Details */}
                <div className="col-md-6 mb-4">
                    <div className="card">
                        <div className="card-header bg-light">
                            <h3 className="fs-18 mb-0">Sender Details</h3>
                        </div>
                        <div className="card-body">
                            <p><strong>Name:</strong> {addressDetails?.shipping_address?.name||ninjaOrderData?.from?.name}</p>
                            <p><strong>Email:</strong> {addressDetails?.shipping_address?.email||ninjaOrderData?.from?.email}</p>
                            <p><strong>Phone:</strong> {addressDetails?.shipping_address?.mobile_number||ninjaOrderData?.from?.phone_number}</p>
                            <p><strong>Address 1:</strong> {addressDetails?.shipping_address?.street_name||ninjaOrderData?.from?.address?.address1}</p>
                            <p><strong>Address 2:</strong> {addressDetails?.shipping_address?.street_name_2||ninjaOrderData?.from?.address?.address2}</p>
                            <p><strong>City:</strong> {addressDetails?.shipping_address?.city}</p>
                            <p><strong>State:</strong> {addressDetails?.shipping_address?.state}</p>
                            <p><strong>Postcode:</strong> {addressDetails?.shipping_address?.postcode}</p>
                            <p><strong>Country:</strong> {addressDetails?.shipping_address?.country}</p>
                        </div>
                    </div>
                </div>

                {/* Receiver Details */}
                <div className="col-md-6 mb-4">
                    <div className="card">
                        <div className="card-header bg-light">
                            <h3 className="fs-18 mb-0">Receiver Details</h3>
                        </div>
                        <div className="card-body">
                            <p><strong>Name:</strong> {addressDetails?.receiving_address?.name||ninjaOrderData?.to?.name}</p>
                            <p><strong>Email:</strong> {addressDetails?.receiving_address?.email||ninjaOrderData?.to?.email}</p>
                            <p><strong>Phone:</strong> {addressDetails?.receiving_address?.mobile_number||ninjaOrderData?.to?.phone_number}</p>
                            <p><strong>Address 1:</strong> {addressDetails?.receiving_address?.street_name||ninjaOrderData?.to?.address?.address1}</p>
                            <p><strong>Address 2:</strong> {addressDetails?.receiving_address?.street_name_2||ninjaOrderData?.to?.address?.address2}</p>
                            <p><strong>City:</strong> {addressDetails?.receiving_address?.city}</p>
                            <p><strong>State:</strong> {addressDetails?.receiving_address?.state}</p>
                            <p><strong>Postcode:</strong> {addressDetails?.receiving_address?.postcode}</p>
                            <p><strong>Country:</strong> {addressDetails?.receiving_address?.country}</p>
                        </div>
                    </div>
                </div>

                {/* Parcel Details */}
                <div className="col-12 mb-4">
                    <div className="card">
                        <div className="card-header bg-light">
                            <h3 className="fs-18 mb-0">Parcel Details</h3>
                        </div>
                        <div className="card-body">
                            <div className="row">
                                <div className="col-md-6">
                                    <p><strong>Parcel Type:</strong> {addressDetails?.shipping_address?.parcel_type}</p>
                                    <p><strong>Parcel Size:</strong> {addressDetails?.shipping_address?.parcel_size}</p>
                                    <p><strong>Weight:</strong> {addressDetails?.shipping_address?.parcel_weight} kg</p>
                                    <p><strong>Service Type:</strong> {ninjaOrderData?.service_type}</p>
                                    <p><strong>Service Level:</strong> {ninjaOrderData?.service_level}</p>
                                </div>
                                <div className="col-md-6">
                                    <p><strong>Description:</strong> {addressDetails?.shipping_address?.parcel_description}</p>
                                    <p><strong>Weekend Delivery:</strong> {addressDetails?.shipping_address?.weekend_delivery? 'Yes':'No'}</p>
                                    <p><strong>Dangerous Goods:</strong> {addressDetails?.shipping_address?.is_dangerous? 'Yes':'No'}</p>
                                    <p><strong>Instructions:</strong> {addressDetails?.shipping_address?.instructions}</p>
                                    <p><strong>Delivery Date:</strong> {addressDetails?.shipping_address?.delivery_date}</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TransactionDetails; 