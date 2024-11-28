import dynamic from "next/dynamic";

const Transaction = dynamic(() => import("../../components/views/transactions/index"), { ssr: false });

function TransactionPage() {
    return (
        <div className="container px-4">
            <Transaction />
        </div>
    );
}

export default TransactionPage;    