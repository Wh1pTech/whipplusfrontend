const { default: dynamic } = require("next/dynamic");


const Customer = dynamic(() => import("../../components/views/customer/index"), { ssr: false });

function CustomerPage() {
    return (
        <div className="container p-3 px-5">
            <Customer />
        </div>
    );
}

export default CustomerPage;    