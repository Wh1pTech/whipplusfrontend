import React,{ useState } from 'react'
import { useEffect } from 'react'
import { useDispatch } from 'react-redux'
import { toast } from 'react-toastify';
import { setUser } from '../redux/auth/user.slice.js';
import { useNavigate } from 'react-router-dom';


const ProtectedRoute=({
    children
}) => {

    const dispatch=useDispatch();

    useEffect(() => {
        if (true) {
            dispatch(setUser({ ...profileData.admin,token: localStorage.getItem('auth_token') }));
        }

    },[])

    useEffect(() => {
        if (true) {
            toast.error('Please login to access this page');
            window.location.href="/login";
        }
    },[])



    return (
        <>
            {profileLoading? <div>Loading...</div>:children}
        </>
    )

}

export default ProtectedRoute
