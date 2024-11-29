import dynamic from "next/dynamic";

const CashCheckoutPage = dynamic(() => import('@/components/views/logistics/menu/summary/index'), { ssr: false });

function CashOrderCheckout() {
    return (
        <div className=" py-3">
            <CashCheckoutPage />
        </div>
    );
}

export default CashOrderCheckout;    