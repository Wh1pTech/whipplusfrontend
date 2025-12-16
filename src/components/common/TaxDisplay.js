import React, { useState, useEffect } from 'react';
import { TaxCalculator } from '@/components/utils/taxCalculator';

/**
 * Tax Display Component
 * Shows tax information for a given price and country
 */
const TaxDisplay = ({ 
    price, 
    countryCode, 
    showBreakdown = true, 
    showTotal = true,
    showRules = false,
    currency = 'USD',
    className = '',
    onTaxCalculated = null
}) => {
    const [taxInfo, setTaxInfo] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (price && countryCode) {
            calculateTax();
        }
    }, [price, countryCode]);

    const calculateTax = () => {
        setLoading(true);
        setError(null);

        const calculator = showRules ? TaxCalculator.calculateTaxWithRules : TaxCalculator.calculateTax;
        
        calculator(price, countryCode, (result, error) => {
            setLoading(false);
            if (error) {
                setError('Tax calculation failed');
            } else {
                setTaxInfo(result);
                if (onTaxCalculated) {
                    onTaxCalculated(result);
                }
            }
        });
    };

    if (loading) {
        return (
            <div className={`tax-display ${className}`}>
                <div className="text-muted small">
                    <i className="bi bi-hourglass-split me-1"></i>
                    Calculating tax...
                </div>
            </div>
        );
    }

    if (error || !taxInfo) {
        return (
            <div className={`tax-display ${className}`}>
                <div className="text-muted small">
                    <i className="bi bi-exclamation-triangle me-1"></i>
                    Tax information unavailable
                </div>
            </div>
        );
    }

    return (
        <div className={`tax-display ${className}`}>
            {showBreakdown && (
                <div className="tax-breakdown">
                    <div className="d-flex justify-content-between small text-muted mb-1">
                        <span>Subtotal:</span>
                        <span>{TaxCalculator.formatAmount(taxInfo.original_price, currency)}</span>
                    </div>
                    <div className="d-flex justify-content-between small text-muted mb-1">
                        <span>Tax ({TaxCalculator.formatTaxRate(taxInfo.tax_rate)}):</span>
                        <span>{TaxCalculator.formatAmount(taxInfo.tax_amount, currency)}</span>
                    </div>
                </div>
            )}
            {showRules && taxInfo.applied_rule && (
                <div className="tax-rule-info">
                    <div className="small text-info">
                        <i className="bi bi-info-circle me-1"></i>
                        {taxInfo.is_exempt ? 'Tax Exempt' : `Applied Rule: ${taxInfo.applied_rule.rule_name || taxInfo.rule_type}`}
                    </div>
                </div>
            )}
            {showTotal && (
                <div className="tax-total">
                    <hr className="my-2" />
                    <div className="d-flex justify-content-between fw-bold">
                        <span>Total:</span>
                        <span className="text-primary">
                            {TaxCalculator.formatAmount(taxInfo.total_amount, currency)}
                        </span>
                    </div>
                </div>
            )}
        </div>
    );
};

/**
 * Simple Tax Badge Component
 * Shows just the tax rate as a badge
 */
export const TaxBadge = ({ countryCode, className = '' }) => {
    const [taxRate, setTaxRate] = useState(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (countryCode) {
            setLoading(true);
            TaxCalculator.getTaxRate(countryCode, (result, error) => {
                setLoading(false);
                if (result) {
                    setTaxRate(result.tax_percentage);
                }
            });
        }
    }, [countryCode]);

    if (loading) {
        return (
            <span className={`badge bg-secondary ${className}`}>
                <i className="bi bi-hourglass-split"></i>
            </span>
        );
    }

    if (!taxRate) {
        return null;
    }

    return (
        <span className={`badge bg-info ${className}`}>
            {TaxCalculator.formatTaxRate(taxRate)}
        </span>
    );
};

/**
 * Tax Summary Component
 * Shows a compact tax summary
 */
export const TaxSummary = ({ 
    price, 
    countryCode, 
    currency = 'USD',
    className = '' 
}) => {
    const [taxInfo, setTaxInfo] = useState(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (price && countryCode) {
            setLoading(true);
            TaxCalculator.calculateTax(price, countryCode, (result, error) => {
                setLoading(false);
                if (result) {
                    setTaxInfo(result);
                }
            });
        }
    }, [price, countryCode]);

    if (loading) {
        return (
            <div className={`tax-summary ${className}`}>
                <div className="spinner-border spinner-border-sm me-2" role="status">
                    <span className="visually-hidden">Loading...</span>
                </div>
                <span className="small text-muted">Calculating tax...</span>
            </div>
        );
    }

    if (!taxInfo) {
        return null;
    }

    return (
        <div className={`tax-summary ${className}`}>
            <div className="small text-muted">
                Includes {TaxCalculator.formatTaxRate(taxInfo.tax_rate)} tax
            </div>
            <div className="fw-bold">
                Total: {TaxCalculator.formatAmount(taxInfo.total_amount, currency)}
            </div>
        </div>
    );
};

export default TaxDisplay;
