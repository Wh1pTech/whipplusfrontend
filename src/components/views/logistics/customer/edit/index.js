
import moment from 'moment';
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { ViewLogisticsCustomerAction } from '@/components/actions';
import { CountryOptions } from '@/components/constants/AppConstant';
import ScheltonPageLoading from '@/components/loaders/ScheltonPageLoading';
import { GetState } from 'react-country-state-city';

const CustomerRequest = () => {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [currentUser, setCurrentUser] = useState([]);
    const [stateOptions, setStateOptions] = useState([]);
    const [receiverStateOptions, setReceiverStateOptions] = useState([]);
    const id = router?.query?.id;

    const InfoItem = ({ label, value, icon }) => (
        <div className="info-item mb-3">
            <div className="d-flex align-items-start">
                {icon && <span className="info-icon me-2 mt-1">{icon}</span>}
                <div className="flex-grow-1">
                    <div className="info-label text-muted small mb-1">{label}</div>
                    <div className="info-value fw-semibold">{value || "N/A"}</div>
                </div>
            </div>
        </div>
    );

    const SectionCard = ({ title, icon, children, color = "primary" }) => (
        <div className={`section-card card border-0 shadow-sm mb-4 h-100`} style={{ borderRadius: '12px' }}>
            <div className={`card-header bg-${color} bg-opacity-10 border-0 py-3`} style={{ borderRadius: '12px 12px 0 0' }}>
                <div className="d-flex align-items-center">
                    {icon && <span className="me-2">{icon}</span>}
                    <h5 className="mb-0 fw-bold">{title}</h5>
                </div>
            </div>
            <div className="card-body p-4">
                {children}
            </div>
        </div>
    );

    const loadData = (id) => {
        setLoading(true);

        ViewLogisticsCustomerAction(id, (response, err) => {
            if (response) {
                setCurrentUser(response?.data);
                setLoading(false)
            } else {
                setLoading(false);
                console.log(err);
            }
        });
    }

    useEffect(() => {
        if (id) {
            loadData(id);
        }
    }, [id]);

    useEffect(() => {
        if (currentUser && currentUser?.sender_address && currentUser?.sender_address?.country) {
            setLoading(true);
            let option = CountryOptions.find(item => item.value === currentUser?.sender_address?.country);
            GetState(parseInt(option?.id)).then((result) => {
                let states = result.map((item) => {
                    return {
                        value: item.name,
                        label: item.name
                    }
                })
                setStateOptions(states);
                setLoading(false);
            });
        }
    }, [currentUser?.sender_address?.country]);

    useEffect(() => {
        if (currentUser && currentUser?.receiver_address && currentUser?.receiver_address?.country) {
            setLoading(true);
            let option = CountryOptions.find(item => item.value === currentUser?.receiver_address?.country);
            GetState(parseInt(option?.id)).then((result) => {
                let states = result.map((item) => {
                    return {
                        value: item.name,
                        label: item.name
                    }
                })
                setReceiverStateOptions(states);
                setLoading(false);
            });
        }
    }, [currentUser?.receiver_address?.country]);

    return (
        <div className="container-fluid px-3 px-md-4 px-lg-5 py-4" style={{ maxWidth: '1400px', margin: '0 auto' }}>
            <style jsx>{`
                .info-item {
                    padding: 12px;
                    background: #f8f9fa;
                    border-radius: 8px;
                    border-left: 3px solid #007bff;
                    transition: all 0.3s ease;
                }
                .info-item:hover {
                    background: #e9ecef;
                    transform: translateX(4px);
                }
                .info-icon {
                    color: #007bff;
                    font-size: 18px;
                }
                .info-label {
                    font-size: 12px;
                    text-transform: uppercase;
                    letter-spacing: 0.5px;
                    color: #6c757d;
                }
                .info-value {
                    font-size: 15px;
                    color: #212529;
                    word-break: break-word;
                }
                .section-card {
                    transition: transform 0.3s ease, box-shadow 0.3s ease;
                }
                .section-card:hover {
                    transform: translateY(-4px);
                    box-shadow: 0 8px 16px rgba(0,0,0,0.1) !important;
                }
                .badge-custom {
                    padding: 6px 12px;
                    border-radius: 20px;
                    font-size: 12px;
                    font-weight: 600;
                }
                .back-button {
                    border-radius: 8px;
                    padding: 10px 20px;
                    font-weight: 600;
                    transition: all 0.3s ease;
                }
                .back-button:hover {
                    transform: translateX(-4px);
                }
                @media (max-width: 768px) {
                    .section-card {
                        margin-bottom: 1.5rem;
                    }
                    .info-item {
                        padding: 10px;
                    }
                }
            `}</style>

            {/* Header Section */}
            <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap">
                <button 
                    disabled={loading} 
                    onClick={() => router.back()} 
                    className="btn btn-primary back-button d-flex align-items-center gap-2"
                >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M19 12H5M12 19l-7-7 7-7"/>
                    </svg>
                    Back
                </button>
                <h2 className="mb-0 fw-bold" style={{ fontSize: '28px', color: '#212529' }}>
                    Customer Details
                </h2>
                <div style={{ width: '100px' }}></div>
            </div>

            {loading ? (
                <ScheltonPageLoading />
            ) : (
                <div className="row g-4">
                    {/* Customer Information Card */}
                    <div className="col-12 col-lg-4">
                        <SectionCard 
                            title="Customer Information" 
                            color="primary"
                            icon={
                                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                                    <circle cx="12" cy="7" r="4"/>
                                </svg>
                            }
                        >
                            <InfoItem 
                                label="Full Name" 
                                value={currentUser?.name}
                                icon={
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                                        <circle cx="12" cy="7" r="4"/>
                                    </svg>
                                }
                            />
                            <InfoItem 
                                label="Email Address" 
                                value={currentUser?.email}
                                icon={
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <rect x="2" y="4" width="20" height="16" rx="2"/>
                                        <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>
                                    </svg>
                                }
                            />
                            <InfoItem 
                                label="Phone Number" 
                                value={currentUser?.phone_number}
                                icon={
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>
                                    </svg>
                                }
                            />
                            <InfoItem 
                                label="Date of Birth" 
                                value={currentUser?.dob || "Not provided"}
                                icon={
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
                                        <line x1="16" y1="2" x2="16" y2="6"/>
                                        <line x1="8" y1="2" x2="8" y2="6"/>
                                        <line x1="3" y1="10" x2="21" y2="10"/>
                                    </svg>
                                }
                            />
                            <InfoItem 
                                label="Created At" 
                                value={currentUser?.created_at ? moment(currentUser?.created_at).format('DD MMM YYYY, HH:mm') : "N/A"}
                                icon={
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <circle cx="12" cy="12" r="10"/>
                                        <polyline points="12 6 12 12 16 14"/>
                                    </svg>
                                }
                            />
                        </SectionCard>
                    </div>

                    {/* Sender Address Card */}
                    <div className="col-12 col-lg-4">
                        <SectionCard 
                            title="Sender Address" 
                            color="success"
                            icon={
                                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
                                    <circle cx="12" cy="10" r="3"/>
                                </svg>
                            }
                        >
                            {currentUser?.sender_address ? (
                                <>
                                    <InfoItem label="Name" value={currentUser?.sender_address?.name} />
                                    <InfoItem label="Email" value={currentUser?.sender_address?.email} />
                                    <InfoItem label="Phone" value={currentUser?.sender_address?.mobile_number} />
                                    <InfoItem label="Street Address" value={currentUser?.sender_address?.street_name} />
                                    {currentUser?.sender_address?.street_name_2 && (
                                        <InfoItem label="Address Line 2" value={currentUser?.sender_address?.street_name_2} />
                                    )}
                                    {currentUser?.sender_address?.area && (
                                        <InfoItem label="Area" value={currentUser?.sender_address?.area} />
                                    )}
                                    <div className="row g-2">
                                        <div className="col-6">
                                            <InfoItem label="City" value={currentUser?.sender_address?.city} />
                                        </div>
                                        <div className="col-6">
                                            <InfoItem label="Postcode" value={currentUser?.sender_address?.postcode} />
                                        </div>
                                    </div>
                                    <InfoItem 
                                        label="State" 
                                        value={stateOptions?.find(item => item.value === currentUser?.sender_address?.state)?.label || currentUser?.sender_address?.state} 
                                    />
                                    <InfoItem 
                                        label="Country" 
                                        value={CountryOptions?.find(item => item.value === currentUser?.sender_address?.country)?.label || currentUser?.sender_address?.country} 
                                    />
                                </>
                            ) : (
                                <div className="text-center text-muted py-4">
                                    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" className="mb-2 opacity-50">
                                        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
                                        <circle cx="12" cy="10" r="3"/>
                                    </svg>
                                    <p className="mb-0">No sender address available</p>
                                </div>
                            )}
                        </SectionCard>
                    </div>

                    {/* Receiver Address Card */}
                    <div className="col-12 col-lg-4">
                        <SectionCard 
                            title="Receiver Address" 
                            color="info"
                            icon={
                                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
                                    <circle cx="12" cy="10" r="3"/>
                                </svg>
                            }
                        >
                            {currentUser?.receiver_address ? (
                                <>
                                    <InfoItem label="Name" value={currentUser?.receiver_address?.name} />
                                    <InfoItem label="Email" value={currentUser?.receiver_address?.email} />
                                    <InfoItem label="Phone" value={currentUser?.receiver_address?.mobile_number} />
                                    <InfoItem label="Street Address" value={currentUser?.receiver_address?.street_name} />
                                    {currentUser?.receiver_address?.street_name_2 && (
                                        <InfoItem label="Address Line 2" value={currentUser?.receiver_address?.street_name_2} />
                                    )}
                                    {currentUser?.receiver_address?.area && (
                                        <InfoItem label="Area" value={currentUser?.receiver_address?.area} />
                                    )}
                                    <div className="row g-2">
                                        <div className="col-6">
                                            <InfoItem label="City" value={currentUser?.receiver_address?.city} />
                                        </div>
                                        <div className="col-6">
                                            <InfoItem label="Postcode" value={currentUser?.receiver_address?.postcode} />
                                        </div>
                                    </div>
                                    <InfoItem 
                                        label="State" 
                                        value={receiverStateOptions?.find(item => item.value === currentUser?.receiver_address?.state)?.label || currentUser?.receiver_address?.state} 
                                    />
                                    <InfoItem 
                                        label="Country" 
                                        value={CountryOptions?.find(item => item.value === currentUser?.receiver_address?.country)?.label || currentUser?.receiver_address?.country} 
                                    />
                                </>
                            ) : (
                                <div className="text-center text-muted py-4">
                                    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" className="mb-2 opacity-50">
                                        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
                                        <circle cx="12" cy="10" r="3"/>
                                    </svg>
                                    <p className="mb-0">No receiver address available</p>
                                </div>
                            )}
                        </SectionCard>
                    </div>

                
                </div>
            )}
        </div>
    );
}

export default CustomerRequest