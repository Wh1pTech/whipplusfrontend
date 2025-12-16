import React, { useState, useEffect } from 'react';
import { useFormik } from 'formik';
import * as yup from 'yup';
import { createPosBalanceAction, ViewPosCashAmountsAction } from '../actions';

const schema = yup.object().shape({
    opening_amount: yup.number()
        .required('Opening balance is required')
        .min(0, 'Opening balance cannot be negative')
        .integer('Opening balance must be a whole number'),
    closing_amount: yup.number()
        .required('Closing balance is required')
        .min(0, 'Closing balance cannot be negative')
        .integer('Closing balance must be a whole number')
        .test('is-greater-than-opening', 'Closing balance should be greater than or equal to opening balance', function (value) {
            return value >= this.parent.opening_amount;
        }),
});

const CashBalanceModal = ({ show, onClose, handleSkipStep, onConfirm }) => {
    const [loading, setLoading] = useState(false);
    const [cashDrawerData, setCashDrawerData] = useState({});

    useEffect(() => {
        ViewPosCashAmountsAction((response, err) => {
            if (response) {
                setCashDrawerData(response.data);
            } else {
                console.log("****err", err);
            }
        })
    }, []);

    const formik = useFormik({
        initialValues: {
            opening_amount: cashDrawerData ? cashDrawerData.opening_amount : 0,
            closing_amount: cashDrawerData ? cashDrawerData.closing_amount : 0,
        },
        validationSchema: schema,
        enableReinitialize: true,
        validateOnMount: true,
        validateOnChange: true,
        onSubmit: (values) => {
            setLoading(true);
            createPosBalanceAction(values, (response, err) => {
                if (response) {
                    onConfirm();
                    setLoading(false);
                } else {
                    setLoading(false);
                    console.log(err);
                }
            });
        }
    });

    const handleSkip = () => {
        formik.resetForm();
        onClose();
    };

    return (
        <>
            {show && (
                <div
                    className="modal-backdrop fade show"
                    style={{
                        position: 'fixed',
                        top: 0,
                        left: 0,
                        width: '100vw',
                        height: '100vh',
                        zIndex: 1040
                    }}
                ></div>
            )}
            <div className={`modal fade ${show ? 'show' : ''}`}
                style={{
                    display: show ? 'block' : 'none',
                    zIndex: 9999999
                }}
                id="cashBalanceModal"
                tabIndex="-1"
                aria-labelledby="cashBalanceModalLabel"
                onClick={(e) => {
                    if (e.target === e.currentTarget) {
                        onClose();
                    }
                }}>
                <div className="modal-dialog modal-dialog-centered" onClick={(e) => e.stopPropagation()}>
                    <div className="modal-content">
                        <div className="modal-body p-4">
                            <div className="d-flex flex-column align-items-center gap-3">
                                <h5 className="text-center mb-0">Cash Balance</h5>
                                <form onSubmit={formik.handleSubmit} className="w-100">
                                    <div className="mb-3">
                                        <div className="form-group">
                                            <label htmlFor="opening_amount" className="form-label">Opening Balance</label>
                                            <input
                                                type="number"
                                                onWheel={(e) => e.preventDefault()} // scroll disable
                                                className={`form-control ${formik.errors.opening_amount && formik.touched.opening_amount ? 'is-invalid' : ''}`}
                                                id="opening_amount"
                                                min={0}
                                                step={1}
                                                name="opening_amount"
                                                placeholder="Enter opening balance"
                                                value={formik.values.opening_amount}
                                                onChange={formik.handleChange}
                                                onBlur={formik.handleBlur}
                                            />
                                            {formik.errors.opening_amount && formik.touched.opening_amount && (
                                                <div className="invalid-feedback">
                                                    {formik.errors.opening_amount}
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    <div className="mb-3">
                                        <div className="form-group">
                                            <label htmlFor="closing_amount" className="form-label">Closing Balance</label>
                                            <input
                                                type="number"
                                                onWheel={(e) => e.preventDefault()} // scroll disable
                                                className={`form-control ${formik.errors.closing_amount && formik.touched.closing_amount ? 'is-invalid' : ''}`}
                                                id="closing_amount"
                                                min={0}
                                                step={1}
                                                name="closing_amount"
                                                placeholder="Enter closing balance"
                                                value={formik.values.closing_amount}
                                                onChange={formik.handleChange}
                                                onBlur={formik.handleBlur}
                                            />
                                            {formik.errors.closing_amount && formik.touched.closing_amount && (
                                                <div className="invalid-feedback">
                                                    {formik.errors.closing_amount}
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    <div className="d-flex gap-2 justify-content-end">
                                        <button
                                            type="button"
                                            className="btn btn-light"
                                            onClick={handleSkipStep}
                                            disabled={loading}
                                        >
                                            Skip
                                        </button>
                                        <button
                                            type="submit"
                                            className="btn btn-primary"
                                            disabled={loading || !formik.isValid}
                                        >
                                            {loading ? "Confirming..." : "Confirm"}
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default CashBalanceModal; 