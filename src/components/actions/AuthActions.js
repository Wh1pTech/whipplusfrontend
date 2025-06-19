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
    const posBalance = localStorage.getItem('pos_balance');
    if(posBalance){
        const payload = {
            id: JSON.parse(posBalance).id,
            user_id: JSON.parse(posBalance).user_id,
            branch_id: JSON.parse(posBalance).branch_id,
            date: JSON.parse(posBalance).date
        }
        axios.post('signoutreport', payload)
    }
    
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