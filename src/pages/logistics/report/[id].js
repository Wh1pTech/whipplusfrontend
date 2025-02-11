import React from 'react';
import dynamic from "next/dynamic";

const ReportDetailsPage = dynamic(() => import("../../../components/views/report/detail"), { ssr: false });
const ReportDetails = () => {

    return (
        <div className=" py-3">
            <ReportDetailsPage />
        </div>
    );
};

export default ReportDetails; 