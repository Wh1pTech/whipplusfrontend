import React, { useState, useEffect } from "react";
import { getColdChainRateForWeightAction, getColdChainCountriesAction } from "@/components/actions/DocumentActions";

function ColdChainRateCalculator() {
  const [weight, setWeight] = useState('');
  const [country, setCountry] = useState('MY');
  const [isKV, setIsKV] = useState(true);
  const [countries, setCountries] = useState([]);
  const [calculationResult, setCalculationResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    loadCountries();
  }, []);

  const loadCountries = () => {
    getColdChainCountriesAction((response, err) => {
      if (response) {
        setCountries(response.countries || []);
      } else {
        console.log(err);
      }
    });
  };

  const calculateRate = () => {
    if (!weight || weight <= 0) {
      setError('Please enter a valid weight');
      return;
    }

    setLoading(true);
    setError('');
    setCalculationResult(null);

    const payload = {
      weight: parseFloat(weight),
      country: country,
      is_kv: isKV
    };

    getColdChainRateForWeightAction(payload, (response, err) => {
      setLoading(false);
      if (response) {
        setCalculationResult(response);
      } else {
        setError(err?.response?.data?.message || 'Failed to calculate rate');
      }
    });
  };

  const resetCalculator = () => {
    setWeight('');
    setCountry('MY');
    setIsKV(true);
    setCalculationResult(null);
    setError('');
  };

  return (
    <div className="container">
      <div className="row justify-content-center">
        <div className="col-md-8">
          <div className="card">
            <div className="card-header bg-primary text-white">
              <h4 className="mb-0">
                <i className="bi bi-calculator me-2"></i>
                Cold Chain Rate Calculator
              </h4>
            </div>
            <div className="card-body">
              <div className="row">
                <div className="col-md-6">
                  <div className="mb-3">
                    <label htmlFor="weight" className="form-label">
                      Package Weight (kg) <span className="text-danger">*</span>
                    </label>
                    <input
                      type="number"
                      className="form-control"
                      id="weight"
                      value={weight}
                      onChange={(e) => setWeight(e.target.value)}
                      placeholder="Enter weight in kg"
                      step="0.01"
                      min="0"
                    />
                  </div>
                </div>
                
                <div className="col-md-6">
                  <div className="mb-3">
                    <label htmlFor="country" className="form-label">
                      Country <span className="text-danger">*</span>
                    </label>
                    <select
                      className="form-select"
                      id="country"
                      value={country}
                      onChange={(e) => setCountry(e.target.value)}
                    >
                      {countries.map(countryCode => (
                        <option key={countryCode} value={countryCode}>
                          {countryCode}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div className="row">
                <div className="col-md-6">
                  <div className="mb-3">
                    <label className="form-label">Delivery Type</label>
                    <div className="form-check">
                      <input
                        className="form-check-input"
                        type="radio"
                        name="deliveryType"
                        id="kv"
                        checked={isKV}
                        onChange={() => setIsKV(true)}
                      />
                      <label className="form-check-label" htmlFor="kv">
                        KV (Klang Valley)
                      </label>
                    </div>
                    <div className="form-check">
                      <input
                        className="form-check-input"
                        type="radio"
                        name="deliveryType"
                        id="nonKv"
                        checked={!isKV}
                        onChange={() => setIsKV(false)}
                      />
                      <label className="form-check-label" htmlFor="nonKv">
                        Non-KV
                      </label>
                    </div>
                  </div>
                </div>
              </div>

              <div className="d-flex gap-2 mb-4">
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={calculateRate}
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                      Calculating...
                    </>
                  ) : (
                    <>
                      <i className="bi bi-calculator me-2"></i>
                      Calculate Rate
                    </>
                  )}
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={resetCalculator}
                >
                  <i className="bi bi-arrow-clockwise me-2"></i>
                  Reset
                </button>
              </div>

              {error && (
                <div className="alert alert-danger" role="alert">
                  <i className="bi bi-exclamation-triangle me-2"></i>
                  {error}
                </div>
              )}

              {calculationResult && (
                <div className="alert alert-success" role="alert">
                  <h5 className="alert-heading">
                    <i className="bi bi-check-circle me-2"></i>
                    Rate Calculation Result
                  </h5>
                  <hr />
                  <div className="row">
                    <div className="col-md-6">
                      <p><strong>Package Weight:</strong> {calculationResult.weight} kg</p>
                      <p><strong>Country:</strong> {calculationResult.country}</p>
                      <p><strong>Delivery Type:</strong> {calculationResult.is_kv ? 'KV (Klang Valley)' : 'Non-KV'}</p>
                    </div>
                    <div className="col-md-6">
                      <p><strong>Weight Range:</strong> {calculationResult.weight_from}kg - {calculationResult.weight_to}kg</p>
                      <p><strong>Calculated Rate:</strong></p>
                      <h4 className="text-success">
                        RM {calculationResult.is_kv ? calculationResult.kv_rate : calculationResult.non_kv_rate}
                      </h4>
                    </div>
                  </div>
                  
                  {calculationResult.notes && (
                    <div className="mt-3">
                      <small className="text-muted">
                        <i className="bi bi-info-circle me-1"></i>
                        {calculationResult.notes}
                      </small>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ColdChainRateCalculator;
