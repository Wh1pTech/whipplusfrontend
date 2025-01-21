import React from 'react';
import dynamic from "next/dynamic";

const TransactionDetailsPage = dynamic(() => import("../../../components/views/transactions/detail"), { ssr: false });
const Transactions = () => {

    return (
        <div className=" py-3">
            <TransactionDetailsPage />
        </div>
    );
};

export default Transactions; 