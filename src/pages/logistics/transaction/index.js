import dynamic from "next/dynamic";

const Transaction = dynamic(() => import("../../../components/views/transactions/index"), { ssr: false });

function TransactionPage() {
    return (
        <Transaction />
    );
}

export default TransactionPage;    