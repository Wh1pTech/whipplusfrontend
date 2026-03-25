import axios from 'axios';
import CONSTANT from './constants';
import { toast } from 'react-toastify';
import Router from 'next/router';
import { LogoutAction } from '../actions';


axios.interceptors.request.use(function (config) {
    config.baseURL = CONSTANT.API_BASE_URL;
    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;

    if (!config.headers['Content-Type']) {
        config.headers['Content-Type'] = 'application/json';
        config.headers['Accept'] = 'application/json';
        const activeUserId = localStorage.getItem('active_user_id') || "";
        if (activeUserId) {
            config.headers['X-Branch-Id'] = activeUserId;
        }
    }
    if (localStorage.getItem('auth_token')) {
        config.headers.Authorization = "Bearer " + localStorage.getItem('auth_token');
        config.headers['timezone'] = 'Asia/Kuala_Lumpur'
    }
    return config;
});

const unauthorizedCode = [400, 401, 403]

axios.interceptors.response.use((response) => {
    return response
}, (axiosError) => {
    let error = axiosError;

    if (error?.config?.skipErrorToast) {
        return Promise.reject(error);
    }

    let notificationParam = {
        message: ''
    }

    // Remove token and redirect 
    if (unauthorizedCode.includes(error?.response?.status)) {
        notificationParam.message = 'Authentication Fail'
    }

    if (error?.response?.status === 400) {
        notificationParam.message = error?.response?.data?.message, error || 'Not Found'
    }
    if (error?.response?.status === 404) {
        notificationParam.message = error?.response?.data?.message, error || 'Not Found'
    }
    if (error?.response?.status === 422) {
        notificationParam.message = error?.response?.data?.message, error || 'Not Found'
    }
    if (error?.response?.status === 500) {
        notificationParam.message = error?.response?.data?.message, error || 'Internal Server Error'
    }

    if (error?.response?.status === 508) {
        notificationParam.message = error?.response?.data?.message, error || 'Time Out'
    }
    if (error?.response?.status === 401 || error?.response?.status === 403) {

        localStorage.removeItem('auth_token');
        localStorage.removeItem('auth_profile');
        localStorage.removeItem('permissions');

        if (Router.pathname == '/login' || Router.pathname == '/signup') {
            Router.push(Router.pathname);
        }
        else {
            Router.push('/login');
        }
        return Promise.reject(error);
    }
    if (notificationParam.message) {
        toast.error(notificationParam?.message, {
            toastId: 'error1',
        });
    } else {
        toast.error('Something Went Wrong', {
            toastId: 'error1',
        });
    }



    return Promise.reject(error);
});

export default axios;