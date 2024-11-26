import React from 'react'
import dynamic from 'next/dynamic';

const Branch = dynamic(() => import('../../../components/views/branch/index'), { ssr: false });




const BranchPage = () => {
    return (<Branch />
    )
}

export default BranchPage;