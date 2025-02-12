import React from 'react';

import dynamic from "next/dynamic";

const ReportsPage = dynamic(() => import("../../../components/views/report/index"), { ssr: false });

const Report = () => {
    return (
        <>
            <ReportsPage />
        </>
    );
};

export default Report;    