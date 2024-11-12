
import dynamic from "next/dynamic";


const Signup=dynamic(() => import("../../components/authentication/Signup"),{ ssr: false });



function SignupPage() {
   
    return (
        <Signup />
    );
}
export default SignupPage;