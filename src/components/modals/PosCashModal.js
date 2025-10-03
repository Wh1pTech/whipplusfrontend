import { useFormik } from "formik";
import React, { useEffect, useState } from "react";
import { createPosBalanceAction, ViewPosCashAmountsAction } from "../actions";
import { Modal } from "react-bootstrap";
import * as yup from "yup";

const schema = yup.object().shape({
    opening_amount: yup.number()
        .required('Opening balance is required')
        .min(0, 'Opening balance cannot be negative')
        .integer('Opening balance must be a whole number'),

});

const PosCashModal = ({ show, onclose, data }) => {
    const [cashDrawerData, setCashDrawerData] = useState({});
    const [loading, setLoading] = useState(false);
    useEffect(() => {
        setCashDrawerData(data);
    }, [data]);

    const formik = useFormik({
        initialValues: {
            opening_amount: cashDrawerData ? cashDrawerData.opening_amount : 0,
        },
        validationSchema: schema,
        enableReinitialize: true,
        onSubmit: (values) => {
            setLoading(true);
            let payload = {
                opening_amount: values.opening_amount,
                closing_amount: values.opening_amount
            }
            createPosBalanceAction(payload, (response, err) => {
                if (response) {
                    localStorage.setItem('isPosAmountSet', false);
                    localStorage.setItem('pos_date', response?.data?.date + '-' + response?.data?.user_id);
                    localStorage.setItem('pos_balance', JSON.stringify(response?.data));
                    onclose();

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
        >
            <div className="container-fluid p-5 h-100 d-flex justify-content-start align-items-center flex-column" >
                <div className="w-100">
                    <p className="text-center fw-bold" >Clock in & Cash Opening</p>
                    {/* <div className="mb-4">
                            <p className="mb-1">Cash Drawer</p>
                            <button className="btn btn-primary px-5" onClick={() => testPrint()}>Open</button>
                        </div> */}
                    <form onSubmit={formik.handleSubmit} className="w-100">
                        <div className="mb-3">
                            <div className="form-group">
                                <label htmlFor="opening_amount" className="form-label">Cash Opening</label>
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

                        <div className="d-flex gap-2 justify-content-end">

                            <button
                                type="button"
                                className="btn btn-primary w-50"
                                disabled={loading || !formik.isValid}
                                onClick={() => formik.handleSubmit()}
                            >
                                {loading ? "Confirming..." : "Confirm"}
                            </button>
                            <button
                                type="button"
                                className="btn btn-light bg-secondary-subtle text-white w-50"
                                onClick={() => onclose()}
                                disabled={loading}
                            >
                                Skip
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </Modal>
    )
}
export default PosCashModal;