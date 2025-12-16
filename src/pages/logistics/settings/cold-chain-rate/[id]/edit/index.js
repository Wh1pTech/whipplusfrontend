import dynamic from "next/dynamic";

const ColdChainRateEditPage = dynamic(() => import("../../../../../../components/views/logistics/shipping-setting/cold-chain-rate-edit"), { ssr: false });

function EditColdChainRatePage() {
  return (
    <div className="py-3">
      <ColdChainRateEditPage />
    </div>
  );
}

export default EditColdChainRatePage;
