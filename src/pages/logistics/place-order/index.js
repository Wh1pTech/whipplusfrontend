import dynamic from "next/dynamic";

const PlaceOrderPage = dynamic(() => import('@/components/views/logistics/order-place/index'), { ssr: false });

function PlaceOrder() {
    return (
        <div className=" py-3">
            <PlaceOrderPage />
        </div>
    );
}

export default PlaceOrder;    