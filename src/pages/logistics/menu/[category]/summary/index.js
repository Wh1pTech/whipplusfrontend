import dynamic from "next/dynamic";

const OrderSummaryPage = dynamic(() => import('@/components/views/logistics/menu/summary/index'), { ssr: false });

function OrderSummary() {
    return (
        <div className=" py-3">
            <OrderSummaryPage />
        </div>
    );
}

export default OrderSummary;    