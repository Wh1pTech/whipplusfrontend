const { default: dynamic } = require("next/dynamic");


const Category = dynamic(() => import("../../../../components/views/product/add/CategoryAdd"), { ssr: false });

function ProductPage() {
    return (
        <Category />
    );
}

export default ProductPage;    