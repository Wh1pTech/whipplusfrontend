import React from 'react';

import dynamic from "next/dynamic";

const BranchReportPage = dynamic(() => import("../../../components/views/branchreport/index"), { ssr: false });

const BranchReport = () => {
    return (
        <>
            <BranchReportPage />
        </>
    );
};

export default BranchReport;    