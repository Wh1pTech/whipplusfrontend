const { default: dynamic } = require("next/dynamic");


const Product = dynamic(() => import("../../components/views/product/index"), { ssr: false });

function ProductPage() {
    return (
        <div className="container px-4">
            <Product />
        </div>
    );
}

export default ProductPage;    