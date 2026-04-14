import Link from 'next/link';

/**
 * TransactionActions Component
 * Reusable component for transaction row actions (View, Return, Delete, Checkout)
 * Used in Transactions view — logistics transaction list uses icon buttons to match POS reference.
 */
export default function TransactionActions({
    row,
    user,
    canAccess,
    disabled,
    handleCancelOrder,
    handleDeleteOrder,
    handleDraftStatusChange,
    pathName
}) {
    const status = row?.status;

    const canView = canAccess('access', 'view transactions');
    const canReturn = !['cancelled', 'unpaid'].includes(status);
    const canAdminDelete = status === 'cancelled' && !user?.parent_branch_id;
    const isDraftOrUnpaid = ['draft', 'unpaid'].includes(status);
    const canManageDrafts = canAccess('access', 'create transactions') && isDraftOrUnpaid;

    const viewHref = pathName?.match('/logistics')
        ? `/logistics/transaction/${row.id}`
        : `/transaction/${row.id}`;

    const logisticsIcons = pathName?.includes('/logistics/transaction');

    if (logisticsIcons) {
        return (
            <div className="ltx-action-group d-flex align-items-center flex-nowrap">
                {canView && (
                    <Link
                        href={viewHref}
                        className={`ltx-action-btn${disabled ? ' ltx-action-btn--disabled' : ''}`}
                        aria-disabled={disabled}
                        title="View"
                        tabIndex={disabled ? -1 : undefined}
                        onClick={(e) => {
                            if (disabled) e.preventDefault();
                        }}
                    >
                        <i className="bi bi-eye" aria-hidden="true" />
                    </Link>
                )}

                {canReturn && (
                    <button
                        type="button"
                        className="ltx-action-btn ltx-action-btn--danger"
                        disabled={disabled}
                        title="Cancel Order"
                        onClick={() => handleCancelOrder(row)}
                    >
                        <i className="bi bi-x-circle-fill" aria-hidden="true" />
                    </button>
                )}

                {canAdminDelete && (
                    <button
                        type="button"
                        className="ltx-action-btn"
                        disabled={disabled}
                        title="Delete"
                        onClick={() => handleDeleteOrder(row)}
                    >
                        <i className="bi bi-trash" aria-hidden="true" />
                    </button>
                )}

                {canManageDrafts && (
                    <>
                        <button
                            type="button"
                            className="ltx-action-btn"
                            disabled={disabled}
                            title="Delete"
                            onClick={() => handleDeleteOrder(row)}
                        >
                            <i className="bi bi-trash" aria-hidden="true" />
                        </button>
                        <button
                            type="button"
                            className="ltx-action-btn"
                            disabled={disabled}
                            title="Checkout"
                            onClick={() => handleDraftStatusChange(row)}
                        >
                            <i className="bi bi-cart-check" aria-hidden="true" />
                        </button>
                    </>
                )}

                {canView && (
                    <Link
                        href={viewHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`ltx-action-btn${disabled ? ' ltx-action-btn--disabled' : ''}`}
                        aria-disabled={disabled}
                        title="Open for print"
                        tabIndex={disabled ? -1 : undefined}
                        onClick={(e) => {
                            if (disabled) e.preventDefault();
                        }}
                    >
                        <i className="bi bi-printer" aria-hidden="true" />
                    </Link>
                )}
            </div>
        );
    }

    return (
        <div className="d-flex align-items-center gap-3">
            {canView && (
                <Link
                    href={viewHref}
                    className={`btn btn-primary ${disabled ? 'disabled' : ''}`}
                    aria-disabled={disabled}
                    onClick={(e) => {
                        if (disabled) {
                            e.preventDefault();
                        }
                    }}
                >
                    View
                </Link>
            )}

            {canReturn && (
                <button
                    type="button"
                    className="btn btn-danger"
                    disabled={disabled}
                    onClick={() => handleCancelOrder(row)}
                >
                    Return
                </button>
            )}

            {canAdminDelete && (
                <button
                    type="button"
                    className="btn btn-danger"
                    disabled={disabled}
                    onClick={() => handleDeleteOrder(row)}
                >
                    Delete
                </button>
            )}

            {canManageDrafts && (
                <>
                    <button
                        type="button"
                        className="btn btn-primary"
                        disabled={disabled}
                        onClick={() => handleDeleteOrder(row)}
                    >
                        Delete
                    </button>
                    <button
                        type="button"
                        className="btn btn-primary"
                        disabled={disabled}
                        onClick={() => handleDraftStatusChange(row)}
                    >
                        Checkout
                    </button>
                </>
            )}
        </div>
    );
}
