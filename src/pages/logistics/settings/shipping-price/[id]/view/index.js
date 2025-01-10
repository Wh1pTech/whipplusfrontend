
import dynamic from "next/dynamic";

const ShippingRateView = dynamic(() => import("../../../../../components/views/logistics/shipping-setting/shipping-add/shipping"), { ssr: false });

function ShippingViewPage() {
  return (
    <div className="container px-4">
      <ShippingRateView />
    </div>
  );
}

export default ShippingViewPage;