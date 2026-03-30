'use client';

export default function UpsellItems({ transaction }) {
    // Different APIs may return carts under different keys
    const carts = transaction?.order?.carts || transaction?.carts;
    if (!carts || carts.length === 0) return null;

    const isTruthyUpsell = (v) =>
        v === 1 || v === '1' || v === true || v === 'true';

    const upsellItems = carts.filter((cart) => {
        // Preferred: explicit flags on cart/product
        if (isTruthyUpsell(cart?.is_upsell) || isTruthyUpsell(cart?.product?.is_upsell)) {
            return true;
        }

        // Fallback: categories array
        return (
            cart?.product?.categories?.some((cat) => isTruthyUpsell(cat?.is_upsell)) ||
            false
        );
    });

    if (upsellItems.length === 0) return null;

    return (
        <section className="ltxd-section-block ltxd-section-block--divider ltxd-upsell-wrap">
            <div className="ltxd-upsell-head">
                <h2 className="ltxd-section-title">Upsell Items</h2>
            </div>
            <div className="table-responsive">
                <table className="table mb-0 ltxd-upsell-table">
                    <thead>
                        <tr>
                            <th style={{ width: '50%' }}>Product Name</th>
                            <th className="ltxd-upsell-th-num" style={{ width: '25%' }}>
                                Quantity
                            </th>
                            <th className="ltxd-upsell-th-num" style={{ width: '25%' }}>
                                Amount
                            </th>
                        </tr>
                    </thead>
                    <tbody>
                        {upsellItems.map((cart, index) => (
                            <tr key={cart.id || index}>
                                <td>
                                    <div className="fw-semibold" style={{ color: '#05102d' }}>
                                        {cart.product_name || cart.product?.title || 'Unknown Product'}
                                    </div>
                                    {cart.note && (
                                        <div className="text-secondary small mt-1">
                                            <i className="bi bi-chat-text me-1" aria-hidden="true" />
                                            {cart.note}
                                        </div>
                                    )}
                                </td>
                                <td className="ltxd-upsell-td-num">
                                    <span className="ltxd-upsell-qty">{cart.quantity}</span>
                                </td>
                                <td className="ltxd-upsell-td-num">
                                    <span className="ltxd-upsell-amount">
                                        RM {parseFloat(cart.amount ?? cart.total ?? cart.price ?? 0).toFixed(2)}
                                    </span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </section>
    );
}
