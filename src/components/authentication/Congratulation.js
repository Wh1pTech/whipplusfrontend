

import Router from 'next/router';
import React, { useEffect, useState } from 'react'
import { profile } from '../actions';

const Congratulation = () => {
    const [isApproved, setIsApproved] = useState(false);

    useEffect(() => {
        profile((response) => {
            if (response) {
                // if (response.user.is_approved=="accepted")
                //     setIsApproved(true)
                Router.push('/dashboard');
            }
        })
    }
        , [])


    return (
        <div className="mt-5  d-flex justify-content-center align-items-center flex-column">
            <h1>Congratulations</h1>
            <p className='text-center mt-3'>Your account has been created. While we verify your account,<br />  you may sign in to your account and start using Whip.</p>

            {isApproved && <div className="d-flex justify-content-center mt-3">
                <button type="button" className="btn btn-danger px-5 " onClick={() => {
                    Router.push('/dashboard')
                }}>Sign In</button>
            </div>}
            {/* {!isApproved&&<div className="d-flex justify-content-center mt-3">
                Please wait while we verify your account
            </div>
            } */}
        </div>
    )
}

export default Congratulation;