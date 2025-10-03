import React, { useEffect, useState } from "react";
import { createPosBalanceAction, ViewAccessibleBranchAction } from "../actions";
import * as yup from "yup";
import { useFormik } from "formik";
import { Modal } from "react-bootstrap";

const schema = yup.object().shape({
    closing_amount: yup.number()
        .required('Closing balance is required')
        .min(0, 'Closing balance cannot be negative')
        .integer('Closing balance must be a whole number'),

});
const PosClosingCashModal = ({ show, onClose, data }) => {
    const [cashDrawerData, setCashDrawerData] = useState({});
    const [loading, setLoading] = useState(false);
    useEffect(() => {
        setCashDrawerData(data);
    }, [data]);


    const formik = useFormik({
        initialValues: {
            closing_amount: cashDrawerData ? cashDrawerData?.closing_amount : 0,
        },
        validationSchema: schema,
        enableReinitialize: true,
        onSubmit: (values) => {
            setLoading(true);
            let payload = {
                opening_amount: cashDrawerData.opening_amount ?? 0,
                closing_amount: values.closing_amount
            }
            createPosBalanceAction(payload, (response, err) => {
                if (response) {
                    localStorage.setItem('isPosAmountSet', false);
                    localStorage.setItem('pos_date', response?.data?.date + '-' + response?.data?.user_id);
                    localStorage.setItem('pos_balance', JSON.stringify(response?.data));
                    onClose();

                    setLoading(false);
                } else {
                    setLoading(false);
                    console.log(err);
                }
            });

        }
    });

    return (
        <Modal
            show={show}
            onHide={() => onclose()}
            backdrop="static"
            size="md"
            keyboard={false}
            centered
        > <div className="px-5 py-3 list-group">
                <form onSubmit={formik.handleSubmit} className="w-100">
                    <div className="mb-3">
                        <div className="form-group">
                            <label htmlFor="closing_amount" className="form-label">Clock out & Cash Closing</label>
                            <input
                                type="number"
                                onWheel={(e) => e.preventDefault()} // scroll disable
                                className={`form-control ${formik.errors.closing_amount && formik.touched.closing_amount ? 'is-invalid' : ''}`}
                                id="closing_amount"
                                min={0}
                                step={1}
                                name="closing_amount"
                                placeholder="Enter opening balance"
                                value={formik.values.closing_amount}
                                onChange={formik.handleChange}
                                onBlur={formik.handleBlur}
                            />
                            {formik.errors.opening_amount && formik.touched.closing_amount && (
                                <div className="invalid-feedback">
                                    {formik.errors.closing_amount}
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="d-flex gap-2 justify-content-end">

                        <button
                            type="button"
                            className="btn btn-primary w-50"
                            disabled={loading || !formik.isValid}
                            onClick={() => formik.handleSubmit()}
                        >
                            {loading ? "Confirming..." : "Confirm"}
                        </button>
                    </div>
                </form>
            </div>
        </Modal>
    );
};

export default PosClosingCashModal; 