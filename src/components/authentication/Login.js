
import { useFormik } from "formik";
import * as yup from "yup";
import { createGoogleLoginAction, createPosBalanceAction, login, ViewPosCashAmountsAction } from "../actions";
import { useDispatch, useSelector } from "react-redux";
import Router from "next/router";
import { useEffect, useState } from "react";
import { setUser } from "@/redux/auth/user.slice";
import { ROLE } from "../constants/AppConstant";
import React from "react";
import { toast } from "react-toastify";
import TwoFactorAuthModal from "../modals/TwoFactorAuthModal";
import { useGoogleLogin } from '@react-oauth/google';

const schema = yup.object().shape({
    email: yup.string().required("Email is required"),
    password: yup.string().min(8).required("Password is required"),
});
const schema2 = yup.object().shape({
    opening_amount: yup.number()
        .required('Opening balance is required')
        .min(0, 'Opening balance cannot be negative')
        .integer('Opening balance must be a whole number'),
});


function Login() {
    const dispatch = useDispatch();
    const [showPassword, setShowPassword] = useState(false);
    const user = useSelector(state => state.data.user);
    const [showCashDrawer, setShowCashDrawer] = useState(false);
    const [loading, setLoading] = useState(false);
    const [userData, setUserData] = useState({});
    let authToken = localStorage.getItem('auth_token');
    const [cashDrawerData, setCashDrawerData] = useState({});
    console.log("*****user", user);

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

    useEffect(() => {
        if (user && user?.role === ROLE.SUPERADMIN) {
            Router.push('/dashboard');
        } else if (user && user?.role !== ROLE.SUPERADMIN) {
            Router.push('/logistics/menu');
        }
    }, [user]);

    const handleRedirectToDashboard = (userDetail) => {
        if (userDetail?.role === ROLE.SUPERADMIN) {
            Router.push('/dashboard');
            return;
        } else if (userDetail?.steps > 5 && userDetail?.role !== ROLE.SUPERADMIN) {
            Router.push('/logistics/menu');
            return;
        } else {
            Router.push(`/signup/verify?step=${Number(user?.steps) + Number(1)}`)
        }

    }
    console.log("*****userdata", userData);
    const handleSkipStep = () => {
        dispatch(setUser(userData));
        handleRedirectToDashboard(userData);
    }

    const formik = useFormik({
        initialValues: {
            email: "",
            password: "",
        },
        validationSchema: schema,
        onSubmit: (values) => {
            let payload = {
                email: values.email,
                password: values.password,
            }
            login(payload, (response, err) => {
                if (response) {
                    const user = response.data.user;
                    if (response?.data?.google2fa_auth) {
                        localStorage.setItem('two_factor_auth_token', response.data.token);
                        // setShowTwoFactorAuth(true);
                        document.getElementById("twoFactorModalPopup").click();
                        formik.setSubmitting(false);
                    } else {
                        setShowCashDrawer(true);
                        setUserData({ ...response?.data?.user, token: response?.data?.token, branch: response?.data?.branch, google2fa_auth: response?.data?.google2fa_auth })
                        localStorage.setItem('auth_profile', JSON.stringify(user));
                        formik.setSubmitting(false);
                    }
                } else {
                    formik.setSubmitting(false);
                    toast.error(err?.response?.data?.message);
                    console.log(err);
                }
            });
        }
    });
    const formik2 = useFormik({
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
                    dispatch(setUser(userData));
                    handleRedirectToDashboard();

                    setLoading(false);
                } else {
                    setLoading(false);
                    console.log(err);
                }
            });

        }
    });
    const togglePasswordVisibility = () => {
        setShowPassword(!showPassword);
    };

    const googleLogin = useGoogleLogin({
        onSuccess: async (codeResponse) => {
            try {
                createGoogleLoginAction({ token: codeResponse.access_token }, (response, err) => {
                    if (response) {
                        const user = response.data.user;
                        if (response?.data?.google2fa_auth) {
                            localStorage.setItem('two_factor_auth_token', response.data.token);
                            // setShowTwoFactorAuth(true);
                            document.getElementById("twoFactorModalPopup").click();
                            formik.setSubmitting(false);
                        } else {
                            // dispatch(setUser({ ...response?.data?.user, token: response?.data?.token, branch: response?.data?.branch, google2fa_auth: response?.data?.google2fa_auth }));
                            setShowCashDrawer(true);
                            setUserData({ ...response?.data?.user, token: response?.data?.token, branch: response?.data?.branch, google2fa_auth: response?.data?.google2fa_auth });
                            formik.setSubmitting(false);
                        }
                    } else {
                        formik.setSubmitting(false);
                        console.log(err);
                    }
                });
                // const response = await AuthService.login({ token: codeResponse.access_token });
            } catch (error) {
                console.log("***Login Failed:", error);
            }
        },
        onError: (error) => {
            console.log("***Login Failed:", error);
        },
    });

    function testPrint() {
        let printWindow = window.open('', '', 'width=800,height=300');
        printWindow.document.write(`
        <html>
        <head>
            <title>Wastage Receipt</title>
            <style>
                @media print {
                    body { font-size: 10px; width: 58mm;height:10mm; text-align: center; margin: 0; padding: 5px; }
                    hr { border: none; border-top: 1px dashed black; }
                }
            </style>
        </head>
        <body>
            <p><strong>Cash Drawer</strong></p>
            <hr>
            <p>Date: ${new Date().toLocaleDateString()}</p>
            <hr>
            <p>** Opening Cash Drawer **</p>
        </body>
        </html>
    `);
        printWindow.document.close();
        setTimeout(() => {
            printWindow.print();
            printWindow.close();
        }, 500);
    }

    return (
        <>
            < div className=" d-flex  align-items-center justify-content-lg-between justify-content-center  rounded ">
                {showCashDrawer ? <div className="w-100 h-100 d-flex justify-content-start align-items-center flex-column" >
                    <div className="w-100 container-sm" style={{ maxWidth: "475px" }}>
                        <p className="text-start fw-bold" >Clock in & Cash Opening</p>
                        {/* <div className="mb-4">
                            <p className="mb-1">Cash Drawer</p>
                            <button className="btn btn-primary px-5" onClick={() => testPrint()}>Open</button>
                        </div> */}
                        <form onSubmit={formik2.handleSubmit} className="w-100">
                            <div className="mb-3">
                                <div className="form-group">
                                    <label htmlFor="opening_amount" className="form-label">Cash Opening</label>
                                    <input
                                        type="number"
                                        className={`form-control ${formik2.errors.opening_amount && formik2.touched.opening_amount ? 'is-invalid' : ''}`}
                                        id="opening_amount"
                                        min={0}
                                        step={1}
                                        name="opening_amount"
                                        placeholder="Enter opening balance"
                                        value={formik2.values.opening_amount}
                                        onChange={formik2.handleChange}
                                        onBlur={formik2.handleBlur}
                                    />
                                    {formik2.errors.opening_amount && formik2.touched.opening_amount && (
                                        <div className="invalid-feedback">
                                            {formik2.errors.opening_amount}
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="d-flex gap-2 justify-content-end">

                                <button
                                    type="button"
                                    className="btn btn-primary w-50"
                                    disabled={loading || !formik2.isValid}
                                    onClick={() => formik2.handleSubmit()}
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
                </div> :
                    <div className="w-100 h-100 d-flex justify-content-center align-items-center flex-column">
                        <div className="m-5 d-flex justify-content-center align-items-center  flex-column gap-2">
                            <h2>Sign in</h2>
                            <p className="text-center">Please insert username and password</p>
                        </div>
                        <form className="d-flex  flex-column gap-4 container-sm" style={{ maxWidth: "475px" }} onSubmit={formik.handleSubmit}>
                            <div className="d-flex  flex-column">
                                <input
                                    className={`border rounded   p-2  ${formik.errors.email && formik.touched.email && "error"}`}
                                    type="text"
                                    name="email"
                                    placeholder="Username"
                                    id="email"
                                    value={formik.values.email}
                                    onChange={formik.handleChange}
                                />

                                {formik.errors.email && formik.touched.email && (
                                    <p className=" text-danger">{formik.errors.email}</p>
                                )}
                            </div>

                            <div className="d-flex  flex-column password-section">
                                <input
                                    className={`border rounded  p-2 ${formik.errors.password && formik.touched.password && "error"}`}
                                    type={showPassword ? 'text' : 'password'}
                                    name="password"
                                    placeholder="Password"
                                    id="password"
                                    value={formik.values.password}
                                    onChange={formik.handleChange}
                                />
                                <span
                                    className={`bi ${showPassword ? 'bi-eye-slash' : 'bi-eye'}`}
                                    onClick={() => togglePasswordVisibility()}
                                ></span>
                            </div>{formik.errors.password && formik.touched.password && (
                                <p className=" text-danger">{formik.errors.password}</p>
                            )}
                            <button disabled={formik.isSubmitting} type="button" onClick={() => formik.handleSubmit()} className="p-2 btn btn-danger" >
                                <span>{formik.isSubmitting ? 'loading...' : 'Next'}</span>
                            </button>
                        </form>
                        <div className="d-flex  flex-column container-sm" style={{ maxWidth: "475px" }}>
                            <div className="my-2 text-center">Or</div>
                            <button
                                type="button"
                                className="w-100 py-2 px-4 flex text-sm bg-white font-medium items-center justify-center border border-gray-200 rounded"
                                onClick={() => googleLogin()}
                            >
                                <img
                                    src="https://www.google.com/favicon.ico"
                                    alt="Google"
                                    className="me-2"
                                    style={{ width: "25px", height: "25px" }}
                                />
                                Continue with Google
                            </button>
                        </div>
                        <div className="d-flex flex-column justify-content-center align-items-center">
                            <span className="m-2"> <a href="/forgot-password">Forgot your password?</a></span>
                            {/* <span className="text-center"> <a href="/signup" >Don't have an account?<br />Create account</a></span> */}

                        </div>
                    </div>}

                <div style={{ width: "60%" }} className="h-100 d-lg-flex d-none">
                    <img style={{ height: "100vh", width: "97%" }} src="/assets/images/iStock-942520110.png" alt="login" />
                </div>

            </div >
            <TwoFactorAuthModal />
        </>
    );
}

export default Login;