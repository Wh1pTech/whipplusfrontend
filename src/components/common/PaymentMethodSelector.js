'use client';

import { useMemo } from 'react';

/**
 * PaymentMethodSelector Component
 * Reusable component for selecting payment methods via checkboxes
 * Used in Reports and other views that need payment method filtering
 */
export default function PaymentMethodSelector({ paymentTypeOptions, selectedOptions, handleCheckboxChange }) {

    // 1. Unify the data structure (memoized for performance)
    const displayOptions = useMemo(() => {
        // Filter out 'cod' from the main list
        const standardOptions = paymentTypeOptions.filter(item => item.value !== 'cod');
        
        // Define the manual option
        const codOption = { 
            label: 'CASH ON DELIVERY', 
            value: 'cashondelivery', 
            id: 'cod' // Specific ID if needed, otherwise use value
        };

        return [...standardOptions, codOption];
    }, [paymentTypeOptions]);

    return (
        <div className="d-flex flex-nowrap gap-3 align-items-center">
            {displayOptions.map((option) => (
                <div key={option.value} className="form-check flex-shrink-0">
                    <input
                        id={option.id || option.value}
                        type="checkbox"
                        className="form-check-input"
                        value={option.value}
                        checked={selectedOptions.includes(option.value)}
                        onChange={handleCheckboxChange}
                        style={{ cursor: 'pointer' }}
                    />
                    <label 
                        htmlFor={option.id || option.value} 
                        className="form-check-label ms-2"
                        style={{ cursor: 'pointer', userSelect: 'none', whiteSpace: 'nowrap' }}
                    >
                        {option.label}
                    </label>
                </div>
            ))}
        </div>
    );
}
