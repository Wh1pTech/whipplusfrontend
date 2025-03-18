import dynamic from 'next/dynamic'
import React from 'react'

const MultiCheckoutPage = dynamic(() => import('@/components/views/logistics/multi-checkout/index'), { ssr: false });

const MultiCheckout = () => {
    return <MultiCheckoutPage />;
};

export default MultiCheckout;