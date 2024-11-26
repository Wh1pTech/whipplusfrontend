
import dynamic from "next/dynamic";

const UserSettingPage = dynamic(() => import("../../../components/views/setting/index"), { ssr: false });

function SettingPage() {
  return (
    <UserSettingPage />
  );
}

export default SettingPage;