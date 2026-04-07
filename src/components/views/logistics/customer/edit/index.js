import moment from 'moment';
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { ViewLogisticsCustomerAction } from '@/components/actions';
import { CountryOptions } from '@/components/constants/AppConstant';
import ScheltonPageLoading from '@/components/loaders/ScheltonPageLoading';
import { GetState } from 'react-country-state-city';

function formatAddressLines(addr) {
    if (!addr) return '';
    const parts = [addr.street_name, addr.street_name_2, addr.area].filter(Boolean);
    return parts.join(', ') || '';
}

function formatDob(dob) {
    if (!dob) return '—';
    const m = moment(dob);
    return m.isValid() ? m.format('D MMMM YYYY') : String(dob);
}

function ReadField({ label, value, className = '' }) {
    return (
        <div className={`lcv-field ${className}`}>
            <label className="lcv-label">{label}</label>
            <input type="text" className="lcv-input" readOnly value={value ?? ''} />
        </div>
    );
}

function ReadSelect({ label, displayValue }) {
    const v = displayValue || '—';
    return (
        <div className="lcv-field">
            <label className="lcv-label">{label}</label>
            <select className="lcv-select" disabled value={v}>
                <option value={v}>{v}</option>
            </select>
        </div>
    );
}

const CustomerRequest = () => {
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [currentUser, setCurrentUser] = useState(null);
    const [stateOptions, setStateOptions] = useState([]);
    const [receiverStateOptions, setReceiverStateOptions] = useState([]);
    const id = router?.query?.id;

    const loadData = (customerId) => {
        setLoading(true);
        ViewLogisticsCustomerAction(customerId, (response, err) => {
            if (response) {
                setCurrentUser(response?.data);
            } else {
                console.log(err);
            }
            setLoading(false);
        });
    };

    useEffect(() => {
        if (!router.isReady) return;
        if (!id) {
            setLoading(false);
            return;
        }
        loadData(id);
    }, [router.isReady, id]);

    useEffect(() => {
        if (currentUser?.sender_address?.country) {
            const option = CountryOptions.find(
                (item) => item.value === currentUser.sender_address.country
            );
            if (option?.id) {
                GetState(parseInt(option.id, 10)).then((result) => {
                    setStateOptions(
                        result.map((item) => ({
                            value: item.name,
                            label: item.name,
                        }))
                    );
                });
            }
        }
    }, [currentUser?.sender_address?.country]);

    useEffect(() => {
        if (currentUser?.receiver_address?.country) {
            const option = CountryOptions.find(
                (item) => item.value === currentUser.receiver_address.country
            );
            if (option?.id) {
                GetState(parseInt(option.id, 10)).then((result) => {
                    setReceiverStateOptions(
                        result.map((item) => ({
                            value: item.name,
                            label: item.name,
                        }))
                    );
                });
            }
        }
    }, [currentUser?.receiver_address?.country]);

    const sender = currentUser?.sender_address;
    const receiver = currentUser?.receiver_address;

    const senderStateLabel =
        stateOptions?.find((item) => item.value === sender?.state)?.label || sender?.state || '—';
    const senderCountryLabel =
        CountryOptions?.find((item) => item.value === sender?.country)?.label ||
        sender?.country ||
        '—';

    const receiverStateLabel =
        receiverStateOptions?.find((item) => item.value === receiver?.state)?.label ||
        receiver?.state ||
        '—';
    const receiverCountryLabel =
        CountryOptions?.find((item) => item.value === receiver?.country)?.label ||
        receiver?.country ||
        '—';

    const createdOn = currentUser?.created_at
        ? moment(currentUser.created_at).format('D MMMM YYYY')
        : '—';

    return (
        <div className="logistics-customer-view-page">
            <div className="lcv-shell">
                {loading ? (
                    <ScheltonPageLoading />
                ) : (
                    <div className="lcv-card">
                        <div className="lcv-title-line">
                            <button
                                type="button"
                                className="lcv-back"
                                onClick={() => router.back()}
                                aria-label="Back"
                            >
                                <i className="bi bi-arrow-left" aria-hidden="true" />
                            </button>
                            <h1 className="lcv-page-title">Customer Details</h1>
                        </div>

                        <div className="lcv-tab-row">
                            <h2 className="lcv-tab">Customer Information</h2>
                            <span className="lcv-created-on">Created On: {createdOn}</span>
                        </div>

                        <div className="row g-3 lcv-info-grid">
                            <div className="col-12 col-md-6 col-xl-3">
                                <ReadField label="Full Name" value={currentUser?.name} />
                            </div>
                            <div className="col-12 col-md-6 col-xl-3">
                                <ReadField label="Email Address" value={currentUser?.email} />
                            </div>
                            <div className="col-12 col-md-6 col-xl-3">
                                <ReadField label="Phone Number" value={currentUser?.phone_number} />
                            </div>
                            <div className="col-12 col-md-6 col-xl-3">
                                <ReadField
                                    label="Date of Birth"
                                    value={formatDob(currentUser?.dob)}
                                />
                            </div>
                        </div>

                        <div className="row g-4 align-items-stretch">
                            <div className="col-12 col-lg-6">
                                <div className="lcv-address-box">
                                    <div className="lcv-subhead lcv-subhead--sender">Sender Details</div>
                                    <div className="lcv-address-inner">
                                        {sender ? (
                                            <div className="row g-3">
                                                <div className="col-12 col-md-6">
                                                    <ReadField label="Full Name" value={sender.name} />
                                                </div>
                                                <div className="col-12 col-md-6">
                                                    <ReadField
                                                        label="Email Address"
                                                        value={sender.email}
                                                    />
                                                </div>
                                                <div className="col-12 col-md-6">
                                                    <ReadField
                                                        label="Phone Number"
                                                        value={sender.mobile_number}
                                                    />
                                                </div>
                                                <div className="col-12">
                                                    <ReadField
                                                        label="Address"
                                                        value={formatAddressLines(sender)}
                                                    />
                                                </div>
                                                <div className="col-12 col-md-6">
                                                    <ReadField label="City" value={sender.city} />
                                                </div>
                                                <div className="col-12 col-md-6">
                                                    <ReadField label="Postcode" value={sender.postcode} />
                                                </div>
                                                <div className="col-12 col-md-6">
                                                    <ReadSelect label="State" displayValue={senderStateLabel} />
                                                </div>
                                                <div className="col-12 col-md-6">
                                                    <ReadSelect
                                                        label="Country"
                                                        displayValue={senderCountryLabel}
                                                    />
                                                </div>
                                            </div>
                                        ) : (
                                            <p className="text-muted mb-0 small">No sender address available</p>
                                        )}
                                    </div>
                                </div>
                            </div>

                            <div className="col-12 col-lg-6">
                                <div className="lcv-address-box">
                                    <div className="lcv-subhead lcv-subhead--receiver">
                                        Receiver Details
                                    </div>
                                    <div className="lcv-address-inner">
                                        {receiver ? (
                                            <div className="row g-3">
                                                <div className="col-12 col-md-6">
                                                    <ReadField label="Full Name" value={receiver.name} />
                                                </div>
                                                <div className="col-12 col-md-6">
                                                    <ReadField
                                                        label="Email Address"
                                                        value={receiver.email}
                                                    />
                                                </div>
                                                <div className="col-12 col-md-6">
                                                    <ReadField
                                                        label="Phone Number"
                                                        value={receiver.mobile_number}
                                                    />
                                                </div>
                                                <div className="col-12">
                                                    <ReadField
                                                        label="Address"
                                                        value={formatAddressLines(receiver)}
                                                    />
                                                </div>
                                                <div className="col-12 col-md-6">
                                                    <ReadField label="City" value={receiver.city} />
                                                </div>
                                                <div className="col-12 col-md-6">
                                                    <ReadField
                                                        label="Postcode"
                                                        value={receiver.postcode}
                                                    />
                                                </div>
                                                <div className="col-12 col-md-6">
                                                    <ReadSelect
                                                        label="State"
                                                        displayValue={receiverStateLabel}
                                                    />
                                                </div>
                                                <div className="col-12 col-md-6">
                                                    <ReadSelect
                                                        label="Country"
                                                        displayValue={receiverCountryLabel}
                                                    />
                                                </div>
                                            </div>
                                        ) : (
                                            <p className="text-muted mb-0 small">
                                                No receiver address available
                                            </p>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default CustomerRequest;
