import dynamic from 'next/dynamic'
import React from 'react'

const CustomerView = dynamic(() => import('@/components/views/logistics/customer/edit/index'), { ssr: false });

function CustomerViewPage() {
    return (
        <CustomerView />
    )
}

export default CustomerViewPage;