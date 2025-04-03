import React from 'react'
import dynamic from 'next/dynamic';

const BranchRequest = dynamic(() => import('../../../../components/views/branch/request/index'), { ssr: false });




const BranchRequestPage = () => {
    return (
        <div className=" py-3">
            <BranchRequest />
        </div>
    )
}

export default BranchRequestPage;