const { default: dynamic } = require("next/dynamic");


const Customer = dynamic(() => import("../../../components/views/logistics/customer/index"), { ssr: false });

function CustomerPage() {
    return (
        <div className=" py-3">
            <Customer />
        </div>
    );
}

export default CustomerPage;    