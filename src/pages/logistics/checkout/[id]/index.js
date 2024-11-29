import dynamic from "next/dynamic";

const OrderCheckoutPage = dynamic(() => import('@/components/views/logistics/menu/summary/index'), { ssr: false });

function OrderCheckout() {
    return (
        <div className=" py-3">
            <OrderCheckoutPage />
        </div>
    );
}

export default OrderCheckout;    