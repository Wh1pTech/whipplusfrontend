const { default: dynamic } = require("next/dynamic");


const Product = dynamic(() => import("../../../components/views/product/index"), { ssr: false });

function ProductPage() {
    return (
        <div className=" py-3">
            <Product />
        </div>
    );
}

export default ProductPage;    