import React,{ useState } from 'react'
import { useEffect } from 'react'
import { useDispatch,useSelector } from 'react-redux'
import { setUser } from '../redux/auth/user.slice.js';
import { profile } from '@/components/actions/AuthActions.js';
import Router from 'next/router.js';


const ProtectedRoute=({
    children
}) => {

    const dispatch=useDispatch();
    const [profileLoading,setProfileLoading]=useState(true);
    useEffect(() => {
        console.log('profile');
        if (localStorage.getItem('auth_token')) {
        profile(async (response,err) => {
            if (response) {
                await dispatch(setUser({ ...response?.profile }));
                setProfileLoading(false);
            } else {
                Router.replace('/login');
            }
        });
    }
    },[]);
    return (
        <>
            {profileLoading? <div>Loading...</div>:children}
        </>
    )

}

export default ProtectedRoute
