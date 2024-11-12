
import dynamic from "next/dynamic";


const Verify=dynamic(() => import("../../components/authentication/Verify"),{ ssr: false });



function VerifyPage() {

    return (
        <Verify />
    );
}
export default VerifyPage;