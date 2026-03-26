import { useState, useCallback, useEffect } from 'react';
import { toast } from 'react-toastify';
import { getUPSRatingAction, validateAddressAction } from '@/components/actions/UPSActions';

export const UPS_SERVICE_CODES = {
    // Domestic
    '01': 'UPS Next Day Air',
    '02': 'UPS 2nd Day Air',
    '03': 'UPS Ground',
    '12': 'UPS 3 Day Select',
    '13': 'UPS Next Day Air Saver',
    '14': 'UPS Next Day Air Early',
    '59': 'UPS 2nd Day Air A.M.',
    '75': 'UPS Heavy Goods',
    // International
    '07': 'UPS Worldwide Express',
    '08': 'UPS Worldwide Expedited',
    '11': 'UPS Standard',
    '54': 'UPS Worldwide Express Plus',
    '65': 'UPS Saver',
    '96': 'UPS Worldwide Express Freight',
    '71': 'UPS Worldwide Express Freight Midday',
};

/**
 * Maps full Malaysian state names to UPS-required StateProvinceCode short codes.
 */
const MY_UPS_STATE_CODES = {
    'Johor': 'JH',
    'Kedah': 'KD',
    'Kelantan': 'KN',
    'Melaka': 'ML',
    'Negeri Sembilan': 'NS',
    'Pahang': 'PH',
    'Pulau Pinang': 'PP',
    'Perak': 'PK',
    'Perlis': 'PL',
    'Selangor': 'SL',
    'Terengganu': 'TG',
    'Sabah': 'SB',
    'Sarawak': 'SK',
    'Kuala Lumpur': 'KL',
    'Labuan': 'LB',
    'Putrajaya': 'PJ',
};

/**
 * Converts a full Malaysian state name to its UPS StateProvinceCode.
 * Returns the mapped code, or the original value if not found.
 */
const getUPSStateCode = (state) => MY_UPS_STATE_CODES[state] || state || '';

/**
 * Builds the UPS Rate Request payload from formik values and branch data.
 * @param {object} values  - Formik values (receiver / ShipTo)
 * @param {object} branch  - Branch object (Shipper / ShipFrom)
 */
const buildRatePayload = (values, branch) => {
    const length = parseFloat(values.length) || 0;
    const width = parseFloat(values.width) || 0;
    const height = parseFloat(values.height) || 0;
    const parcelWeight = parseFloat(values.parcel_weight) || 0;

    const divisor = branch?.ups_divisor || 5000;
    const dimWeight = (length * width * height) / divisor;
    const rawWeight = Math.max(parcelWeight, dimWeight);
    let weightToPass;
    if (rawWeight > 0 && rawWeight <= 0.5) {
        weightToPass = '0.5';
    } else if (rawWeight > 0.5 && rawWeight <= 1) {
        weightToPass = '1.0';
    } else if (rawWeight > 1 && rawWeight <= 1.5) {
        weightToPass = '1.5';
    } else if (rawWeight > 1.5 && rawWeight <= 2) {
        weightToPass = '2.0';
    } else {
        weightToPass = Math.ceil(rawWeight).toFixed(1);
    }
    values.parcel_weight = weightToPass;


    return JSON.stringify({
        RateRequest: {
            Request: {
                RequestOption: 'Shop',
                TransactionReference: { CustomerContext: 'CustomerContext' },
            },
            CustomerClassification: {
                Code: '01',
                Description: 'Daily Rates',
            },
            Shipment: {
                PaymentDetails: {
                    ShipmentCharge: [
                        {
                            Type: '01',
                            BillShipper: {
                                AccountNumber: '',
                            },
                        },
                    ],
                },
                DeliveryTimeInformation: {
                    PackageBillType: '07'
                },
                ShipmentRatingOptions: {
                    NegotiatedRatesIndicator: 'Y'
                },
                Shipper: {
                    Name: branch?.name || 'NinjaVanHQ',
                    ShipperNumber: '',
                    Address: {
                        AddressLine: [branch?.business_address || branch?.address || ''],
                        City: branch?.city || '',
                        // StateProvinceCode: getUPSStateCode(branch?.state),
                        PostalCode: branch?.post_code || branch?.postcode || '',
                        CountryCode: branch?.country || 'MY',
                    },
                },
                ShipTo: {
                    Name: values.name || '',
                    Address: {
                        AddressLine: [values.street_name || '', values.street_name_2 || ''].filter(Boolean),
                        City: values.city || '',
                        // StateProvinceCode: getUPSStateCode(values.state),
                        PostalCode: values.postcode || '',
                        CountryCode: values.country || 'MY',
                    },
                },
                ShipFrom: {
                    Name: branch?.name || 'NinjaVanHQ',
                    Address: {
                        AddressLine: [branch?.business_address || branch?.address || ''],
                        City: branch?.city || '',
                        // StateProvinceCode: getUPSStateCode(branch?.state),
                        PostalCode: branch?.post_code || branch?.postcode || '',
                        CountryCode: branch?.country || 'MY',
                    },
                },
                NumOfPieces: '1',
                Package: {
                    PackagingType: { Code: '02', Description: 'Packaging' },
                    Dimensions: {
                        UnitOfMeasurement: { Code: 'CM', Description: 'Centimeters' },
                        Length: values.length ? String(values.length) : '1',
                        Width: values.width ? String(values.width) : '1',
                        Height: values.height ? String(values.height) : '1',
                    },
                    PackageWeight: {
                        UnitOfMeasurement: { Code: 'KGS', Description: 'Kilograms' },
                        Weight: weightToPass > 0 ? String(weightToPass) : '1',
                    },
                    ...(values.cold_chain_enabled == 1 ||
                        values.cold_chain_enabled === true ||
                        values.cold_chain_enabled === '1'
                        ? {
                            // TODO: Uncomment when UPS account is eligible for Dry Ice shipping
                            /*
                            PackageServiceOptions: {
                                DryIce: {
                                    RegulationSet: 'CFR',
                                    DryIceWeight: {
                                        UnitOfMeasurement: {
                                            Code: '01',
                                            Description: 'LBS',
                                        },
                                        Weight: weightToPass > 0 ? String(weightToPass) : '1',
                                    },
                                    AuditRequired: '',
                                },
                            },
                            */
                        }
                        : {}),
                },
            },
        },
    });
}

/**
 * Builds the UPS Address Validation payload from real receiver address (formik values).
 */
const buildValidationPayload = (values) => JSON.stringify({
    XAVRequest: {
        AddressKeyFormat: {
            ConsigneeName: values.name || '',
            AddressLine: [values.street_name || '', values.street_name_2 || ''].filter(Boolean),
            PoliticalDivision2: values.city || '',
            PoliticalDivision1: getUPSStateCode(values.state),
            PostcodePrimaryLow: values.postcode || '',
            CountryCode: values.country || 'MY',
        },
    },
});

/**
 * useUPSRating — manages UPS rate fetching, state, and auto-selection.
 *
 * @param {object} formik  - Formik instance from the parent form
 * @param {object} branch  - Branch object used as Shipper / ShipFrom
 * @returns {{
 *   upsRates: Array,
 *   selectedUpsRate: object|null,
 *   isUpsLoading: boolean,
 *   setSelectedUpsRate: Function,
 *   handleFetchUPSRating: Function,
 * }}
 */
export const useUPSRating = (formik, branch) => {
    const [upsRates, setUpsRates] = useState([]);
    const [selectedUpsRate, setSelectedUpsRate] = useState(null);
    const [isUpsLoading, setIsUpsLoading] = useState(false);

    // Clear rates when the user switches away from UPS
    useEffect(() => {
        if (formik.values.service_provider !== 'UPS') {
            setUpsRates([]);
            setSelectedUpsRate(null);
        }
    }, [formik.values.service_provider]);

    // Clear rates when any address or package detail changes (rates are no longer valid)
    useEffect(() => {
        setUpsRates([]);
        setSelectedUpsRate(null);
    }, [
        formik.values.street_name,
        formik.values.street_name_2,
        formik.values.city,
        formik.values.state,
        formik.values.postcode,
        formik.values.country,
        formik.values.length,
        formik.values.width,
        formik.values.height,
        formik.values.parcel_weight,
        formik.values.cold_chain_enabled,
    ]);

    const handleFetchUPSRating = useCallback(async () => {
        // Validate form first
        const errors = await formik.validateForm();
        if (Object.keys(errors).length > 0) {
            const touched = Object.keys(errors).reduce((acc, key) => ({ ...acc, [key]: true }), {});
            formik.setTouched(touched);
            toast.error('Please fill in all required fields.');
            return;
        }

        setIsUpsLoading(true);
        setUpsRates([]);
        setSelectedUpsRate(null);

        // validateAddressAction(buildValidationPayload(formik.values), (validationData, validationErr) => {
        //     if (validationErr || validationData?.error) {
        //         console.error('UPS Address Validation Error', validationErr || validationData);
        //         setIsUpsLoading(false);
        //         return;
        //     }

        //     if (validationData?.XAVResponse?.NoCandidatesIndicator) {
        //         toast.error('Address Invalid: No candidates found.');
        //         setIsUpsLoading(false);
        //         return;
        //     }


        // });
        const payload = buildRatePayload(formik.values, branch);
        getUPSRatingAction(payload, (data, err) => {
            setIsUpsLoading(false);
            const ratedShipments = data?.RateResponse?.RatedShipment;
            if (!ratedShipments) {
                console.error('UPS Rating Error', err || data);

                let errorMessage = 'Failed to fetch UPS rating.';
                const errorObj = err || data;
                const errorData = errorObj?.response?.data || errorObj;

                if (errorData?.details?.response?.errors?.[0]?.message) {
                    errorMessage = errorData.details.response.errors[0].message;
                } else if (errorData?.message) {
                    errorMessage = errorData.message;
                }

                toast.error(errorMessage);
                return;
            }

            const shipmentsArray = Array.isArray(ratedShipments) ? ratedShipments : [ratedShipments];
            const rates = shipmentsArray.map((shipment) => {
                const code = shipment?.Service?.Code;
                return {
                    code,
                    name: UPS_SERVICE_CODES[code] || `Service ${code}`,
                    currency: shipment?.TotalCharges?.CurrencyCode || 'USD',
                    amount: shipment?.TotalCharges?.MonetaryValue || '0.00',
                };
            });

            setUpsRates(rates);
            // Auto-select cheapest
            const cheapest = rates.reduce((min, r) =>
                parseFloat(r.amount) < parseFloat(min.amount) ? r : min, rates[0]);
            setSelectedUpsRate(cheapest);
        });
    }, [formik]);

    return { upsRates, selectedUpsRate, isUpsLoading, setSelectedUpsRate, handleFetchUPSRating };
};
