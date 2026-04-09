/**
 * PaymentFilters Component
 * Reusable component for payment status filter pills
 * Used in Transactions and Reports views
 * variant="underline" — logistics report reference (bold active + black underline)
 */
export default function PaymentFilters({ activeFilter, setPaymentStatus, variant = 'pill' }) {
    const filters = [
        { label: 'All', value: 'All' },
        { label: 'Succeeded', value: 'paid' },
        { label: 'Unpaid', value: 'unpaid' },
        { label: 'Cancelled', value: 'cancelled' },
        { label: 'Draft', value: 'draft' },
    ];

    if (variant === 'underline') {
        return (
            <div className="lrx-status-tabs" role="tablist">
                {filters.map((filter) => {
                    const isActive =
                        activeFilter === filter.value ||
                        (filter.value === 'All' && !activeFilter);
                    return (
                        <button
                            key={filter.value}
                            type="button"
                            role="tab"
                            aria-selected={isActive}
                            className={`lrx-tab ${isActive ? 'is-active' : ''}`}
                            onClick={() => setPaymentStatus(filter.value)}
                        >
                            {filter.label}
                        </button>
                    );
                })}
            </div>
        );
    }

    return (
        <div className="d-flex flex-nowrap align-item-center gap-2">
            {filters.map((filter) => {
                const isActive =
                    activeFilter === filter.value ||
                    (filter.value === 'All' && !activeFilter);

                return (
                    <button
                        key={filter.value}
                        type="button"
                        className={`filter-pill ${isActive ? 'active' : ''}`}
                        onClick={() => setPaymentStatus(filter.value)}
                    >
                        {filter.label}
                    </button>
                );
            })}
        </div>
    );
}
