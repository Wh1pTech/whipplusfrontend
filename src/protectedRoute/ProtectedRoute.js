import React, { useState } from 'react'
import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { setUser } from '../redux/auth/user.slice.js';
import { profile } from '@/components/actions/AuthActions.js';
import Router from 'next/router.js';


const ProtectedRoute = ({
    children
}) => {

    const dispatch = useDispatch();
    const [profileLoading, setProfileLoading] = useState(true);
    const token = localStorage.getItem('auth_token') || "";
    useEffect(() => {
        if (token) {
            console.log("*******token 1", token);
            setProfileLoading(false);
            Router.push('/');
        } else {
            Router.push('/login');
        }
    }, [token]);
    return (
        <>
            {profileLoading ? <div>Loading...</div> : children}
        </>
    )

}

export default ProtectedRoute
