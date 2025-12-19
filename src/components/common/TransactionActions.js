import Link from 'next/link';

/**
 * TransactionActions Component
 * Reusable component for transaction row actions (View, Return, Delete, Checkout)
 * Used in Transactions view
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
    // --- 1. Extract Logic for Readability ---
    const status = row?.status;
    
    // Check Permissions & Statuses
    const canView = canAccess('access', 'view transactions');
    
    // Status is NOT cancelled or unpaid
    const canReturn = !['cancelled', 'unpaid'].includes(status);
    
    // Specific check for Admin deleting cancelled orders
    const canAdminDelete = status === 'cancelled' && !user?.parent_branch_id;
    
    // Draft/Unpaid workflow
    const isDraftOrUnpaid = ['draft', 'unpaid'].includes(status);
    const canManageDrafts = canAccess('access', 'create transactions') && isDraftOrUnpaid;

    // Determine the correct href based on pathName
    const viewHref = pathName?.match('/logistics') 
        ? `/logistics/transaction/${row.id}` 
        : `/transaction/${row.id}`;

    // --- 2. Clean JSX ---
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
                    className="btn btn-danger" 
                    disabled={disabled} 
                    onClick={() => handleCancelOrder(row)}
                >
                    Return
                </button>
            )}

            {canAdminDelete && (
                <button 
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
                        className="btn btn-primary" 
                        disabled={disabled} 
                        onClick={() => handleDeleteOrder(row)}
                    >
                        Delete
                    </button>
                    <button 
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
