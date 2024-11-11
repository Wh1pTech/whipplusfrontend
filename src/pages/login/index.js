
import dynamic from "next/dynamic";

const Login = dynamic(() => import("../../components/authentication/Login"), { ssr: false });  


function LoginPage() {
  return (
    <Login />
  );
}

export default LoginPage;