import dynamic from 'next/dynamic'
import React from 'react'

const CustomerView = dynamic(() => import('@/components/views/logistics/customer/edit/index'), { ssr: false });

function CustomerViewPage() {
    return (
        <div className="p-0">
            <CustomerView />
        </div>
    );
}

export default CustomerViewPage;