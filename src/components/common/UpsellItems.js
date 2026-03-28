'use client';

export default function UpsellItems({ transaction }) {
    const carts = transaction?.order?.carts;
    if (!carts || carts.length === 0) return null;

    const upsellItems = carts.filter((cart) =>
        cart.product?.categories?.some((cat) => cat.is_upsell === 1)
    );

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
                                        RM {parseFloat(cart.amount).toFixed(2)}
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
