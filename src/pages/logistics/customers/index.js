const { default: dynamic } = require("next/dynamic");


const Customer = dynamic(() => import("../../../components/views/customer/index"), { ssr: false });

function CustomerPage() {
    return (
        <Customer />
    );
}

export default CustomerPage;    