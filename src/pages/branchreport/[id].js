import React from 'react';
import dynamic from "next/dynamic";

const BranchReportDetailsPage = dynamic(() => import("@/components/views/branchreport/detail"), { ssr: false });
const BranchReportDetails = () => {

    return (
        <div className=" py-3">
            <BranchReportDetailsPage />
        </div>
    );
};

export default BranchReportDetails; 