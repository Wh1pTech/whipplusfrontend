import React from 'react';

/* ─── Skeleton card using globals.css classes ─── */
const SkeletonCard = () => (
    <div className="d-flex align-items-center gap-3 p-3 rounded border border-light bg-light mb-2">
        {/* Radio circle */}
        <div className="skeleton-circle flex-shrink-0" style={{ width: '18px', height: '18px' }} />
        {/* Text lines */}
        <div className="flex-grow-1">
            <div className="skeleton-line rounded mb-1" style={{ width: '55%', height: '13px' }} />
            <div className="skeleton-line rounded" style={{ width: '25%', height: '10px' }} />
        </div>
        {/* Price */}
        <div className="skeleton-image rounded flex-shrink-0" style={{ width: '60px', height: '16px' }} />
    </div>
);

/**
 * UPSRateSelector
 *
 * Props:
 *   rates        {Array}    - [{ code, name, currency, amount }]
 *   selectedRate {object}   - Currently selected rate or null
 *   isLoading    {boolean}  - Fetch in progress
 *   onSelect     {Function} - Called with the chosen rate
 *   onFetch      {Function} - Called when Fetch button is clicked
 *   showWarning  {boolean}  - Show warning when no rate fetched yet
 */
const UPSRateSelector = ({ rates, selectedRate, isLoading, onSelect, onFetch, showWarning }) => {
    const cheapestCode = rates.length > 0
        ? rates.reduce((min, r) => parseFloat(r.amount) < parseFloat(min.amount) ? r : min, rates[0]).code
        : null;

    return (
        <div>
            {/* ── Fetch button ── */}
            <button
                type="button"
                className="btn btn-primary"
                onClick={onFetch}
                disabled={isLoading}
                style={{ minWidth: '150px' }}
            >
                {isLoading ? (
                    <span className="d-flex align-items-center gap-2">
                        <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true" />
                        Fetching...
                    </span>
                ) : 'Fetch UPS Rating'}
            </button>

            {/* ── Warning strip (shown when UPS selected but no rate fetched) ── */}
            {showWarning && !isLoading && rates.length === 0 && (
                <div className="alert alert-warning d-flex align-items-center gap-2 py-2 px-3 mt-2 mb-0" role="alert">
                    <span>⚠️</span>
                    <span className="small fw-medium">
                        Fetch a UPS rate to enable the confirm button
                    </span>
                </div>
            )}

            {/* ── Skeleton while loading ── */}
            {isLoading && (
                <div className="mt-3">
                    {/* Header skeleton */}
                    <div className="d-flex justify-content-between mb-2">
                        <div className="skeleton-image rounded" style={{ width: '140px', height: '11px' }} />
                        <div className="skeleton-image rounded" style={{ width: '50px', height: '11px' }} />
                    </div>
                    {[1, 2, 3, 4].map(i => <SkeletonCard key={i} />)}
                </div>
            )}

            {/* ── Rate list (shown once loaded) ── */}
            {!isLoading && rates.length > 0 && (
                <div className="mt-3">
                    {/* Header */}
                    <div className="d-flex align-items-center justify-content-between mb-2">
                        <span className="text-uppercase fw-semibold small text-secondary" style={{ letterSpacing: '0.05em' }}>
                            🚚 Available UPS Services
                        </span>
                        <span className="badge bg-secondary-subtle text-secondary rounded-pill">
                            {rates.length} options
                        </span>
                    </div>

                    {/* Cards */}
                    <div style={{ maxHeight: '300px', overflowY: 'auto', paddingRight: '2px' }}>
                        {rates.map((rate) => {
                            const isSelected = selectedRate?.code === rate.code;
                            const isCheapest = rate.code === cheapestCode;

                            return (
                                <div
                                    key={rate.code}
                                    onClick={() => onSelect(rate)}
                                    className={`d-flex align-items-center gap-3 p-2 rounded-3 mb-2 ${isSelected
                                            ? 'border border-primary border-2'
                                            : 'border'
                                        }`}
                                    style={{
                                        cursor: 'pointer',
                                        background: isSelected
                                            ? 'linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)'
                                            : '#fafafa',
                                        transition: 'all 0.18s ease',
                                        boxShadow: isSelected
                                            ? '0 2px 8px rgba(37,99,235,0.15)'
                                            : '0 1px 2px rgba(0,0,0,0.04)',
                                    }}
                                >
                                    {/* Radio dot */}
                                    <div
                                        className="flex-shrink-0 rounded-circle bg-white"
                                        style={{
                                            width: '18px', height: '18px',
                                            border: isSelected ? '5px solid #2563eb' : '2px solid #d1d5db',
                                            transition: 'all 0.15s ease',
                                        }}
                                    />

                                    {/* Service info */}
                                    <div className="flex-grow-1 min-width-0">
                                        <div className="d-flex align-items-center gap-2 flex-wrap">
                                            <span className={`small ${isSelected ? 'fw-bold text-primary' : 'fw-medium text-dark'}`}>
                                                {rate.name}
                                            </span>
                                            {isCheapest && (
                                                <span className="badge rounded-pill text-white" style={{
                                                    background: 'linear-gradient(90deg, #16a34a, #15803d)',
                                                    fontSize: '0.65rem', letterSpacing: '0.03em',
                                                }}>
                                                    ★ BEST VALUE
                                                </span>
                                            )}
                                        </div>
                                        <span className="text-muted" style={{ fontSize: '0.72rem' }}>
                                            Code: {rate.code}
                                        </span>
                                    </div>

                                    {/* Price */}
                                    <span className={`fw-bold flex-shrink-0 ${isSelected ? 'text-primary' : 'text-dark'}`}>
                                        {rate.currency} {parseFloat(rate.amount).toFixed(2)}
                                    </span>
                                </div>
                            );
                        })}
                    </div>

                    {/* Selected summary bar */}
                    {selectedRate && (
                        <div
                            className="d-flex justify-content-between align-items-center px-3 py-2 rounded-3 mt-2"
                            style={{
                                background: 'linear-gradient(90deg, #1d4ed8, #2563eb)',
                                boxShadow: '0 2px 8px rgba(37,99,235,0.25)',
                            }}
                        >
                            <span className="small fw-medium" style={{ color: '#bfdbfe' }}>
                                ✓ Selected Service
                            </span>
                            <span className="small fw-bold text-white">
                                {selectedRate.name}&nbsp;·&nbsp;{selectedRate.currency}&nbsp;{parseFloat(selectedRate.amount).toFixed(2)}
                            </span>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default UPSRateSelector;
