import { calculateTaxAction, getTaxByCountryCodeAction, calculateTaxWithRulesAction } from '@/components/actions';

/**
 * Tax Calculator Utility
 * Provides functions to calculate tax amounts and get tax rates
 */
export class TaxCalculator {
    /**
     * Calculate tax amount for a given price and country code
     * @param {number} price - The base price
     * @param {string} countryCode - 2-letter or 3-letter country code
     * @param {function} callback - Callback function to handle the result
     */
    static calculateTax(price, countryCode, callback) {
        calculateTaxAction(
            {
                price: price,
                country_code: countryCode
            },
            (response, error) => {
                if (response) {
                    callback(response.data.data, null);
                } else {
                    callback(null, error);
                }
            }
        );
    }

    /**
     * Get tax rate for a specific country
     * @param {string} countryCode - 2-letter or 3-letter country code
     * @param {function} callback - Callback function to handle the result
     */
    static getTaxRate(countryCode, callback) {
        getTaxByCountryCodeAction(countryCode, (response, error) => {
            if (response) {
                callback(response.data.data, null);
            } else {
                callback(null, error);
            }
        });
    }

    /**
     * Calculate tax amount with rules applied for a given price and country code
     * @param {number} price - The base price
     * @param {string} countryCode - 2-letter or 3-letter country code
     * @param {function} callback - Callback function to handle the result
     */
    static calculateTaxWithRules(price, countryCode, callback) {
        calculateTaxWithRulesAction(
            {
                price: price,
                country_code: countryCode
            },
            (response, error) => {
                if (response) {
                    callback(response.data.data, null);
                } else {
                    callback(null, error);
                }
            }
        );
    }

    /**
     * Calculate tax amount synchronously (if you already have the tax rate)
     * @param {number} price - The base price
     * @param {number} taxRate - The tax rate percentage
     * @returns {object} - Object containing original price, tax amount, and total
     */
    static calculateTaxSync(price, taxRate) {
        const taxAmount = (price * taxRate) / 100;
        const totalAmount = price + taxAmount;

        return {
            original_price: price,
            tax_rate: taxRate,
            tax_amount: taxAmount,
            total_amount: totalAmount
        };
    }

    /**
     * Format tax amount for display
     * @param {number} amount - The amount to format
     * @param {string} currency - Currency code (default: USD)
     * @returns {string} - Formatted amount string
     */
    static formatAmount(amount, currency = 'USD') {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: currency
        }).format(amount);
    }

    /**
     * Format tax rate for display
     * @param {number} rate - The tax rate
     * @returns {string} - Formatted rate string
     */
    static formatTaxRate(rate) {
        return `${rate.toFixed(2)}%`;
    }
}

/**
 * React Hook for tax calculations
 * @param {string} countryCode - Default country code
 * @returns {object} - Hook object with tax calculation functions
 */
export const useTaxCalculator = (countryCode = null) => {
    const calculateTax = (price, country = countryCode) => {
        return new Promise((resolve, reject) => {
            TaxCalculator.calculateTax(price, country, (result, error) => {
                if (error) {
                    reject(error);
                } else {
                    resolve(result);
                }
            });
        });
    };

    const getTaxRate = (country = countryCode) => {
        return new Promise((resolve, reject) => {
            TaxCalculator.getTaxRate(country, (result, error) => {
                if (error) {
                    reject(error);
                } else {
                    resolve(result);
                }
            });
        });
    };

    const calculateTaxWithRules = (price, country = countryCode) => {
        return new Promise((resolve, reject) => {
            TaxCalculator.calculateTaxWithRules(price, country, (result, error) => {
                if (error) {
                    reject(error);
                } else {
                    resolve(result);
                }
            });
        });
    };

    return {
        calculateTax,
        getTaxRate,
        calculateTaxWithRules,
        calculateTaxSync: TaxCalculator.calculateTaxSync,
        formatAmount: TaxCalculator.formatAmount,
        formatTaxRate: TaxCalculator.formatTaxRate
    };
};

export default TaxCalculator;
