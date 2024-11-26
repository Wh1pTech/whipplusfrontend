import React, { useState } from "react";

const ProductCard = ({ index, data }) => {
    const [quantity, setQuantity] = useState(0);
    return (
        <div key={index} className="p-2">
            <div className="d-flex  flex-row gap-4">
                <div>
                    <img
                        style={{ width: '67px', height: "90px", objectFit: 'cover' }}
                        src={data && data.image_url ? data.image_url : "https://dummyimage.com/67x90"}
                        alt={data?.title}
                        className="img-fluid- rounded"
                        onError={({ currentTarget }) => {
                            currentTarget.onerror = null; // prevents looping
                            currentTarget.src = "https://dummyimage.com/67x90";
                        }}

                    />
                </div>
                <div>
                    <div>{data?.title}</div>
                    <div className="text-primary">RM {data?.price}</div>
                    <div className="truncate-text-4">{data?.description}</div>
                </div>

            </div>
            <div className="row text-center">
                <div className="col-4">Small</div>
                <div className="col-4">Regular</div>
                <div className="col-4">Large</div>
            </div>
            <div className="d-flex flex-row my-2">
                <div className="flex-grow-1 d-flex flex-row gap-4 mx-auto justify-content-center">
                    <div>-</div>
                    <div>{quantity}</div>
                    <div>+</div>
                </div>
                <div className="col-4">
                    note
                </div>
            </div>
            <div className="text-center">
                <button className="btn btn-primary rounded-pill px-4">Add to cart</button>
            </div>

        </div>
    )
}
export default ProductCard
