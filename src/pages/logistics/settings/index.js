
import dynamic from "next/dynamic";

const UserSettingPage = dynamic(() => import("../../../components/views/setting/index"), { ssr: false });

function SettingPage() {
  return (
    <div className=" py-3">
      <UserSettingPage />
    </div>
  );
}

export default SettingPage;