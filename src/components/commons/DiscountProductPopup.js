import React, { useEffect, useState } from 'react'
import { applyDiscount, getDiscounts } from '../actions';
import { toast } from 'react-toastify';

const DiscountProductPopup = ({ setShowDiscountModal, discountData, addToCart, slug, productPrice }) => {
  const [loading, setLoading] = useState(false);
  const [selectedDiscount, setSelectedDiscount] = useState(discountData?.[0]?.id);

  const handleClickUpdate = (id) => {
    if (id) {
      setSelectedDiscount(id);
    }
    setShowDiscountModal(false);
    addToCart(id, slug, selectedDiscount);
  }

  const calculateDiscountPrice = (discount) => {
    if (discount?.type === 'percentage') {
      return Math.max(productPrice - (productPrice * discount?.value / 100), 0);
    } else {
      return Math.max(productPrice - discount?.value, 0);
    }
  }

  const formatPrice = (price) => {
    return price > 0 ? `RM ${Number(price).toFixed(2)}` : 'No Discount';
  }

  return (
    <>
      <div 
        className="modal-backdrop fade show" 
        onClick={() => setShowDiscountModal(false)}
        style={{ 
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          backdropFilter: 'blur(4px)'
        }}
      ></div>
      <div 
        className="modal modal-lg fade show" 
        id="discountModal" 
        data-bs-backdrop="true" 
        data-bs-keyboard="true" 
        tabIndex="-1" 
        aria-labelledby="discountModalLabel" 
        style={{ display: 'block' }}
      >
        <div className="modal-dialog modal-dialog-centered">
          <div 
            className="modal-content" 
            style={{ 
              borderRadius: '16px',
              border: 'none',
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
              overflow: 'hidden'
            }}
          >
            <div className="modal-body" style={{ padding: '2rem' }}>
              <div className="d-flex flex-column align-items-center gap-4">
                {/* Header */}
                <div className="text-center mb-3">
                  <h2 
                    className="mb-2" 
                    style={{ 
                      fontSize: '1.75rem',
                      fontWeight: '600',
                      color: '#1f2937',
                      margin: 0
                    }}
                  >
                    Select Discount
                  </h2>
                  <p 
                    className="text-muted mb-0" 
                    style={{ fontSize: '0.95rem' }}
                  >
                    Choose your preferred discount option
                  </p>
                </div>

                {/* Discount Cards */}
                <div className="w-100 d-flex flex-wrap gap-3 justify-content-center">
                  {discountData?.map((discount, index) => {
                    const discountPrice = calculateDiscountPrice(discount);
                    const isSelected = selectedDiscount === discount?.id;
                    
                    return (
                      <div
                        key={index}
                        onClick={() => setSelectedDiscount(discount?.id)}
                        className={`discount-card ${isSelected ? 'selected' : ''}`}
                        style={{
                          width: '280px',
                          minHeight: '120px',
                          padding: '1.5rem',
                          borderRadius: '12px',
                          border: isSelected ? '2px solid #dc2626' : '2px solid #e5e7eb',
                          backgroundColor: isSelected ? '#fef2f2' : '#ffffff',
                          cursor: 'pointer',
                          transition: 'all 0.2s ease-in-out',
                          position: 'relative',
                          boxShadow: isSelected 
                            ? '0 10px 15px -3px rgba(220, 38, 38, 0.1), 0 4px 6px -2px rgba(220, 38, 38, 0.05)'
                            : '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
                        }}
                        onMouseEnter={(e) => {
                          if (!isSelected) {
                            e.target.style.borderColor = '#dc2626';
                            e.target.style.transform = 'translateY(-2px)';
                            e.target.style.boxShadow = '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)';
                          }
                        }}
                        onMouseLeave={(e) => {
                          if (!isSelected) {
                            e.target.style.borderColor = '#e5e7eb';
                            e.target.style.transform = 'translateY(0)';
                            e.target.style.boxShadow = '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)';
                          }
                        }}
                      >
                        {/* Selection indicator */}
                        {isSelected && (
                          <div
                            style={{
                              position: 'absolute',
                              top: '12px',
                              right: '12px',
                              width: '20px',
                              height: '20px',
                              backgroundColor: '#dc2626',
                              borderRadius: '50%',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              color: 'white',
                              fontSize: '12px',
                              fontWeight: 'bold'
                            }}
                          >
                            ✓
                          </div>
                        )}
                        
                        <div className="d-flex flex-column h-100 justify-content-center">
                          <h5 
                            className="mb-2" 
                            style={{ 
                              fontSize: '1.1rem',
                              fontWeight: '600',
                              color: isSelected ? '#dc2626' : '#374151',
                              margin: 0,
                              lineHeight: '1.3'
                            }}
                          >
                            {discount?.discount_name}
                          </h5>
                          <div 
                            className="text-muted" 
                            style={{ 
                              fontSize: '0.9rem',
                              marginBottom: '0.5rem'
                            }}
                          >
                            {discount?.type === 'percentage' 
                              ? `${discount?.value}% off` 
                              : `RM ${discount?.value} off`
                            }
                          </div>
                          <div 
                            style={{ 
                              fontSize: '1.25rem',
                              fontWeight: '700',
                              color: isSelected ? '#dc2626' : '#1f2937'
                            }}
                          >
                            {formatPrice(discountPrice)}
                          </div>
                        </div>
                      </div>
                    );
                  })}

                  {/* Without Discount Card */}
                  <div
                    onClick={() => setSelectedDiscount(0)}
                    className={`discount-card ${selectedDiscount === 0 ? 'selected' : ''}`}
                    style={{
                      width: '280px',
                      minHeight: '120px',
                      padding: '1.5rem',
                      borderRadius: '12px',
                      border: selectedDiscount === 0 ? '2px solid #dc2626' : '2px solid #e5e7eb',
                      backgroundColor: selectedDiscount === 0 ? '#fef2f2' : '#ffffff',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease-in-out',
                      position: 'relative',
                      boxShadow: selectedDiscount === 0 
                        ? '0 10px 15px -3px rgba(220, 38, 38, 0.1), 0 4px 6px -2px rgba(220, 38, 38, 0.05)'
                        : '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
                    }}
                    onMouseEnter={(e) => {
                      if (selectedDiscount !== 0) {
                        e.target.style.borderColor = '#dc2626';
                        e.target.style.transform = 'translateY(-2px)';
                        e.target.style.boxShadow = '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)';
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (selectedDiscount !== 0) {
                        e.target.style.borderColor = '#e5e7eb';
                        e.target.style.transform = 'translateY(0)';
                        e.target.style.boxShadow = '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)';
                      }
                    }}
                  >
                    {/* Selection indicator */}
                    {selectedDiscount === 0 && (
                      <div
                        style={{
                          position: 'absolute',
                          top: '12px',
                          right: '12px',
                          width: '20px',
                          height: '20px',
                          backgroundColor: '#dc2626',
                          borderRadius: '50%',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: 'white',
                          fontSize: '12px',
                          fontWeight: 'bold'
                        }}
                      >
                        ✓
                      </div>
                    )}
                    
                    <div className="d-flex flex-column h-100 justify-content-center">
                      <h5 
                        className="mb-2" 
                        style={{ 
                          fontSize: '1.1rem',
                          fontWeight: '600',
                          color: selectedDiscount === 0 ? '#dc2626' : '#374151',
                          margin: 0,
                          lineHeight: '1.3'
                        }}
                      >
                        Without Discount
                      </h5>
                      <div 
                        className="text-muted" 
                        style={{ 
                          fontSize: '0.9rem',
                          marginBottom: '0.5rem'
                        }}
                      >
                        Regular price
                      </div>
                      <div 
                        style={{ 
                          fontSize: '1.25rem',
                          fontWeight: '700',
                          color: selectedDiscount === 0 ? '#dc2626' : '#1f2937'
                        }}
                      >
                        {formatPrice(productPrice)}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="d-flex gap-3 justify-content-center mt-4 w-100">
                  <button
                    id="closeDiscountModal"
                    disabled={loading}
                    onClick={() => setShowDiscountModal(false)}
                    type="button"
                    className="btn btn-outline-secondary px-5 py-2"
                    style={{
                      borderRadius: '8px',
                      fontWeight: '500',
                      fontSize: '1rem',
                      minWidth: '120px',
                      border: '2px solid #d1d5db',
                      color: '#374151',
                      transition: 'all 0.2s ease-in-out'
                    }}
                    onMouseEnter={(e) => {
                      e.target.style.backgroundColor = '#f9fafb';
                      e.target.style.borderColor = '#9ca3af';
                    }}
                    onMouseLeave={(e) => {
                      e.target.style.backgroundColor = 'transparent';
                      e.target.style.borderColor = '#d1d5db';
                    }}
                  >
                    Cancel
                  </button>
                  <button
                    className="btn px-5 py-2"
                    disabled={loading}
                    onClick={() => handleClickUpdate(selectedDiscount)}
                    style={{
                      backgroundColor: '#dc2626',
                      border: '2px solid #dc2626',
                      color: 'white',
                      borderRadius: '8px',
                      fontWeight: '600',
                      fontSize: '1rem',
                      minWidth: '120px',
                      transition: 'all 0.2s ease-in-out'
                    }}
                    onMouseEnter={(e) => {
                      if (!loading) {
                        e.target.style.backgroundColor = '#b91c1c';
                        e.target.style.borderColor = '#b91c1c';
                        e.target.style.transform = 'translateY(-1px)';
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (!loading) {
                        e.target.style.backgroundColor = '#dc2626';
                        e.target.style.borderColor = '#dc2626';
                        e.target.style.transform = 'translateY(0)';
                      }
                    }}
                  >
                    {loading ? (
                      <span className="d-flex align-items-center justify-content-center">
                        <span 
                          className="spinner-border spinner-border-sm me-2" 
                          role="status" 
                          aria-hidden="true"
                          style={{ width: '1rem', height: '1rem' }}
                        ></span>
                        Updating...
                      </span>
                    ) : (
                      'Update'
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

export default DiscountProductPopup