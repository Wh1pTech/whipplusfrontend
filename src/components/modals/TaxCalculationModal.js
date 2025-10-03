import React, { useState, useEffect } from 'react';
import { TaxCalculator } from '@/components/utils/taxCalculator';
import { getAvailableCountriesAction } from '@/components/actions';
import Select from 'react-select';

const customStyles = {
    control: (styles) => ({
        ...styles,
        minHeight: '42px',
    }),
};

const TaxCalculationModal = ({ isOpen, onClose, onApplyTax, initialPrice = 0, initialCountry = null }) => {
    const [price, setPrice] = useState(initialPrice);
    const [selectedCountry, setSelectedCountry] = useState(null);
    const [availableCountries, setAvailableCountries] = useState([]);
    const [calculationResult, setCalculationResult] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (isOpen) {
            loadAvailableCountries();
            setPrice(initialPrice);
        }
    }, [isOpen, initialPrice]);

    const loadAvailableCountries = () => {
        getAvailableCountriesAction((response, error) => {
            if (response) {
                setAvailableCountries(response.data.data || []);
                if (initialCountry) {
                    const country = response.data.data.find(c => 
                        c.value === initialCountry || c.alpha3_code === initialCountry
                    );
                    if (country) {
                        setSelectedCountry(country);
                    }
                }
            }
        });
    };

    const handleCalculate = () => {
        if (!price || !selectedCountry) {
            setError('Please enter a price and select a country');
            return;
        }

        setLoading(true);
        setError(null);

        TaxCalculator.calculateTax(price, selectedCountry.alpha3_code, (result, error) => {
            setLoading(false);
            if (error) {
                setError('Failed to calculate tax. Please try again.');
            } else {
                setCalculationResult(result);
            }
        });
    };

    const handleApplyTax = () => {
        if (calculationResult && onApplyTax) {
            onApplyTax(calculationResult);
            onClose();
        }
    };

    const handleClose = () => {
        setPrice(initialPrice);
        setSelectedCountry(null);
        setCalculationResult(null);
        setError(null);
        onClose();
    };

    if (!isOpen) return null;

    return (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
            <div className="modal-dialog modal-lg">
                <div className="modal-content">
                    <div className="modal-header">
                        <h5 className="modal-title">Tax Calculator</h5>
                        <button
                            type="button"
                            className="btn-close"
                            onClick={handleClose}
                        ></button>
                    </div>
                    <div className="modal-body">
                        <div className="row mb-3">
                            <div className="col-md-6">
                                <label className="form-label">Price</label>
                                <input
                                    type="number"
                                    onWheel={(e) => e.preventDefault()} // scroll disable
                                    step="0.01"
                                    min="0"
                                    className="form-control"
                                    value={price}
                                    onChange={(e) => setPrice(parseFloat(e.target.value) || 0)}
                                    placeholder="Enter price"
                                />
                            </div>
                            <div className="col-md-6">
                                <label className="form-label">Country</label>
                                <Select
                                    styles={customStyles}
                                    options={availableCountries}
                                    value={selectedCountry}
                                    onChange={setSelectedCountry}
                                    getOptionLabel={(option) => option.label}
                                    getOptionValue={(option) => option.alpha3_code}
                                    placeholder="Select Country"
                                />
                            </div>
                        </div>

                        <div className="text-center mb-3">
                            <button
                                className="btn btn-primary"
                                onClick={handleCalculate}
                                disabled={loading || !price || !selectedCountry}
                            >
                                {loading ? 'Calculating...' : 'Calculate Tax'}
                            </button>
                        </div>

                        {error && (
                            <div className="alert alert-danger" role="alert">
                                {error}
                            </div>
                        )}

                        {calculationResult && (
                            <div className="card">
                                <div className="card-header">
                                    <h6 className="mb-0">Tax Calculation Result</h6>
                                </div>
                                <div className="card-body">
                                    <div className="row">
                                        <div className="col-md-6">
                                            <div className="mb-2">
                                                <strong>Original Price:</strong>
                                                <span className="float-end">
                                                    {TaxCalculator.formatAmount(calculationResult.original_price)}
                                                </span>
                                            </div>
                                            <div className="mb-2">
                                                <strong>Tax Rate:</strong>
                                                <span className="float-end">
                                                    {TaxCalculator.formatTaxRate(calculationResult.tax_rate)}
                                                </span>
                                            </div>
                                            <div className="mb-2">
                                                <strong>Tax Amount:</strong>
                                                <span className="float-end">
                                                    {TaxCalculator.formatAmount(calculationResult.tax_amount)}
                                                </span>
                                            </div>
                                        </div>
                                        <div className="col-md-6">
                                            <div className="border-start ps-3">
                                                <div className="mb-2">
                                                    <strong>Total Amount:</strong>
                                                    <span className="float-end fs-5 text-primary">
                                                        {TaxCalculator.formatAmount(calculationResult.total_amount)}
                                                    </span>
                                                </div>
                                                <div className="text-muted small">
                                                    Country: {selectedCountry?.label}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                    <div className="modal-footer">
                        <button
                            type="button"
                            className="btn btn-secondary"
                            onClick={handleClose}
                        >
                            Close
                        </button>
                        {calculationResult && (
                            <button
                                type="button"
                                className="btn btn-success"
                                onClick={handleApplyTax}
                            >
                                Apply Tax
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TaxCalculationModal;
