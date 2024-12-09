import dynamic from 'next/dynamic'
import React from 'react'

const OrderCheckout = dynamic(() => import('@/components/views/logistics/menu/checkout/index'), { ssr: false });


const OrderCheckoutPage = () => {
    return (
        <div className=" py-3">
            <OrderCheckout />
        </div>
    )
}

export default OrderCheckoutPage