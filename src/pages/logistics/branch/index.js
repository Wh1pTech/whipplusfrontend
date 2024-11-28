import React from 'react'
import dynamic from 'next/dynamic';

const Branch = dynamic(() => import('../../../components/views/branch/index'), { ssr: false });




const BranchPage = () => {
    return (
        <div className=" py-3">
            <Branch />
        </div>
    )
}

export default BranchPage;