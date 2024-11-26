const { default: dynamic } = require("next/dynamic");


const Discount = dynamic(() => import("../../../../components/views/product/add/DiscountAdd"), { ssr: false });

function ProductPage() {
    return (
        <Discount />
    );
}

export default ProductPage;    