import React from 'react'
import dynamic from 'next/dynamic';

const UserBranch = dynamic(() => import('../../../components/views/user_branch/index'), { ssr: false });




const BranchPage = () => {
    return (
        <div className=" py-3">
            <UserBranch />
        </div>
    )
}

export default BranchPage;