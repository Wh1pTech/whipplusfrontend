import dynamic from "next/dynamic";

const ColdChainRateViewPage = dynamic(() => import("../../../../../../components/views/logistics/shipping-setting/cold-chain-rate-view"), { ssr: false });

function ViewColdChainRatePage() {
  return (
    <div className="py-3">
      <ColdChainRateViewPage />
    </div>
  );
}

export default ViewColdChainRatePage;
