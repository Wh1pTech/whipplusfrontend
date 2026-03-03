'use client';

export default function UpsellItems({ transaction }) {
    
    // 1. Safety Checks (Fail fast if no data)
    const carts = transaction?.order?.carts;
    if (!carts || carts.length === 0) return null;

    // 2. Extract Logic (Run Filter ONCE)
    const upsellItems = carts.filter(cart => 
        cart.product?.categories?.some(cat => cat.is_upsell === 1)
    );

    // If section exists but no upsell specific items, hide the whole card
    // (Or remove this line if you want to show the card with "No items found" message)
    if (upsellItems.length === 0) return null; 

    return (
        <div className='mt-4 mb-4'>
            <div className="card shadow-sm border-0">
                <div className="card-header bg-primary text-white d-flex align-items-center">
                    <i className="bi bi-tags me-2"></i>
                    <h5 className='mb-0'>Upsell Items</h5>
                </div>
                
                <div className="card-body p-0">
                    <div className="table-responsive">
                        <table className="table table-striped table-hover mb-0">
                            <thead className="table-light">
                                <tr>
                                    <th style={{ width: '50%' }}>Product Name</th>
                                    <th style={{ width: '25%' }}>Quantity</th>
                                    <th style={{ width: '25%' }}>Amount</th>
                                </tr>
                            </thead>
                            <tbody>
                                {upsellItems.map((cart, index) => (
                                    <tr key={cart.id || index}>
                                        <td>
                                            <div className="fw-bold text-dark">
                                                {cart.product_name || cart.product?.title || 'Unknown Product'}
                                            </div>
                                            {cart.note && (
                                                <div className="text-secondary small mt-1">
                                                    <i className="bi bi-chat-text me-1"></i>
                                                    {cart.note}
                                                </div>
                                            )}
                                        </td>
                                        <td>
                                            <span className="badge bg-primary rounded-pill px-3">
                                                {cart.quantity}
                                            </span>
                                        </td>
                                        <td>
                                            <strong className="text-danger">
                                                RM {parseFloat(cart.amount).toFixed(2)}
                                            </strong>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
}
