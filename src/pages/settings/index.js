
import dynamic from "next/dynamic";

const Setting = dynamic(() => import("../../components/views/setting/index"), { ssr: false });


function SettingPage() {
  return (
    <Setting />
  );
}

export default SettingPage;