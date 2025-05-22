

import { setUser } from '@/redux/auth/user.slice';
import Router from 'next/router';
import React, { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux';
import { profile } from '../actions';

const Congratulation = () => {
    const [isApproved, setIsApproved] = useState(false);
    const user = useSelector(state => state.data.user);
    const token = localStorage.getItem('auth_token');
    const dispatch = useDispatch();

    useEffect(() => {
        if (token) {
            profile((response, err) => {
                if (response) {
                    dispatch(setUser({ ...response?.user, permissions: response?.permissions, token: response?.token, branch: response?.branch ,google2fa_auth: response?.google2fa_auth}));
                    localStorage.setItem('auth_profile', JSON.stringify(response.user));
                    localStorage.setItem('permissions', JSON.stringify(response.permissions));
                }
            });
        }
    }, [token]);

    return (
        <div className="mt-5  d-flex justify-content-center align-items-center flex-column">
            <h1>Congratulations</h1>
            <p className='text-center mt-3'>Your account has been created. While we are verifying your account,<br />  you may sign in to your account and start using Whip.</p>
            {/* <button className="btn btn-danger" href="/login" onClick={() => Router.push('/login')}>Log In</button> */}
            <div className="d-flex justify-content-center mt-3">
                <button type="button" className="btn btn-danger px-5 " onClick={() => {
                    if (user.role === "logistics") {
                        Router.push('/logistics/menu')
                    } else {
                        Router.push('/dashboard')
                    }
                }}>Go to Dashboard</button>
            </div>
            {/* {!isApproved&&<div className="d-flex justify-content-center mt-3">
                Please wait while we verify your account
            </div>
            } */}
        </div>
    )
}

export default Congratulation;