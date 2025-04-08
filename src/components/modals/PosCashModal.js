import { useFormik } from "formik";
import React, { useEffect, useState } from "react";
import { ViewPosCashAmountsAction } from "../actions";


const PostCashModal = () => {
    let authToken = localStorage.getItem('auth_token');
    const [cashDrawerData, setCashDrawerData] = useState({});

    useEffect(() => {
        if (authToken) {
            ViewPosCashAmountsAction((response, err) => {
                if (response) {
                    setCashDrawerData(response.data);
                } else {
                    console.log("****err", err);
                }
            })
        }

    }, [authToken]);

    const formik = useFormik({
        initialValues: {
            opening_amount: cashDrawerData ? cashDrawerData.opening_amount : 0,
        },
        validationSchema: schema2,
        enableReinitialize: true,
        onSubmit: (values) => {
            setLoading(true);
            let payload = {
                opening_amount: values.opening_amount,
                closing_amount: values.opening_amount
            }
            createPosBalanceAction(payload, (response, err) => {
                if (response) {
                    dispatch(setUser({ ...response?.data?.user, token: response?.data?.token, branch: response?.data?.branch, google2fa_auth: response?.data?.google2fa_auth }))
                    if (user?.role === ROLE.SUPERADMIN) {
                        Router.push('/dashboard');
                        return;
                    } else if (user?.steps > 5 && user?.role !== ROLE.SUPERADMIN) {
                        Router.push('/logistics/menu');
                        return;
                    } else {
                        Router.push(`/signup/verify?step=${Number(user?.steps) + Number(1)}`)
                    }

                    setLoading(false);
                } else {
                    setLoading(false);
                    console.log(err);
                }
            });

        }
    });
    return (
        <div className="w-100 h-100 d-flex justify-content-start align-items-center flex-column" >
            <div className="w-100 container-sm" style={{ maxWidth: "475px" }}>
                <p className="text-start fw-bold" >Clock in & Cash Opening</p>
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
                            onClick={handleSkipStep}
                            disabled={loading}
                        >
                            Skip
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}
export default PostCashModal;