
import dynamic from "next/dynamic";

const ForgotPasswordPage = dynamic(() => import("../../components/authentication/ForgotPassword"), { ssr: false });


function ForgotPassword() {
  return (
    <ForgotPasswordPage />
  );
}

export default ForgotPassword;