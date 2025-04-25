import dynamic from 'next/dynamic'
import React from 'react'

const MultiCheckoutPage = dynamic(() => import('@/components/views/logistics/multi-checkout/index'), { ssr: true });

const MultiCheckout = () => {
    return <MultiCheckoutPage />;
};

export default MultiCheckout;