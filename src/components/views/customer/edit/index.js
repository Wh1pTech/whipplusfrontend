import { ViewUserBillingAction } from '@/components/actions';
import React,{ useEffect,useState } from 'react'

const CustomerRequest=({
    currentUser
}) => {
    console.log(currentUser)

    const [billingDetails,setBillingDetails]=useState(null);


    useEffect(() => {
        if (currentUser) {
            ViewUserBillingAction( currentUser?.id ,(response) => {
                setBillingDetails(response.data)
                console.log(response);
            })

        }
    },[currentUser])


    return <div>
        <h2>Customers - Request - Update Status</h2>
        <span>Personal Details</span>
        <form className='form'>
            <div>
                <label>Customer's Name</label>
                <input type="text" className='form-control p-2 ' value={currentUser.name} />
            </div>
            <div>
                <label>Customer's Email</label>
                <input type="text" className='form-control p-2 ' value={currentUser.email} />

            </div>
            <div>
                <label>Customer's phone number</label>
                <input type="text" className='form-control p-2 ' value={currentUser.phone} />
            </div>
        </form>
    </div>
}

export default CustomerRequest