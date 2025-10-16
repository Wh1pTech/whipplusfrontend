import dynamic from "next/dynamic";

const ColdChainRateCreatePage = dynamic(() => import("../../../../../components/views/logistics/shipping-setting/cold-chain-rate-create"), { ssr: false });

function CreateColdChainRatePage() {
  return (
    <div className="py-3">
      <ColdChainRateCreatePage />
    </div>
  );
}

export default CreateColdChainRatePage;
