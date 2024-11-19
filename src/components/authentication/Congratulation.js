

import Router from 'next/router';
import React from 'react'

const Congratulation=() => {
    return (
        <div className="mt-5  d-flex justify-content-center align-items-center flex-column">
            <h1>Congratulations</h1>
            <p className='text-center mt-3'>Your account has been created. While we verify your account,<br />  you may sign in to your account and start using Whip.</p>
            <div className="d-flex justify-content-center mt-3">
                <button type="button" className="btn btn-danger px-5 " onClick={() => {
                    Router.push('/dashboard')
                }}>Sign In</button>
            </div>
        </div>
    )
}

export default Congratulation;