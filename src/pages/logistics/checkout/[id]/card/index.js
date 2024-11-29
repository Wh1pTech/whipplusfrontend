import dynamic from "next/dynamic";

const CardCheckoutPage = dynamic(() => import('@/components/views/logistics/menu/summary/index'), { ssr: false });

function OrderCheckoutCard() {
    return (
        <div className=" py-3">
            <CardCheckoutPage />
        </div>
    );
}

export default OrderCheckoutCard;    