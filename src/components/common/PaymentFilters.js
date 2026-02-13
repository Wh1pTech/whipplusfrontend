/**
 * PaymentFilters Component
 * Reusable component for payment status filter pills
 * Used in Transactions and Reports views
 */
export default function PaymentFilters({ activeFilter, setPaymentStatus }) {
    // 1. Define your data (Easy to maintain/expand)
    const filters = [
        { label: 'All',       value: 'All' },
        { label: 'Succeeded', value: 'paid' },
        { label: 'Unpaid',    value: 'unpaid' },
        { label: 'Cancelled', value: 'cancelled' },
        { label: 'Draft',     value: 'draft' },
    ];

    return (
        <div className="d-flex flex-nowrap align-item-center gap-2">
            {filters.map((filter) => {
                // Handle the logic for "All" being default if filter is null/undefined
                const isActive = activeFilter === filter.value || (filter.value === 'All' && !activeFilter);

                return (
                    <button
                        key={filter.value}
                        type="button" // Important: Prevents form submission if inside a form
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
