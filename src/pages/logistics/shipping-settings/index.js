import dynamic from "next/dynamic";

const ShippingSettingPage = dynamic(() => import("../../../components/views/logistics/shipping-setting/index"), { ssr: false });

function SettingPage() {
  return (
    <div className=" py-3">
      <ShippingSettingPage />
    </div>
  );
}

export default SettingPage;
