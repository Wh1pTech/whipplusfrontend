import { toast } from "react-toastify";
import axios from "../api/axios";
import Router from "next/router";
import { logout, setUser } from "@/redux/auth/user.slice";
import { persistor } from "@/redux/store";





export const resetPasswordEmail = (payload, cb) => {
    axios.post('password/email', payload)
        .then((response) => {
            if (response) {
                toast.success(response.data.message);
                return cb(response.data);
            }
        })
        .catch(err => {
            console.log("err ", err);
            return cb(null, err);
        })
}

export const resetPassword = (payload, cb) => {
    axios.post('/password/reset', payload)
        .then((response) => {
            if (response) {
                toast.success(response.data.message);
                return cb(response.data);
            }
        })
        .catch(err => {
            console.log("err ", err);
            return cb(null, err);
        })
}
export const signup = (payload, cb) => {
    console.log(payload);
    axios.post('register', payload)
        .then((response) => {
            if (response) {
                localStorage.setItem('auth_token', response.data.data.token);
                return cb(response.data);
            }
        })
        .catch(err => {
            console.log("err ", err?.response?.data);
            return cb(null, err);
        })
}
export const login = (payload, cb) => {
    // console.log(payload);
    axios.post('login', payload)
        .then((response) => {
            if (response) {
                localStorage.setItem('auth_token', response.data.data.token);
                if (!response.data.data.google2fa_auth)
                    toast.success(response.data.message)
                return cb(response.data);
            }
        })
        .catch(err => {
            return cb(null, err);
        })
}
export const profile = (cb) => {
    axios.get('/user/user-profile')
        .then((response) => {
            if (response) {
                const url = Router.pathname;
                // if (url!="/signup/verify"&&response?.data?.user?.is_approved=="pending")
                //     Router.push('/signup/verify')
                localStorage.setItem('auth_profile', JSON.stringify(response.data?.data?.user));
                localStorage.setItem('permissions', JSON.stringify(response.data?.data?.permissions));
                return cb(response.data?.data);
            }
        })
        .catch(err => {
            localStorage.removeItem('auth_token');
            console.log("err profile", err);
            return cb(null, err);
        })
}
export const LogoutAction = (dispatch = null) => {
    // Call logout API to record attendance signout
    const token = localStorage.getItem('auth_token');
    performLogout(dispatch);
}

const performLogout = (dispatch) => {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('auth_profile');
    localStorage.removeItem('permissions');
    localStorage.removeItem('active_user_id');
    localStorage.removeItem('isPosAmountSet');
    toast.success("You have been logged out successfully. See you soon again! 😊", {
        toastId: 'logout',
    });
    Router.replace('/login');
    persistor.purge(); // ✅ Clear persisted Redux state
    persistor.flush();

    if (dispatch) {
        dispatch(setUser(null));
        dispatch(logout());
    }
}


export const verifyEmail = (payload, cb) => {
    axios.post('verify-code', payload)
        .then((response) => {
            if (response) {
                return cb(response.data);
            }
        })
        .catch(err => {
            console.log("err ", err);
            return cb(null, err);
        })
}

export const verifyPhoneNumber = (payload, cb) => {
    axios.post('send-code-mobile', payload)
        .then((response) => {
            if (response) {
                return cb(response.data);
            }
        })
        .catch(err => {
            console.log("err ", err);
            return cb(null, err);
        })
}
export const verifyMobileCode = (payload, cb) => {

    axios.post('verify-code-mobile', payload)
        .then((response) => {
            if (response) {
                return cb(response.data);
            }
        })
        .catch(err => {
            console.log("err ", err);
            return cb(null, err);
        })
}

export const updateDocuments = (payload, cb) => {
    axios.post('documents', payload)
        .then((response) => {
            if (response) {
                return cb(response.data);
            }
        })
        .catch(err => {
            console.log("err ", err);
            return cb(null, err);
        })
}


export const changePassword = (payload, cb) => {
    axios.post('change-password', payload)
        .then((response) => {
            if (response) {
                toast.success(response.data.message);
                return cb(response.data);
            }
        })
        .catch(err => {
            console.log("err ", err);
            return cb(null, err);
        })
}


export const Show2factorAuth = (cb) => {
    axios.get('/2fa/show')
        .then((response) => {
            if (response) {
                toast.success(response.data.message);
                return cb(response.data);
            }
        })
        .catch(err => {
            console.log("err ", err);
            return cb(null, err);
        })
}
export const valid2factorOTP = (payload, cb) => {
    axios.post('/2fa/verify', payload, {
        headers: {
            'Content-Type': 'application/json',
            "Authorization": `Bearer ${localStorage.getItem('two_factor_auth_token')}`,
        }
    })
        .then((response) => {
            if (response) {
                toast.success(response.data.message);
                return cb(response.data);
            }
        })
        .catch(err => {
            console.log("err ", err);
            return cb(null, err);
        })
}

export const enable2factorAuth = (payload, cb) => {
    axios.post('/2fa/enable', payload)
        .then((response) => {
            if (response) {
                return cb(response.data);
            }
        })
        .catch(err => {
            console.log("err ", err);
            return cb(null, err);
        })
}
export const disable2factorAuth = (payload, cb) => {
    axios.post('/2fa/disable')
        .then((response) => {
            if (response) {
                return cb(response.data);
            }
        })
        .catch(err => {
            console.log("err ", err);
            return cb(null, err);
        })
}
export const createGoogleLoginAction = (payload, cb) => {
    axios.post('/google-login', payload)
        .then((response) => {
            if (response) {
                localStorage.setItem('auth_token', response.data.data.token);
                if (!response.data.data.google2fa_auth)
                    toast.success(response.data.message)
                return cb(response.data);
            }
        })
        .catch(err => {
            console.log("err ", err);
            return cb(null, err);
        })
}
export const ViewAccessibleBranchAction = (payload, cb) => {
    axios.get('/user_branch', { params: payload })
        .then((response) => {
            if (response) {
                return cb(response.data);
            }
        })
        .catch(err => {
            console.log("err ", err);
            cb(null, err);
        })
}
export const SSOLoginAction = (cb) => {
    axios.get('/saml/login')
        .then((response) => {
            if (response) {
                return cb(response.data);
            }
        })
        .catch(err => {
            console.log("err ", err);
            cb(null, err);
        })
}

export const registerDevice = (payload, cb) => {
    axios.post('/attendance/register-device', payload)
        .then((response) => {
            if (response) {
                return cb(response.data, null);
            }
        })
        .catch(err => {
            console.log("err ", err);
            cb(null, err);
        })
}

// NinjaVan OAuth Integration Functions
export const getNinjaVanOAuthRedirect = (cb) => {
    // Get the current domain for callback URLs
    const baseUrl = typeof window !== 'undefined' ? window.location.origin : '';
    const successUrl = `${baseUrl}/ninjavan/auth/success`;
    const failureUrl = `${baseUrl}/ninjavan/auth/failure`;
    
    axios.get('/ninjavan-plugin/oauth/redirect', {
        params: {
            success_url: successUrl,
            failure_url: failureUrl
        }
    })
        .then((response) => {
            if (response) {
                return cb(response.data);
            }
        })
        .catch(err => {
            console.log("NinjaVan OAuth redirect error: ", err);
            return cb(null, err);
        })
}

export const processNinjaVanCallback = (code, state, cb) => {
    axios.post('/ninjavan-plugin/oauth/callback', {
        code: code,
        state: state
    })
        .then((response) => {
            if (response) {
                toast.success("Successfully connected with NinjaVan!");
                return cb(response.data);
            }
        })
        .catch(err => {
            console.log("NinjaVan OAuth callback error: ", err);
            toast.error("Failed to complete NinjaVan connection");
            return cb(null, err);
        })
}

export const getNinjaVanConnectionStatus = (cb) => {
    axios.get('/ninjavan-plugin/oauth/status')
        .then((response) => {
            if (response) {
                return cb(response.data);
            }
        })
        .catch(err => {
            console.log("NinjaVan connection status error: ", err);
            return cb(null, err);
        })
}

export const disconnectNinjaVan = (cb) => {
    axios.delete('/ninjavan-plugin/oauth/disconnect')
        .then((response) => {
            if (response) {
                toast.success("Successfully disconnected from NinjaVan!");
                return cb(response.data);
            }
        })
        .catch(err => {
            console.log("NinjaVan disconnect error: ", err);
            toast.error("Failed to disconnect from NinjaVan");
            return cb(null, err);
        })
}