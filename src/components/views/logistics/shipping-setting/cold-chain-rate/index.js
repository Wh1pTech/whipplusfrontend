import React from "react";
import { useRouter } from "next/router";
import ColdChainRateForm from "./ColdChainRateForm";
import ColdChainRateView from "./ColdChainRateView";
import ColdChainRateCalculator from "./ColdChainRateCalculator";

function ColdChainRateIndex() {
  const router = useRouter();
  const { action, id } = router.query;

  const renderComponent = () => {
    if (action === 'create') {
      return <ColdChainRateForm />;
    } else if (action === 'edit') {
      return <ColdChainRateForm />;
    } else if (action === 'view') {
      return <ColdChainRateView />;
    } else if (action === 'calculator') {
      return <ColdChainRateCalculator />;
    } else {
      // Default to form for create
      return <ColdChainRateForm />;
    }
  };

  return (
    <div>
      {renderComponent()}
    </div>
  );
}

export default ColdChainRateIndex;
