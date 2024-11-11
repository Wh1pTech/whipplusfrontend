
import dynamic from "next/dynamic";

const Login = dynamic(() => import("../components/authentication/Login"), { ssr: false });


function Login() {
  return (
    <Login />
  );
}

export default Login;