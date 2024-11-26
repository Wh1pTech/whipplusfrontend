const { default: dynamic } = require("next/dynamic");


const Product = dynamic(() => import("../../../../components/views/product/add/ProductAdd"), { ssr: false });

function ProductPage() {
    return (
        <Product />
    );
}

export default ProductPage;    