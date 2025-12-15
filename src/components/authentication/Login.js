
import { useFormik } from "formik";
import * as yup from "yup";
import { createGoogleLoginAction, login, SSOLoginAction } from "../actions";
import { useDispatch, useSelector } from "react-redux";
import Router from "next/router";
import { useEffect, useState } from "react";
import { setUser } from "@/redux/auth/user.slice";
import { ROLE, userRole } from "../constants/AppConstant";
import React from "react";
import { toast } from "react-toastify";
import TwoFactorAuthModal from "../modals/TwoFactorAuthModal";
import AttendanceQRModal from "../modals/AttendanceQRModal";
import can from "@/components/store/can";
import { getAttendanceStatus } from "../actions/AttendanceActions";
import { useGoogleLogin } from '@react-oauth/google';
import { getDeviceFingerprint, setDeviceId } from '@/utils/deviceId';

const schema = yup.object().shape({
    email: yup.string().required("Email is required"),
    password: yup.string().min(8).required("Password is required"),
});


function Login() {
    const dispatch = useDispatch();
    const [showPassword, setShowPassword] = useState(false);
    const user = useSelector(state => state.data.user);
    const token = localStorage.getItem('auth_token');
    const [isSSOLoading, setIsSSOLoading] = useState(false);
    const [showQRModal, setShowQRModal] = useState(false);

    // Check if user should see QR code popup after login
    useEffect(() => {
        if (!user || !token || showQRModal) return;
        
        // Wait a bit for permissions to be set in localStorage after login
        const checkQRCodeEligibility = setTimeout(() => {
            try {
                const hasAccessAttendance = can('access', 'access attendance');
                const hasViewBranchAttendance = can('access', 'view branch attendance');
                const hasSwitchAttendance = can('access', 'switch attendance on off');
                const branchAttendanceEnabled = user?.branch?.attendance_enabled ?? true;
                const isAdminUser = hasSwitchAttendance && hasViewBranchAttendance;
                
                if (hasAccessAttendance && user?.branch_id && branchAttendanceEnabled && !isAdminUser) {
                    // Check if user is already signed in - if yes, don't show the modal
                    getAttendanceStatus((response, err) => {
                        if (response && response.success) {
                            const attendanceData = response.data;
                            const isSignedIn = attendanceData?.is_signed_in || false;
                            
                            // Only show QR modal if user is NOT already signed in
                            if (!isSignedIn) {
                                setShowQRModal(true);
                            }
                        } else {
                            // If status check fails, still show the modal (let the modal handle it)
                            setShowQRModal(true);
                        }
                    });
                }
            } catch (error) {
                console.error('Error checking QR code eligibility:', error);
            }
        }, 200);
        
        return () => clearTimeout(checkQRCodeEligibility);
    }, [user, token, showQRModal]);

    useEffect(() => {
        if (token && user && user?.role === ROLE.SUPERADMIN) {
            Router.push('/dashboard');
        } else if (token && user && user?.role !== ROLE.SUPERADMIN) {
            const userAssignedRole = userRole.find(item => item.value === user?.user_role)?.label;
            console.log(" ***** user ", user, userAssignedRole);
            if (userAssignedRole === 'FINANCE' ) {
                Router.push('/logistics/transaction');
            } else if (userAssignedRole === 'SUPERVISOR' ) {
                Router.push('/logistics/transaction');
            } else if (userAssignedRole === 'BRANCH' ) {
                Router.push('/logistics/branch');
            } else {
                Router.push('/logistics/menu');
            }
        }
    }, [user,token]);



    const formik = useFormik({
        initialValues: {
            email: "",
            password: "",
        },
        validationSchema: schema,
        onSubmit: (values) => {
            // Send device fingerprint (unique per physical device) to backend
            const deviceFingerprint = getDeviceFingerprint();
            let payload = {
                email: values.email,
                password: values.password,
                device_fingerprint: deviceFingerprint,
            }
            login(payload, (response, err) => {
                if (response) {
                    const user = response.data.user;
                    const permissions = response.data.permissions;

                    // Store admin-set device_id if backend returned it (device was registered)
                    if (response.data.device_id) {
                        setDeviceId(response.data.device_id);
                    } else {
                        // Device limit reached or no admin device_id - clear any existing device_id
                        setDeviceId(null);
                    }
                    
                    // Clear QR modal shown flag on new login
                    sessionStorage.removeItem('qr_modal_shown');

                    // localStorage.setItem('isPosAmountSet', true);
                    if (response?.data?.google2fa_auth) {
                        localStorage.setItem('two_factor_auth_token', response.data.token);
                        // setShowTwoFactorAuth(true);
                        document.getElementById("twoFactorModalPopup").click();
                        formik.setSubmitting(false);
                    } else {
                        dispatch(setUser({ ...response?.data?.user, permissions: response?.data?.permissions, token: response?.data?.token, branch: response?.data?.branch, google2fa_auth: response?.data?.google2fa_auth }));
                        localStorage.setItem('auth_profile', JSON.stringify(user));
                        localStorage.setItem('permissions', JSON.stringify(permissions));
                        
                        if (user.role === ROLE.SUPERADMIN) {
                            Router.push('/dashboard');
                        } else if (user.steps >= 6 && user.role !== ROLE.SUPERADMIN) {
                            Router.push('/logistics/menu');
                        } else {
                            Router.push(`/signup/verify?step=${Number(user.steps) + Number(1)}`)
                        }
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
    const togglePasswordVisibility = () => {
        setShowPassword(!showPassword);
    };

    const googleLogin = useGoogleLogin({
        onSuccess: async (codeResponse) => {
            try {
                createGoogleLoginAction({ token: codeResponse.access_token }, (response, err) => {
                    if (response) {
                        const user = response.data.user;
                        const permissions = response.data.permissions;
                        // localStorage.setItem('isPosAmountSet', true);
                        if (response?.data?.google2fa_auth) {
                            localStorage.setItem('two_factor_auth_token', response.data.token);
                            // setShowTwoFactorAuth(true);
                            document.getElementById("twoFactorModalPopup").click();
                            formik.setSubmitting(false);
                        } else {
                            dispatch(setUser({ ...response?.data?.user, permissions: response?.data?.permissions, token: response?.data?.token, branch: response?.data?.branch, google2fa_auth: response?.data?.google2fa_auth }));
                            localStorage.setItem('auth_profile', JSON.stringify(user));
                            localStorage.setItem('permissions', JSON.stringify(permissions));
                            
                            if (user.role === ROLE.SUPERADMIN) {
                                Router.push('/dashboard');
                            } else if (user.steps >= 6 && user.role !== ROLE.SUPERADMIN) {
                                Router.push('/logistics/menu');
                            } else {
                                Router.push(`/signup/verify?step=${Number(user.steps) + Number(1)}`)
                            }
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

    const handleSSOLogin = () => {
        setIsSSOLoading(true);
        SSOLoginAction((response, err) => {
            if (response) {
                console.log(response);
                window.location.href = response.redirectUrl;
                setIsSSOLoading(false);
            }else{
                setIsSSOLoading(false);
                toast.error(err?.response?.message);
                console.log(err);
            }
        });
    }


    return (
        <>
            < div className=" d-flex  align-items-center justify-content-lg-between justify-content-center  rounded ">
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
                        <button disabled={formik.isSubmitting||isSSOLoading} type="submit" className="p-2 btn btn-danger" >
                            <span>{formik.isSubmitting ? 'loading...' : 'Next'}</span>
                        </button>
                    </form>
                    {/* <div className="d-flex  flex-column container-sm" style={{ maxWidth: "475px" }}>
                        <div className="my-2 text-center">Or</div>
                        <button
                            disabled={isSSOLoading}
                            type="button"
                            className="w-100 py-2 px-4 flex text-sm btn btn-outline-light text-black font-medium items-center justify-center border border-gray-200 rounded"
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
                    </div> */}
                    <div className="d-flex  flex-column container-sm" style={{ maxWidth: "475px" }}>
                        <div className="my-2 text-center">Or</div>
                        <button disabled={formik.isSubmitting||isSSOLoading} type="button" onClick={()=>handleSSOLogin()} className="btn btn-outline-light w-100 py-2 px-4 flex text-sm text-black font-medium items-center justify-center border border-gray-200 rounded" >
                        <i class="bi bi-key"></i><span className="ms-2">SSO Login</span>
                        </button>
                    </div>
                    <div className="d-flex flex-column justify-content-center align-items-center">
                        <span className="m-2"> <a href="/forgot-password">Forgot your password?</a></span>
                        {/* <span className="text-center"> <a href="/signup" >Don't have an account?<br />Create account</a></span> */}

                    </div>
                </div>

                <div style={{ width: "60%" }} className="h-100 d-lg-flex d-none">
                    <img style={{ height: "100vh", width: "97%" }} src="/assets/images/iStock-942520110.png" alt="login" />
                </div>

            </div >
            <TwoFactorAuthModal />
            <AttendanceQRModal 
                show={showQRModal} 
                onClose={() => setShowQRModal(false)} 
            />
        </>
    );
}

export default Login;