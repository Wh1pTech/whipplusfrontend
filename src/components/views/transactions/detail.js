import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { ViewTransactionAction } from '@/components/actions';
import { ViewUserBillingAction } from '@/components/actions/AdminActions';
import moment from 'moment';
import { paymentTypeOptions } from '@/components/constants/AppConstant';

const TransactionDetails = () => {
    const router = useRouter();
    const { id } = router.query;
    const [transaction, setTransaction] = useState(null);
    const [loading, setLoading] = useState(true);
    const token = localStorage.getItem('auth_token');

    const loadTransactionDetails = (transactionId) => {
        ViewTransactionAction(transactionId, (response, error) => {
            if (response) {
                setTransaction(response);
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

    return (
        <div className=" mt-4">
            <div className="d-flex align-items-center mb-4">
                <button
                    className="btn btn-danger me-2"
                    onClick={() => router.back()}>
                    <i className="bi bi-arrow-left mx-1"></i>Back
                </button>
                <h2 className="fs-22 fw-bold mb-0">Transaction Details</h2>
            </div>
            <div className='container'>
                {loading ? (
                    <div className="text-center">
                        <div className="spinner-border text-primary" role="status">
                            <span className="visually-hidden">Loading...</span>
                        </div>
                    </div>
                ) : (
                    <div className="d-flex flex-column">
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

                        <div className="form-group col-md-8 row mb-3">
                            <label className="col-sm-3 col-form-label text-secondary">Payment Method</label>
                            <div className="col-sm-9">
                                <input
                                    type="text"
                                    className="form-control"
                                    value={paymentTypeOptions.find((item) => item.value === transaction?.order?.payment_method)?.label || ''}
                                    readOnly
                                />
                            </div>
                        </div>

                        <div className="form-group col-md-8 row mb-3">
                            <label className="col-sm-3 col-form-label text-secondary">Customer Name</label>
                            <div className="col-sm-9">
                                <input
                                    type="text"
                                    className="form-control"
                                    value={transaction?.customer?.name || ''}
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
                )}</div>
        </div>
    );
};

export default TransactionDetails;