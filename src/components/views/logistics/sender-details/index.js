import Router, { useRouter } from 'next/router';
import React, { useEffect, useState, useRef, forwardRef, useImperativeHandle } from 'react'
import { useFormik } from "formik";
import * as yup from "yup";
import { createCustomerAddressAction, customerAddressSummaryAction, getCustomerAddressByPhoneAction } from '@/components/actions';
import { CountryOptions, getPhoneValidation } from '@/components/constants/AppConstant';
import Select from "react-select";
import { GetState } from 'react-country-state-city';
import { FormSkeleton, SkeletonStyles } from '@/components/common/Skeleton';
import { toast } from 'react-toastify';

const customStyles = {
    control: (styles) => ({
        ...styles,
        minHeight: '42px',
        borderColor: '#e5e5e5'
    }),
    menu: (styles) => ({
        ...styles,
        zIndex: 9999,
        position: 'absolute',
        top: '100%',
        left: 0,
        right: 0,
        marginTop: '4px',
        backgroundColor: 'white',
        border: '1px solid #e5e5e5',
        borderRadius: '4px',
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
        maxHeight: '200px',
        overflowY: 'auto'
    }),
    menuList: (styles) => ({
        ...styles,
        padding: '4px 0',
        maxHeight: '192px',
        overflowY: 'auto'
    }),
    option: (styles, { isFocused, isSelected }) => ({
        ...styles,
        padding: '8px 12px',
        cursor: 'pointer',
        color: isSelected ? 'white' : '#333',
        backgroundColor: isSelected ? '#D61B44' : isFocused ? '#e3f2fd' : 'white',
        border: 'none'
    }),
    placeholder: (styles) => ({
        ...styles,
        color: '#B3B4BA',
        fontSize: '14px'
    }),
    singleValue: (styles) => ({
        ...styles,
        color: '#333',
        fontSize: '14px'
    }),
    indicatorSeparator: (styles) => ({
        ...styles,
        backgroundColor: '#e5e5e5'
    }),
    dropdownIndicator: (styles) => ({
        ...styles,
        color: '#666'
    })
};

const createValidationSchema = (country) => {
    return yup.object().shape({
        mobile_number: yup.string()
            .required('Mobile Number is required'),
        name: yup.string().required('Name is  required '),
        email: yup.string().email('Invalid email'),
        street_name: yup.string().required("Address 1 is required"),
        postcode: yup.string().required("Post Code is required"),
        city: yup.string().required('City is  required '),
        state: yup.string().required('State is  required '),
        country: yup.string().required('Country is  required ')
    });
};

const SenderDetail = forwardRef(({ address, onSuccess }, ref) => {
    const router = useRouter();
    const categorySlug = router.query.category;
    const [loading, setLoading] = useState(true);
    const [shippingAddress, setShippingAddress] = useState({});
    const [isReadOnly, setIsReadOnly] = useState(false);
    const [stateOptions, setStateOptions] = useState([]);
    const stateOptionsRef = useRef([]);
    /** When set, suppress validation toast for this submit (API already showed message + setErrors). */
    const skipValidationToastForSubmitCountRef = useRef(null);
    const formik = useFormik({
        initialValues: {
            address_type: "shipping",
            mobile_number: shippingAddress ? shippingAddress.mobile_number : "",
            name: shippingAddress ? shippingAddress.name : "",
            email: shippingAddress && shippingAddress.email ? shippingAddress.email : "",
            area: shippingAddress ? shippingAddress.area : "",
            street_name: shippingAddress ? shippingAddress.street_name : "",
            street_name_2: shippingAddress ? shippingAddress.street_name_2 : "",
            postcode: shippingAddress ? shippingAddress.postcode : "",
            city: shippingAddress ? shippingAddress.city : "",
            state: shippingAddress ? shippingAddress.state : "",
            country: shippingAddress ? shippingAddress.country : "MY",
        },
        enableReinitialize: true,
        validationSchema: createValidationSchema(shippingAddress?.country || 'MY'),
        onSubmit: (values, actions) => {
            setLoading(true);
            let payload = values;
            actions.setSubmitting(true);
            createCustomerAddressAction(payload, (response, err) => {
                if (response) {
                    actions.setSubmitting(false);
                    setLoading(false);
                    if (typeof onSuccess === 'function') {
                        onSuccess();
                    }
                    // Router.push(`/logistics/menu/${categorySlug}/receiver-detail`);
                } else {
                    actions.setSubmitting(false);
                    setLoading(false);
                    if (err && err?.response?.data?.message) {
                        toast.error(err.response.data.message, {
                            toastId: 'order-form-api-error',
                            position: "top-right",
                            autoClose: 5000,
                            hideProgressBar: false,
                            closeOnClick: true,
                            pauseOnHover: true,
                        });
                    }
                    if (err && err?.response?.data?.error == "invalid_zip") {
                        skipValidationToastForSubmitCountRef.current = formik.submitCount;
                        formik.setErrors({ postcode: "Delivery not available for this ZIP code." })
                    }
                    if (err && err?.response?.data?.error == "invalid_weight") {
                        skipValidationToastForSubmitCountRef.current = formik.submitCount;
                        formik.setErrors({ postcode: "Delivery not available for this ZIP code." })
                    }
                    if (err && err?.response?.data?.error == "invalid_weight_and_invalid_weight") {
                        skipValidationToastForSubmitCountRef.current = formik.submitCount;
                        formik.setErrors({ postcode: "Delivery not available for this ZIP code." })
                    }
                    console.log(err);
                }
            });
            actions.setSubmitting(false);

        }
    });

    useEffect(() => {
        if (formik.submitCount > 0 && Object.keys(formik.errors || {}).length > 0) {
            if (skipValidationToastForSubmitCountRef.current === formik.submitCount) {
                return;
            }
            const fieldLabelMap = {
                mobile_number: 'Mobile Number',
                name: 'Name',
                email: 'Email',
                area: 'Area',
                street_name: 'Address 1',
                street_name_2: 'Address 2',
                postcode: 'Postcode',
                city: 'City',
                state: 'State',
                country: 'Country',
            };

            const fieldNames = Object.keys(formik.errors || {}).map((key) => {
                if (fieldLabelMap[key]) return fieldLabelMap[key];
                return key
                    .replace(/_/g, ' ')
                    .replace(/\b\w/g, (char) => char.toUpperCase());
            });

            toast.error(`Please fix: ${fieldNames.join(', ')}`, {
                toastId: 'order-form-validation-error',
                position: "top-right",
                autoClose: 5000,
                hideProgressBar: false,
                closeOnClick: true,
                pauseOnHover: true,
            });
        }
    }, [formik.submitCount, formik.errors]);

    useImperativeHandle(ref, () => ({
        validate: async () => {
            const errors = await formik.validateForm();
            const touchedFields = Object.keys(errors).reduce((acc, key) => {
                acc[key] = true;
                return acc;
            }, {});
            formik.setTouched(touchedFields, true);
            return {
                isValid: Object.keys(errors).length === 0,
                errors,
            };
        },
        submit: () => {
            // Trigger Formik submit from parent
            formik.handleSubmit();
        }
    }));
    useEffect(() => {
        console.log('address', address);
        setLoading(true);
        if (address) {
            setShippingAddress(address);
        } else {
            setShippingAddress(null);
        }
        setLoading(false);
    }, [address]);


    const triggerApiCall = (pastedValue) => {
        setLoading(true);
        let payload = {
            phone_number: pastedValue,
            address_type: "shipping"
        }
        getCustomerAddressByPhoneAction(payload, (response, err) => {
            if (response) {
                if (response.data) {
                    setShippingAddress(response.data);
                    formik.setFieldValue("mobile_number", pastedValue);
                    setLoading(false);
                } else {
                    formik.setFieldValue("mobile_number", pastedValue);
                    formik.setFieldValue("name", "");
                    formik.setFieldValue("email", "");
                    formik.setFieldValue("area", "");
                    formik.setFieldValue("street_name", "");
                    formik.setFieldValue("street_name_2", "");
                    formik.setFieldValue("postcode", "");
                    formik.setFieldValue("city", "");
                    formik.setFieldValue("state", "");
                    formik.setFieldValue("country", "");
                    setLoading(false);

                }
            } else {
                console.log(err);
                setLoading(false);
            }
        });
    }

    const handlePhoneNumberPaste = (event, type) => {
        const country = formik.values.country || 'MY';
        const phoneRules = getPhoneValidation(country);
        const minLength = phoneRules.min;

        if (type == "blur") {
            let pastedValue = event.target.value.replace(/[^0-9+]/g, '');

            // Only add + if it was present in the original input
            if (event.target.value.includes('+')) {
                pastedValue = pastedValue.replace(/\+/g, '');
                pastedValue = '+' + pastedValue;
            }

            if (pastedValue.length >= minLength) { // Dynamic minimum length based on country
                triggerApiCall(pastedValue);
            }
        } else {
            let pastedValue = event.clipboardData.getData("Text").replace(/[^0-9+]/g, '');

            // Only add + if it was present in the pasted text
            if (event.clipboardData.getData("Text").includes('+')) {
                pastedValue = pastedValue.replace(/\+/g, '');
                pastedValue = '+' + pastedValue;
            }

            if (pastedValue.length >= minLength) { // Dynamic minimum length based on country
                triggerApiCall(pastedValue);
            }
        }
    };

    const normalizeSmartPastePhone = (value = '') => {
        const cleaned = value.replace(/[^0-9+]/g, '').trim();
        if (!cleaned) return '';
    
        if (cleaned.startsWith('+')) {
            return '+' + cleaned.slice(1).replace(/\+/g, '');
        }
    
        return cleaned.replace(/\+/g, '');
    };

    const parseSmartPasteAddressText = (rawText = '') => {
        const lines = rawText
            .split(/\r?\n/)
            .map((line) => line.trim())
            .filter(Boolean);

        const labelMap = {
            name: ['name', 'sender name'],
            mobile_number: ['mobile number', 'mobile', 'phone number', 'phone', 'contact number', 'contact'],
            email: ['email', 'email address'],
            street_name: ['address', 'street', 'street name', 'address line 1', 'address1'],
            city: ['city', 'town', 'district'],
            postcode: ['postcode', 'postal code', 'zip', 'zip code', 'post code'],
            state: ['state', 'province', 'region'],
            country: ['country', 'country code']
        };

        const getFieldByLabel = (label = '') => {
            const normalizedLabel = label.toLowerCase().replace(/\s+/g, ' ').trim();
            return Object.keys(labelMap).find((field) =>
                labelMap[field].includes(normalizedLabel)
            );
        };

        const parsed = {};
        const isLikelyEmail = (value = '') =>
            /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());

        const getCountryCode = (raw = '') => {
            const normalized = (raw || '').toLowerCase().replace(/[^a-z0-9]/g, '').trim();
            if (!normalized) return null;
            const found = CountryOptions.find(
                c => c.label.toLowerCase().replace(/[^a-z0-9]/g, '') === normalized ||
                     c.value.toLowerCase() === normalized
            );
            return found ? found.value : null;
        };

        const parseCityStateZipLine = (value = '', countryCode = null) => {
            const cityStateZip = value || '';
            const location = {};
            let zipMatch = null;

            if (countryCode === 'IN') zipMatch = cityStateZip.match(/(\d{6})$/);
            else if (countryCode === 'MY') zipMatch = cityStateZip.match(/(\d{5})$/);
            else if (countryCode === 'SG') zipMatch = cityStateZip.match(/(\d{6})$/);
            else if (countryCode === 'AE') zipMatch = cityStateZip.match(/(\d{5})$/);
            else if (countryCode === 'GB') zipMatch = cityStateZip.match(/([A-Za-z0-9]{5,8})$/);
            else if (countryCode === 'AU') zipMatch = cityStateZip.match(/(\d{4})$/);
            else if (countryCode === 'US') zipMatch = cityStateZip.match(/(\d{5})$/);
            else zipMatch = cityStateZip.match(/([A-Za-z0-9]{4,8})$/) || cityStateZip.match(/(\d{4,6})$/);

            if (zipMatch) {
                location.postcode = zipMatch[1];
                const cityStatePart = cityStateZip.replace(zipMatch[1], '').trim().replace(/\s*,\s*$/, '');
                const parts = cityStatePart.split(',');

                if (parts.length >= 2) {
                    location.city = parts[0].trim();
                    location.state = parts.slice(1).join(',').trim();
                } else {
                    location.city = cityStatePart;
                }
            } else {
                location.city = cityStateZip;
            }

            return location;
        };

        // ---------- LABEL FORMAT ----------
        for (let index = 0; index < lines.length; index += 1) {
            const currentLine = lines[index];
            const colonMatch = currentLine.match(/^([^:]+):\s*(.*)$/);

            if (colonMatch) {
                const field = getFieldByLabel(colonMatch[1]);
                if (field) {
                    parsed[field] = colonMatch[2]?.trim() || '';
                }
                continue;
            }

            const field = getFieldByLabel(currentLine);
            if (!field) continue;

            const nextLine = lines[index + 1] || '';
            if (nextLine) {
                parsed[field] = nextLine.trim();
                index += 1;
            }
        }

        // ---------- NAME + PHONE + EMAIL + ADDRESS FORMAT ----------
        // Name
        // Phone
        // Email
        // Address line
        // City, State Postcode
        // Country
        if (!Object.keys(parsed).length && lines.length >= 6 && isLikelyEmail(lines[2])) {
            parsed.name = lines[0] || '';
            const phone = normalizeSmartPastePhone(lines[1]);
            if (phone.length >= 7) {
                parsed.mobile_number = phone;
            }
            parsed.email = lines[2] || '';
            parsed.street_name = lines[3] || '';

            const countryCode = getCountryCode(lines[5]);
            Object.assign(parsed, parseCityStateZipLine(lines[4] || '', countryCode));

            if (lines[5]) {
                parsed.country = countryCode || lines[5];
            }
        }

        // ---------- WHATSAPP FORMAT ----------
        // Name
        // Phone
        // Address line
        // City State Postcode
        // Country
        if (!Object.keys(parsed).length && lines.length >= 4) {
            parsed.name = lines[0] || '';

            const phone = normalizeSmartPastePhone(lines[1]);
            if (phone.length >= 7) {
                parsed.mobile_number = phone;
            }
    
            parsed.street_name = lines[2] || '';
    
            const countryCode = getCountryCode(lines[4]);
            Object.assign(parsed, parseCityStateZipLine(lines[3] || '', countryCode));

            if (lines[4]) {
                parsed.country = countryCode || lines[4];
            }
        }

        // ---------- FULL FALLBACK ----------
        if (!Object.keys(parsed).length && lines.length >= 7) {
            const hasEmailLine = isLikelyEmail(lines[2] || '');
            const addressStartIndex = hasEmailLine ? 3 : 2;
            parsed.name = lines[0] || '';
            parsed.mobile_number = normalizeSmartPastePhone(lines[1] || '');
            if (hasEmailLine) {
                parsed.email = lines[2] || '';
            }
            parsed.street_name = lines.slice(addressStartIndex, lines.length - 4).join(', ') || '';
            parsed.city = lines[lines.length - 4] || '';
            parsed.state = lines[lines.length - 3] || '';
            parsed.postcode = lines[lines.length - 2] || '';
            parsed.country = lines[lines.length - 1] || '';
        }

        // ---------- Normalize phone ----------
        if (parsed.mobile_number) {
            parsed.mobile_number = normalizeSmartPastePhone(parsed.mobile_number);
        }

        const normalizeCompareValue = (value = '') =>
            value.toLowerCase().replace(/[^a-z0-9]/g, '').trim();

        // ---------- Convert country name -> country code ----------
        if (parsed.country) {
            const normalizedCountry = normalizeCompareValue(parsed.country);
            const matchedCountry = CountryOptions.find(
                c =>
                    normalizeCompareValue(c.label) === normalizedCountry ||
                    normalizeCompareValue(c.value) === normalizedCountry
            );

            if (matchedCountry) {
                parsed.country = matchedCountry.value;
            }
        }

        return parsed;
    };

    const normalizeStateForMatch = (value = '') =>
        value
            .toLowerCase()
            .replace(/[_\s-]+/g, '')
            .replace(/[^a-z0-9]/g, '')
            .trim();

    const resolveSmartPasteStateValue = (state = '') => {
        if (!state) return '';
        if (!stateOptionsRef.current?.length) return state;

        const normalizedState = normalizeStateForMatch(state);
        const matchedState = stateOptionsRef.current.find((option) =>
            normalizeStateForMatch(option.value) === normalizedState ||
            normalizeStateForMatch(option.label) === normalizedState
        );

        return matchedState?.value || state;
    };

    const applySmartPasteStateWithRetry = (rawState = '', attempt = 0) => {
        if (!rawState) return;

        const resolvedState = resolveSmartPasteStateValue(rawState);
        const hasLoadedStateOptions = stateOptionsRef.current.length > 0;
        const maxAttemptsReached = attempt >= 8;

        if (resolvedState !== rawState || hasLoadedStateOptions || maxAttemptsReached) {
            formik.setFieldValue('state', resolvedState);
            return;
        }

        setTimeout(() => applySmartPasteStateWithRetry(rawState, attempt + 1), 200);
    };

    const handleSmartPasteAddress = async () => {

        try {
            if (isReadOnly) return;

            if (!navigator?.clipboard?.readText) {
                toast.error('Clipboard is not supported in this browser.');
                return;
            }

            const clipboardText = await navigator.clipboard.readText();

            if (!clipboardText || !clipboardText.trim()) {
                toast.error('Clipboard is empty. Please copy the address first.');
                return;
            }

            const parsedValues = parseSmartPasteAddressText(clipboardText);

            // ------------------------------
            // VALIDATION
            // ------------------------------
            if (!parsedValues.name) {
                toast.error('Name not found in copied text.');
                return;
            }

            if (!parsedValues.mobile_number) {
                toast.error('Mobile number not detected.');
                return;
            }

            if (!parsedValues.street_name) {
                toast.error('Address not detected.');
                return;
            }

            if (!parsedValues.city) {
                toast.error('City not detected.');
                return;
            }

            if (!parsedValues.postcode) {
                toast.error('Postcode not detected.');
                return;
            }

            if (!parsedValues.country) {
                toast.error('Country not detected. Please copy full address including country.');
                return;
            }

            // ------------------------------
            // APPLY VALUES
            // ------------------------------
            formik.setFieldValue('name', parsedValues.name);
            formik.setFieldValue('mobile_number', parsedValues.mobile_number);

            if (parsedValues.email) {
                formik.setFieldValue('email', parsedValues.email);
            }

            formik.setFieldValue('street_name', parsedValues.street_name);
            formik.setFieldValue('city', parsedValues.city);
            formik.setFieldValue('postcode', parsedValues.postcode);
            formik.setFieldValue('country', parsedValues.country);

            // State is resolved after state options are available.
            setTimeout(() => {
                applySmartPasteStateWithRetry(parsedValues.state);
            }, 150);

            toast.success('Address pasted successfully.');

        } catch (error) {
            console.error(error);
            toast.error('Something went wrong while pasting the address.');
        }
    };

    useEffect(() => {
        stateOptionsRef.current = stateOptions;
    }, [stateOptions]);

    useEffect(() => {
        if (!formik.values?.country) {
            return;
        }

        const option = CountryOptions.find(item => item.value === formik.values.country);
        if (!option?.id) {
            setStateOptions([]);
            return;
        }

        setLoading(true);
        GetState(parseInt(option.id))
            .then((result) => {
                const states = result.map((item) => {
                    return {
                        value: item.name,
                        label: item.name
                    };
                });

                if (states.length > 0) {
                    setStateOptions(states);
                } else if (formik.values.country == 'JP') {
                    setStateOptions([ // Japan - Based on seeder regions
                        { value: "hokkaido_region", label: "HOKKAIDO REGION" },
                        { value: "tohoku_region", label: "TOHOKU REGION" },
                        { value: "kanto_region", label: "KANTO REGION" },
                        { value: "chubu_region", label: "CHUBU REGION" },
                        { value: "kansai_region", label: "KANSAI REGION" },
                        { value: "chugoku_region", label: "CHUGOKU REGION" },
                        { value: "shikoku_region", label: "SHIKOKU REGION" },
                        { value: "kyushu_region", label: "KYUSHU REGION" },
                        { value: "okinawa_region", label: "OKINAWA REGION" },
                        { value: "izu_islands", label: "IZU ISLANDS" },
                        { value: "ogasawara_islands", label: "OGASAWARA ISLANDS" },
                    ]);
                } else if (formik.values.country == 'MO') {
                    setStateOptions([ // Macau - Based on seeder regions
                        { value: "macau", label: "MACAU" }
                    ]);
                } else {
                    setStateOptions([]);
                }
            })
            .catch(() => {
                setStateOptions([]);
            })
            .finally(() => {
                setLoading(false);
            });
    }, [formik.values.country]);

    // Update validation schema when country changes
    useEffect(() => {
        if (formik.values.country) {
            const newSchema = createValidationSchema(formik.values.country);
            formik.setFieldValue('validationSchema', newSchema);
        }
    }, [formik.values.country]);

    return (
        <div style={{
            // height: 'calc(100vh - 100px)', 
            overflow: 'visible',
            position: 'relative',
            width: '100%'
        }}>
            <div style={{
                // height: 'calc(100% - 60px)', 
                overflow: 'visible',
                width: '100%',
                paddingRight: '17px', // Compensate for scrollbar width
                boxSizing: 'content-box'
            }}>
                <style>{SkeletonStyles}</style>
                <form onSubmit={formik.handleSubmit}>
                    {loading ? <FormSkeleton /> : <div className='row p-4'>
                        <div>
                            <div className="border rounded-3 p-4">
                                <div className='d-flex align-items-center justify-content-between mb-4'>
                                    <p className='fs-20 fw-bold mb-0'>Sender Details</p>
                                    <button
                                        type="button"
                                        className='btn btn-outline-primary btn-sm p-2 px-3 fw-semibold'
                                        onClick={handleSmartPasteAddress}
                                        disabled={isReadOnly}
                                    >
                                        Smart Paste
                                    </button>
                                </div>


                                {/* Mobile + Email */}
                                <div className="mb-3 row g-3">
                                    <div className="col-md-6">
                                        <div className="row g-2">
                                            <label className="col-4 col-form-label fs-16">Mobile</label>
                                            <div className="col-8">
                                                <input
                                                    readOnly={isReadOnly}
                                                    type="text"
                                                    name="mobile_number"
                                                    value={formik.values.mobile_number}
                                                    onPaste={(e) => handlePhoneNumberPaste(e, "paste")}
                                                    onBlur={(e) => handlePhoneNumberPaste(e, "blur")}
                                                    className={`form-control p-2 ${formik.errors.mobile_number && formik.touched.mobile_number && "error"}`}
                                                    id="mobile_number"
                                                    placeholder="Enter phone number"
                                                    onChange={(e) => {
                                                        let value = e.target.value.replace(/[^0-9+]/g, '');
                                                        if (e.target.value.includes('+')) {
                                                            value = value.replace(/\+/g, '');
                                                            value = '+' + value;
                                                        }
                                                        formik.setFieldValue('mobile_number', value);
                                                    }}
                                                />
                                                {formik.errors.mobile_number && formik.touched.mobile_number && (
                                                    <p className="text-danger">{formik.errors.mobile_number}</p>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="col-md-6">
                                        <div className='row g-2'>
                                            <label htmlFor="email" className="col-4 col-form-label fs-16">Email</label>
                                            <div className="col-8">
                                                <input readOnly={isReadOnly} type="email" name="email" value={formik.values.email} className={`form-control p-2 ${formik.errors.email && formik.touched.email && "error"}`} id="email" placeholder="Enter email" onChange={formik.handleChange} />
                                                {formik.errors.email && formik.touched.email && (
                                                    <p className="text-danger">{formik.errors.email}</p>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Name - full row */}
                                <div className="mb-3 row g-3">
                                    <div className="col-12">
                                        <div className="row g-2">
                                            <label htmlFor="name" className="col-2 col-form-label fs-16">Name</label>
                                            <div className="col-10">
                                                <input readOnly={isReadOnly} type="text" name="name" value={formik.values.name} className={`form-control p-2 ${formik.errors.name && formik.touched.name && "error"}`} id="name" placeholder="Enter name" onChange={formik.handleChange} />
                                                {formik.errors.name && formik.touched.name && (
                                                    <p className="text-danger">{formik.errors.name}</p>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Address - single field */}
                                <div className="mb-3 row g-3">
                                    <div className="col-12">
                                        <div className="row g-2">
                                            <label htmlFor="street_name" className="col-2 col-form-label fs-16">Address</label>
                                            <div className="col-10">
                                                <input readOnly={isReadOnly} type="text" name="street_name" value={formik.values.street_name} className={`form-control p-2 ${formik.errors.street_name && formik.touched.street_name && "error"}`} id="street_name" placeholder="Enter address, starting with unit number, block, building etc." onChange={formik.handleChange} />
                                                {formik.errors.street_name && formik.touched.street_name && (
                                                    <p className="text-danger">{formik.errors.street_name}</p>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* City + Postcode */}
                                <div className="mb-3 row g-3">
                                    <div className='col-md-6'>
                                        <div className='row g-2'>
                                            <label className="col-4 col-form-label fs-16">City</label>
                                            <div className="col-8">
                                                <input readOnly={isReadOnly} type="text" name="city" value={formik.values.city} className={`form-control p-2 ${formik.errors.city && formik.touched.city && "error"}`} id="city" placeholder="City" onChange={formik.handleChange} />
                                                {formik.errors.city && formik.touched.city && (
                                                    <p className="text-danger">{formik.errors.city}</p>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                    <div className='col-md-6'>
                                        <div className='row g-2'>
                                            <label className="col-4 col-form-label fs-16">Postcode</label>
                                            <div className="col-8">
                                                <input readOnly={isReadOnly} type="text" name="postcode" value={formik.values.postcode} className={`form-control p-2 ${formik.errors.postcode && formik.touched.postcode && "error"}`} id="postcode" placeholder="Postcode" onChange={formik.handleChange} />
                                                {formik.errors.postcode && formik.touched.postcode && (
                                                    <p className="text-danger">{formik.errors.postcode}</p>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Country + State */}
                                <div className="mb-3 row g-3">
                                    <div className='col-md-6'>
                                        <div className='row g-2'>
                                            <label className="col-4 col-form-label fs-16">Country</label>
                                            <div className="col-8">
                                                <Select
                                                    type="text"
                                                    styles={customStyles}
                                                    isDisabled={isReadOnly}
                                                    name="country"
                                                    className={`w-100 ${formik.errors.country && formik.touched.country && "error"}`}
                                                    classNamePrefix="select"
                                                    id="country"
                                                    placeholder="Select country"
                                                    value={CountryOptions.find(e => e.value == formik?.values?.country)}
                                                    onChange={(e) => { formik.setFieldValue('country', e.value) }}
                                                    options={CountryOptions}
                                                    menuPortalTarget={document.body}
                                                    menuPosition="fixed"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                    <div className="col-md-6">
                                        <div className='row g-2'>
                                            <label className="col-4 col-form-label fs-16">State</label>
                                            <div className="col-8">
                                                <Select
                                                    type="text"
                                                    styles={customStyles}
                                                    isDisabled={isReadOnly}
                                                    name="state"
                                                    className={`w-100 ${formik.errors.state && formik.touched.state && "error"}`}
                                                    classNamePrefix="select"
                                                    id="state"
                                                    placeholder="Select state"
                                                    value={stateOptions.find(e => e.value == formik?.values?.state)}
                                                    onChange={(e) => { formik.setFieldValue('state', e.value) }}
                                                    options={stateOptions}
                                                    menuPortalTarget={document.body}
                                                    menuPosition="fixed"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>}
                </form>
            </div>
        </div>
    )
});

export default SenderDetail;
