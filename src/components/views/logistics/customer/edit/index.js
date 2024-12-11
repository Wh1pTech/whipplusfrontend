
import moment from 'moment';
import React,{ useEffect,useState } from 'react';

const CustomerRequest=({currentUser,setShowEdit,updateTable}) => {
    
    return <div className='px-5'>
        <button onClick={() => setShowEdit(false)} className='btn btn-primary'>Back</button>
        <h2 className='mt-3'>Customers Detail</h2>
        <div className='mt-3'>
            <form className='d-flex gap-4 flex-wrap'>
                <div className='d-flex flex-column flex-wrap  col-4'>
                    <label>Name</label>
                    <input readOnly type="text" className='form-control p-2 ' value={currentUser?.name} />
                </div>   
                 <div className='d-flex flex-column flex-wrap  col-4'>
                    <label>Email</label>
                    <div className="input-group mb-3">
                        <span className={`input-group-text bg-white }`} htmlFor="email" id="email">
                            <svg width="22px" height="22px" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" stroke="#667085"><g id="SVGRepo_bgCarrier" strokeWidth="0"></g><g id="SVGRepo_tracerCarrier" strokeLinecap="round" strokeLinejoin="round"></g><g id="SVGRepo_iconCarrier"> <path d="M4 7.00005L10.2 11.65C11.2667 12.45 12.7333 12.45 13.8 11.65L20 7" stroke="#667085" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"></path> <rect x="3" y="5" width="18" height="14" rx="2" stroke="#667085" strokeWidth="2" strokeLinecap="round"></rect> </g></svg>
                        </span>
                        <input readOnly type="email"
                            name="email"
                            id="email"
                            placeholder="email@email.com"
                            className={`form-control email -left-none}`}
                            value={currentUser?.email}
                        />
                    </div>
                </div>
                <div className='d-flex flex-column flex-wrap  col-4'>
                    <label>Phone number</label>
                    <input readOnly type="text" className='form-control p-2 ' value={currentUser?.phone_number} />
                </div>
                <div className='d-flex flex-column flex-wrap  col-4'>
                    <label>Date of Birth</label>
                    <input readOnly type="date" className='form-control p-2 ' value={currentUser?.dob} />
                </div>
                <div className='d-flex flex-column flex-wrap  col-4'>
                    <p><strong>Created at:- </strong>{moment(currentUser?.created_at).format('DD-MM-YYYY H:m:s')}</p>
                </div>

            </form>

        </div>

    </div>
}

export default CustomerRequest