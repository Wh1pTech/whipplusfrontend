import dynamic from 'next/dynamic'
import React from 'react'

const InsuranceAmountPage = dynamic(() => import('@/components/views/logistics/insurance/index'), { ssr: false });


const InsurancePage = () => {
    return (
        <div className=" py-3">
            <InsuranceAmountPage />
        </div>
    )
}

export default InsurancePage;