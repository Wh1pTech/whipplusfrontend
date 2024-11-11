import dynamic from "next/dynamic";

const EmailVerificationPage = dynamic(() => import("../../../components/verifyUserAccount/VerifEmail"), { ssr: false });


function EmailVerification() {
    return (
        <EmailVerificationPage />
    );
}

export default EmailVerification;