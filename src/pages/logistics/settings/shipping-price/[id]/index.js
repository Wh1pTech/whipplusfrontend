
import dynamic from "next/dynamic";

const ShippingRateSetting = dynamic(() => import("../../../../../components/views/logistics/shipping-setting/shipping-add/shipping"), { ssr: false });

function ShippingSettingPage() {
  return (
    <div className="container px-4">
      <ShippingRateSetting />
    </div>
  );
}

export default ShippingSettingPage;