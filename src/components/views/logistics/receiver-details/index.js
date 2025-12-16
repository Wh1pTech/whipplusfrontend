import Router, { useRouter } from 'next/router';
import React, { useEffect, useState, useRef, forwardRef, useImperativeHandle } from 'react'
import { useFormik } from "formik";
import * as yup from "yup";
import { createCustomerAddressAction, customerAddressSummaryAction, getCustomerAddressByPhoneAction, getPaymentMethods, SaveOrderAsDraftAction, updateActiveOrderAction } from '@/components/actions';
import { useSelector } from 'react-redux';
import { bankNameOptions, CountryOptions, getPhoneValidation } from '@/components/constants/AppConstant';
import Select from "react-select";
import { addNewOrderAction, payemntMethodsSelectAction } from '@/components/actions/OrderActions';
import { GetState } from "react-country-state-city";
import moment from 'moment';
import { FormSkeleton, SkeletonStyles } from '@/components/common/Skeleton';
import { toast } from 'react-toastify';
import DeclarationPopup from '@/components/modals/DeclarationPopup';
import { renderProductCategories } from '@/utils/productCategories';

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
    menuPortal: (styles) => ({
        ...styles,
        zIndex: 99999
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
        country: yup.string().required('Country is  required '),
        parcel_weight: yup.number()
            .typeError('Weight must be a number')
            .positive('Weight must be greater than zero')
            .required('Weight is  required '),
        cod_price: yup.number().when('delivery_type', {
            is: 1,
            then: () => yup.number()
                .typeError('Price must be a number')
                .positive('Price must be greater than zero')
                .required('Price is required')
        }),
        minimum_payable_amount: yup.string().when('delivery_type', {
            is: 1,
            then: () => yup.number()
                .typeError('Minimum Payable Amount must be a number')
                .positive('Minimum Payable Amount must be greater than zero')
                .required('Minimum Payable Amount is required')
        }),
        bank_name: yup.string().when('delivery_type', {
            is: 1,
            then: () => yup.string().required('Bank Name is required')
        }).nullable(),
        bank_account_number: yup.string().when('delivery_type', {
            is: 1,
            then: () => yup.string().required('Bank Account Number is required')
        }).nullable(),
        bank_account_name: yup.string().when('delivery_type', {
            is: 1,
            then: () => yup.string().required('Bank Account Name is required')
        }).nullable(),
        identification_number: yup.string().when('declaration_form', {
            is: 1,
            then: () => yup.string().required('Identification Number is required')
        }).nullable(),
        item_description: yup.string().when('declaration_form', {
            is: 1,
            then: () => yup.string().required('Item Description is required')
        }).nullable(),
        item_quantity: yup.number().typeError('Item Quantity must be a number').when('declaration_form', {
            is: 1,
            then: () => yup.number().required('Item Quantity is required').min(1, 'Quantity must be at least 1').typeError('Item Quantity must be a number')
        }).nullable(),
        item_price: yup.number().typeError('Item Price must be a number').when('declaration_form', {
            is: 1,
            then: () => yup.number().required('Item Price is required').min(1, 'Price must be at least 1').typeError('Item Price must be a number')
        }).nullable(),
        items: yup.mixed().when(['country', 'declaration_form'], {
            is: (country, declaration_form) => {
                return Boolean(declaration_form) && ['PH', 'SG'].includes(country);
            },
            then: () =>
                yup.array().of(
                    yup.object().shape({
                        item_name: yup.string().required('Item Name is required'),
                        quantity: yup.number().required('Quantity is required'),
                        value: yup.number().required('Value is required')
                    })
                ),
            otherwise: () => yup.mixed().nullable().notRequired(),
        }),
        ssm: yup.string().nullable(),
        ic: yup.string().nullable(),
        declaration_form: yup.number().nullable(),
        declaration_name: yup.string().when('declaration_form', {
            is: 1,
            then: () => yup.string().required('Declaration Name is required.'),
            otherwise: () => yup.string().nullable()
        }),
        product_item: yup.string().when('declaration_form', {
            is: 1,
            then: () => yup.string().required('Product Item is required.'),
            otherwise: () => yup.string().nullable()
        }),
        item_image_url: yup.string().nullable(),
        item_image: yup.mixed().when(['declaration_form', 'item_image_url'], {
            is: (declaration_form, item_image_url) => {
                console.log('Validation check - declaration_form:', declaration_form, 'item_image_url:', item_image_url, 'result:', declaration_form === 1 && !item_image_url);
                return declaration_form === 1 && !item_image_url;

            },
            then: () => yup.mixed().required('Item image is required.'),
            otherwise: () => yup.mixed().nullable()
        }),
    })
        .test('ssm-or-ic-if-cod', 'Either SSM or IC is required when COD is enabled', function (values) {
            const { delivery_type, ssm, ic } = values;
            if (delivery_type === 1) {
                if (!ssm && !ic) {
                    return this.createError({
                        message: 'Either SSM or IC is required when COD is enabled',
                        path: 'ssm'
                    });
                }
            }
            return true;
        })
        .test('item-image-required', 'Item image is required.', function (values) {
            const { declaration_form, item_image, item_image_url } = values;
            if (declaration_form === 1 && !item_image_url) {
                if (!item_image && !item_image_url) {
                    return this.createError({
                        path: 'item_image',
                        message: 'Item image is required.',
                    });
                }
            }
            return true;
        });
};

const ReceicerDetail = forwardRef(({ address, order, orders, onSuccess }, ref) => {
    const user = useSelector(state => state.data.user);
    const [isDraft, setIsDraft] = useState(false);
    const [loading, setLoading] = useState(true);
    const [receivingAddress, setReceivingAddress] = useState({});
    const [orderData, setOrderData] = useState({});
    const activeOrderData = useSelector(state => state.data.activeOrderData);
    const [stateOptions, setStateOptions] = useState([]);
    const [orderCount, setOrderCount] = useState(0);
    const [isAddOrder, setIsAddOrder] = useState(false);
    const [codRate, setCodRate] = useState(null);
    const today = moment().format('DD-MM-YYYY');
    var nextThreeDays = moment(today, "DD-MM-YYYY").add(3, 'days').format('YYYY-MM-DD');
    const [existingFiles, setExistingFiles] = useState({
        item_image_url: '',
        authorize_letter_url: '',
        authorize_letter_type: ''
    });
    const [showDeclarationPopup, setShowDeclarationPopup] = useState(false);
    const [declarationAgreed, setDeclarationAgreed] = useState(false);
    const lastProcessedAddress = useRef(null);

    // Function to validate postcode and auto-enable declaration form
    const validatePostcodeForDeclaration = (country, state) => {
        console.log('Validating for country:', country, 'state:', state);

        // For all countries except Malaysia (MY), enable declaration form
        if (country !== 'MY') {
            console.log('Non-Malaysia country, enabling declaration');
            return true;
        }

        // East Malaysia states that should show declaration form
        const eastMalasiyaStates = [
            'Sabah',
            'Sarawak',
            'Labuan'
        ];

        // Check if the state is in West Malaysia
        const isEestMalaysiaState = eastMalasiyaStates.includes(state);
        console.log('Is West Malaysia state:', isEestMalaysiaState, 'State:', state);
        // If it's a East Malaysia state, show declaration form
        if (isEestMalaysiaState) {
            console.log('East Malaysia state detected, enabling declaration');
            return true;
        }
        console.log('Declaration form disabled');
        return false;
    };

    const formik = useFormik({
        initialValues: {
            address_type: "receiving",
            mobile_number: receivingAddress && receivingAddress.mobile_number ? (receivingAddress.mobile_number || '') : '',
            name: receivingAddress && receivingAddress.name ? (receivingAddress.name || '') : '',
            email: receivingAddress && receivingAddress.email ? (receivingAddress.email || '') : '',
            area: receivingAddress && receivingAddress.area ? (receivingAddress.area || '') : '',
            street_name: receivingAddress && receivingAddress.street_name ? (receivingAddress.street_name || '') : '',
            street_name_2: receivingAddress && receivingAddress.street_name_2 ? (receivingAddress.street_name_2 || '') : '',
            postcode: receivingAddress && receivingAddress.postcode ? (receivingAddress.postcode || '') : '',
            city: receivingAddress && receivingAddress.city ? (receivingAddress.city || '') : '',
            state: receivingAddress && receivingAddress.state ? (receivingAddress.state || '') : '',
            country: receivingAddress && receivingAddress.country ? receivingAddress.country : 'MY',
            delivery_date: receivingAddress && receivingAddress.delivery_date ? receivingAddress.delivery_date : nextThreeDays,
            parcel_size: receivingAddress && receivingAddress.parcel_size ? (receivingAddress.parcel_size || '') : '',
            order_number: orderData && orderData.order_number ? (orderData.order_number || '') : '',
            parcel_description: receivingAddress && receivingAddress.parcel_description ? (receivingAddress.parcel_description || '') : '',
            parcel_weight: receivingAddress && receivingAddress.parcel_weight ? parseFloat(receivingAddress.parcel_weight) : '',
            delivery_type: receivingAddress && receivingAddress.delivery_type ? (receivingAddress.delivery_type === 1 || receivingAddress.delivery_type === "1" || receivingAddress.delivery_type === true) ? 1 : 0 : 0,
            instructions: receivingAddress && receivingAddress.instructions ? (receivingAddress.instructions || '') : '',
            is_dangerous: receivingAddress && receivingAddress.is_dangerous ? (receivingAddress.is_dangerous === 1 || receivingAddress.is_dangerous === "1" || receivingAddress.is_dangerous === true) ? 1 : 0 : 0,
            cod_price: receivingAddress && receivingAddress.cod_price ? receivingAddress.cod_price : 0,
            minimum_payable_amount: receivingAddress && receivingAddress.minimum_payable_amount ? receivingAddress.minimum_payable_amount : 0,
            cod_collection_value: receivingAddress && receivingAddress.cod_collection_value ? receivingAddress.cod_collection_value : 0,
            bank_name: receivingAddress && receivingAddress.bank_name ? (receivingAddress.bank_name || '') : '',
            bank_account_number: receivingAddress && receivingAddress.bank_account_number ? (receivingAddress.bank_account_number || '') : '',
            bank_account_name: receivingAddress && receivingAddress.bank_account_name ? (receivingAddress.bank_account_name || '') : '',
            identification_number: receivingAddress && receivingAddress.identification_number ? (receivingAddress.identification_number || '') : '',
            item_description: receivingAddress && receivingAddress.item_description ? (receivingAddress.item_description || '') : '',
            item_quantity: receivingAddress && receivingAddress.item_quantity ? receivingAddress.item_quantity : 0,
            item_price: receivingAddress && receivingAddress.item_price ? receivingAddress.item_price : 0,
            item_image: '',
            item_image_url: receivingAddress && receivingAddress.item_image_url ? receivingAddress.item_image_url : '',
            authorize_letter: '',
            ssm: receivingAddress && receivingAddress.ssm ? (receivingAddress.ssm || '') : '',
            ic: receivingAddress && receivingAddress.ic ? (receivingAddress.ic || '') : '',
            items: receivingAddress && receivingAddress.items ?
                (typeof receivingAddress.items === 'string' ?
                    (() => {
                        try {
                            return JSON.parse(receivingAddress.items);
                        } catch (error) {
                            console.error('Error parsing items:', error);
                            return [{ item_name: '', quantity: '', value: '' }];
                        }
                    })() :
                    receivingAddress.items) :
                [{ item_name: '', quantity: '', value: '' }],
            declaration_form: (() => {
                // If receivingAddress has declaration_form, use it
                if (receivingAddress && receivingAddress.declaration_form) {
                    return (receivingAddress.declaration_form === 1 || receivingAddress.declaration_form === "1" || receivingAddress.declaration_form === true || receivingAddress.declaration_form === "true") ? 1 : 0;
                }
                // Otherwise, check if we should enable declaration form based on country/state
                if (receivingAddress && receivingAddress.country && receivingAddress.state) {
                    const shouldEnableDeclaration = validatePostcodeForDeclaration(receivingAddress.country, receivingAddress.state);
                    return shouldEnableDeclaration ? 1 : 0;
                }
                // Default to 0
                return 0;
            })(),
            declaration_name: receivingAddress && receivingAddress.declaration_name ? receivingAddress.declaration_name : '',
            declaration_agreed_at: receivingAddress && receivingAddress.declaration_agreed_at ? receivingAddress.declaration_agreed_at : '',
            product_item: (() => {
                let value = receivingAddress && receivingAddress.product_item ? (typeof receivingAddress.product_item === 'object' ? receivingAddress.product_item.value : receivingAddress.product_item) : '';
                // Handle null values
                value = value || '';
                console.log('Initial product_item value:', value, 'receivingAddress.product_item:', receivingAddress?.product_item);
                return value;
            })(),
            insurance_enabled: (orderData && orderData.insurance_enabled ? (orderData.insurance_enabled === 1 || orderData.insurance_enabled === "1" || orderData.insurance_enabled === true) : false) || (orderData && orderData.insurance_value && parseFloat(orderData.insurance_value) > 0),
            insurance_value: (orderData && orderData.insurance_value ? parseFloat(orderData.insurance_value) : 0) || (orderData && orderData.insurance_value ? parseFloat(orderData.insurance_value) : 0),
            insurance_percentage: orderData && orderData.insurance_percentage ? parseFloat(orderData.insurance_percentage) : 1.5,
            insurance_amount: orderData && orderData.insurance_amount ? parseFloat(orderData.insurance_amount) : 0,
            cold_chain_enabled: (orderData && orderData.cold_chain_enabled ? (orderData.cold_chain_enabled === 1 || orderData.cold_chain_enabled === "1" || orderData.cold_chain_enabled === true) : false) || (orderData && orderData.cold_chain_amount && parseFloat(orderData.cold_chain_amount) > 0),
            cold_chain_amount: (orderData && orderData.cold_chain_amount ? parseFloat(orderData.cold_chain_amount) : 0) || (orderData && orderData.cold_chain_amount ? parseFloat(orderData.cold_chain_amount) : 0),
            temperature_range: orderData && orderData.temperature_range ? orderData.temperature_range : '',
        },
        enableReinitialize: true,
        validationSchema: createValidationSchema(receivingAddress?.country || 'MY'),
        onSubmit: (values, actions) => {
            console.log('Form submission started with values:', values);
            console.log('Form errors:', formik.errors);
            console.log('Form touched:', formik.touched);
            // Check if declaration form is enabled but not agreed
            if (values.declaration_form && !declarationAgreed) {
                toast.error('Please agree to the declaration form before proceeding', {
                    position: "top-right",
                    autoClose: 5000,
                    hideProgressBar: false,
                    closeOnClick: true,
                    pauseOnHover: true,
                });
                setShowDeclarationPopup(true);
                actions.setSubmitting(false);
                return;
            }
            let payload = { ...values };
            // Remove bank-related fields if COD is disabled
            if (!values.delivery_type) {
                payload.bank_name = '';
                payload.bank_account_number = '';
                payload.bank_account_name = '';
                payload.cod_price = 0;
                payload.minimum_payable_amount = 0;
                payload.cod_collection_value = 0;
                payload.ssm = '';
                payload.ic = '';
            }
            // Remove insurance fields if insurance is disabled
            if (!values.insurance_enabled) {
                payload.insurance_value = 0;
                payload.insurance_percentage = 0;
                payload.insurance_amount = 0;
            }

            if (!values.cold_chain_enabled) {
                payload.cold_chain_amount = 0;
                payload.temperature_range = '';
            }
            // Items handling based on declaration and country (PH/SG)
            // if (!values.declaration_form) {
            //     // Declaration disabled: don't send items
            //     delete payload.items;
            // } else {
            //     // Declaration enabled: only PH/SG should send items, others set to null
            //     if (!(values.country && ['PH', 'SG'].includes(values.country))) {
            //         payload.items = null;
            //     }
            // }
            if (!values.item_quantity) {
                payload.item_quantity = 0;
            }
            if (!values.item_price) {
                payload.item_price = 0;
            }
            setLoading(true);
            //round parcel_weight value to 1 if it ranges from 0.6 to .9 and .1 to .4 then make it .5
            //and for the values above 1 make them as ceil
            actions.setSubmitting(true);
            console.log('Calling createCustomerAddressAction with payload:', payload);
            createCustomerAddressAction(payload, (response, err) => {
                console.log('API Response:', response);
                console.log('API Error:', err);
                if (response) {
                    actions.setSubmitting(false);
                    if (isAddOrder) {
                        // Add Order logic - call addNewOrderAction and go to menu
                        let payload = {
                            order_id: orderData.id,
                        }
                        addNewOrderAction(payload, (response, err) => {
                            if (response) {
                                setLoading(false);
                                Router.push(`/logistics/menu`);
                                setTimeout(() => {
                                    setIsAddOrder(false);
                                }, 2000);
                            }
                        });
                        return;
                    }
                    if (isDraft) {
                        SaveOrderAsDraftAction((response, err) => {
                            if (response) {
                                setLoading(false);
                                Router.push(`/logistics/menu`);
                                setIsDraft(false);
                            }
                        });
                    } else if (orderCount > 1) {
                        setLoading(false);
                        // router.push(`/logistics/menu/${categorySlug}/products/checkout`);
                    } else {
                        setLoading(false);
                        // Router.push(`/logistics/menu/${categorySlug}/summary`);
                        setIsDraft(false);
                    }
                    if (typeof onSuccess === 'function') {
                        onSuccess();
                    }
                } else {
                    console.log('API call failed with error:', err);
                    setIsDraft(false);
                    setIsAddOrder(false); // Reset isAddOrder state on error
                    setLoading(false);
                    actions.setSubmitting(false);
                    // Show error message to user
                    if (err && err?.response?.data?.message) {
                        toast.error(err.response.data.message, {
                            position: "top-right",
                            autoClose: 5000,
                            hideProgressBar: false,
                            closeOnClick: true,
                            pauseOnHover: true,
                        });
                    }
                    if (err && err?.response?.data?.error == "invalid_weight") {
                        formik.setErrors({ parcel_weight: "Invalid weight!" })
                    }
                    if (err && err?.response?.data?.error == "invalid_zip") {
                        formik.setErrors({ postcode: "Delivery not available for this ZIP code." })
                    }
                }
            });
            actions.setSubmitting(false);
            setTimeout(() => {
                setLoading(false);
            }, 1000);
        }
    });
    useImperativeHandle(ref, () => ({
        submit: () => {
            formik.handleSubmit();
        }
    }));

    const temperatureOptions = [
        { value: 'Chilled', label: 'Chilled' },
        { value: 'Frozen', label: 'Frozen' },
        { value: 'Cool', label: 'Cool' }
    ];

    // Insurance country options with percentage values
    const insuranceCountryOptions = [
        { value: "ID", label: "Indonesia", percentage: 1.5 },
        { value: "MY", label: "Malaysia", percentage: 1.5 },
        { value: "PH", label: "Philippines", percentage: 1.5 },
        { value: "SG", label: "Singapore", percentage: 1.2 },
        { value: "TH", label: "Thailand", percentage: 1.5 },
        { value: "VN", label: "Vietnam", percentage: 1.5 },
        { value: "MM", label: "China", percentage: 1.5 },
        { value: "CL", label: "Chile", percentage: 1.5 },
        { value: "CO", label: "Colombia", percentage: 1.5 },
        { value: "JP", label: "Japan", percentage: 1.2 },
        { value: "MO", label: "Macau", percentage: 1.2 },
        { value: "MX", label: "Mexico", percentage: 1.5 },
        { value: "AE", label: "United Arab Emirates", percentage: 1.5 },
        { value: "AU", label: "Australia", percentage: 1.5 },
        { value: "HK", label: "Hong Kong", percentage: 1.2 },
        { value: "NZ", label: "New Zealand", percentage: 1.5 },
        { value: "US", label: "United States", percentage: 1.5 },
        { value: "GB", label: "United Kingdom", percentage: 1.5 },
        { value: "SA", label: "Saudi Arabia", percentage: 1.5 }
    ];

    // Insurance calculation logic using existing country field
    const updateInsurancePercentage = (country) => {
        const selectedCountry = insuranceCountryOptions.find(option => option.value === country);
        if (selectedCountry) {
            formik.setFieldValue('insurance_percentage', selectedCountry.percentage);
            // Recalculate insurance amount if value is already set
            if (formik.values.insurance_value > 0) {
                formik.setFieldValue('insurance_amount', (formik.values.insurance_value * selectedCountry.percentage) / 100);
            }
        }
    };

    const handleInsuranceValueChange = (value) => {
        const numericValue = parseFloat(value) || 0;
        formik.setFieldValue('insurance_value', numericValue);
        if (formik.values.insurance_percentage) {
            formik.setFieldValue('insurance_amount', (numericValue * formik.values.insurance_percentage) / 100);
        }
    };

    const handleInsurancePercentageChange = (value) => {
        const numericValue = parseFloat(value) || 0;
        formik.setFieldValue('insurance_percentage', numericValue);
        if (formik.values.insurance_value > 0) {
            formik.setFieldValue('insurance_amount', (formik.values.insurance_value * numericValue) / 100);
        }
    };

    const handleColdChainValueChange = (value) => {
        const numericValue = parseFloat(value) || 0;
        formik.setFieldValue('cold_chain_amount', numericValue);
    };
    // Update insurance fields when order data changes
    useEffect(() => {
        if (orderData && orderData.insurance_value !== undefined) {
            console.log('Updating insurance fields from order data:', orderData.insurance_value);
            const hasInsurance = parseFloat(orderData.insurance_value) > 0;
            formik.setFieldValue('insurance_enabled', hasInsurance);
            formik.setFieldValue('insurance_value', parseFloat(orderData.insurance_value) || 0);
        }

        if (orderData && orderData.cold_chain_amount !== undefined) {
            console.log('Updating cold chain fields from order data:', orderData.cold_chain_amount);
            const hasColdChain = parseFloat(orderData.cold_chain_amount) > 0;
            formik.setFieldValue('cold_chain_enabled', hasColdChain);
            formik.setFieldValue('cold_chain_amount', parseFloat(orderData.cold_chain_amount) || 0);
            formik.setFieldValue('temperature_range', orderData.temperature_range);
        }
    }, [orderData]);

    // Update insurance fields when order prop changes
    useEffect(() => {
        if (order && order.insurance_value !== undefined) {
            console.log('Updating insurance fields from order prop:', order.insurance_value);
            const hasInsurance = parseFloat(order.insurance_value) > 0;
            setTimeout(() => {
                formik.setFieldValue('insurance_enabled', hasInsurance);
                formik.setFieldValue('insurance_value', parseFloat(order.insurance_value) || 0);
                // Calculate insurance amount if insurance is enabled
                if (hasInsurance && formik.values.insurance_percentage) {
                    const calculatedAmount = (parseFloat(order.insurance_value) * formik.values.insurance_percentage) / 100;
                    formik.setFieldValue('insurance_amount', calculatedAmount);
                }
            }, 100);
        }

        if (order && order.cold_chain_amount !== undefined) {
            console.log('Updating cold chain fields from order prop:', order.cold_chain_amount);
            const hasColdChain = parseFloat(order.cold_chain_amount) > 0;
            formik.setFieldValue('cold_chain_enabled', hasColdChain);
            setTimeout(() => {
                formik.setFieldValue('cold_chain_amount', parseFloat(order.cold_chain_amount) || 0);
                formik.setFieldValue('temperature_range', order.temperature_range);
            }, 100);
        }
    }, [order]);


    // Auto-update insurance percentage when country changes
    useEffect(() => {
        if (formik.values.insurance_enabled && formik.values.country) {
            updateInsurancePercentage(formik.values.country);
        }
    }, [formik.values.country, formik.values.insurance_enabled]);

    const triggerApiCall = (pastedValue) => {
        setLoading(true);
        let payload = {
            phone_number: pastedValue,
            address_type: "receiving"
        }
        getCustomerAddressByPhoneAction(payload, (response, err) => {
            if (response) {
                setLoading(false);
                if (response.data) {
                    let { items, ...rest } = response.data;
                    let requiredfield = {
                        mobile_number: rest.mobile_number,
                        name: rest.name,
                        email: rest.email,
                        area: rest.area,
                        street_name: rest.street_name,
                        street_name_2: rest.street_name_2,
                        postcode: rest.postcode,
                        city: rest.city,
                        state: rest.state,
                        country: rest.country,
                        // declaration_form: rest.declaration_form,
                        // declaration_agreed_at: rest.declaration_agreed_at,
                        // declaration_name: rest.declaration_name,
                        // items: rest.items,
                        // product_item: rest.product_item,
                        // item_image_url: rest.item_image_url,
                        // authorzie_letter_url: rest.authorzie_letter_url,
                        // media: rest.media
                    }
                    setReceivingAddress(requiredfield);
                    // Check declaration form condition after API loads data
                    if (rest.state) {
                        console.log('API loaded state:', rest.state, 'checking declaration condition');
                        const shouldEnableDeclaration = validatePostcodeForDeclaration(
                            rest.country,
                            rest.state
                        );
                        if (shouldEnableDeclaration) {
                            console.log('Enabling declaration form after API load');
                            formik.setFieldValue('declaration_form', 1);
                            // Check if declaration is already agreed to avoid showing popup
                            if (rest.declaration_agreed_at || rest.declaration_form === 1) {
                                console.log('Declaration already agreed, not showing popup');
                                setDeclarationAgreed(true);
                            } else {
                                console.log('Declaration not agreed, showing popup');
                                setShowDeclarationPopup(true);
                            }
                        } else {
                            console.log('Disabling declaration form after API load');
                            formik.setFieldValue('declaration_form', 0);
                            setDeclarationAgreed(false);
                        }
                    }

                    formik.setFieldValue('item_image_url', '');
                    formik.setFieldValue('authorize_letter_url', '');

                    existingFiles.item_image_url = '';
                    existingFiles.authorize_letter_url = '';

                    // if (response.data.item_image_url || response.data.authorize_letter_url) {
                    //     setExistingFiles({
                    //         item_image_url: response.data.item_image_url || '',
                    //         authorize_letter_url: response.data.authorize_letter_url || ''
                    //     });

                    //     // Also set the item_image_url in formik values for validation
                    //     if (response.data.item_image_url) {
                    //         console.log('Setting item_image_url in formik from first API response:', response.data.item_image_url);
                    //         formik.setFieldValue('item_image_url', response.data.item_image_url);
                    //     } else {
                    //         // Clear item_image_url when no file is selected
                    //         setExistingFiles({
                    //             ...existingFiles,
                    //             item_image_url: ''
                    //         });
                    //     }
                    // } else {
                    //     // Clear item_image_url when no file is selected
                    //     setExistingFiles({
                    //         ...existingFiles,
                    //         item_image_url: ''
                    //     });
                    // }
                } else {
                    setLoading(false);
                    formik.setFieldValue('name', '');
                    formik.setFieldValue('email', '');
                    formik.setFieldValue('area', '');
                    formik.setFieldValue('street_name', '');
                    formik.setFieldValue('street_name_2', '');
                    formik.setFieldValue('postcode', '');
                    formik.setFieldValue('city', '');
                    formik.setFieldValue('state', '');
                    formik.setFieldValue('country', 'MY');
                    formik.setFieldValue('declaration_form', 0);
                    setDeclarationAgreed(false);
                }
                setLoading(false);
            } else {
                setLoading(false);
                console.log(err);
            }
        });
    }
    useEffect(() => {
        setLoading(true);
        if (address) {
            console.log('Fetching customer address summary...');
            customerAddressSummaryAction((response, err) => {
                if (response) {
                    if (response.data.receiving_address) {
                        setReceivingAddress(response.data.receiving_address);
                        console.log('API Response - receiving_address:', response.data.receiving_address);
                        console.log('API Response - product_item:', response.data.receiving_address.product_item);
                        console.log('API Response - items:', response.data.receiving_address.items);
                        console.log('API Response - media:', response.data.receiving_address.media);
                        console.log('API Response - authorzie_letter_url:', response.data.receiving_address.authorzie_letter_url);
                        console.log('API Response - item_image_url:', response.data.receiving_address.item_image_url);

                        // Check declaration form condition after API loads data
                        if (response.data.receiving_address.state) {
                            console.log('API loaded:', response.data.receiving_address.state, 'checking declaration condition');
                            const shouldEnableDeclaration = validatePostcodeForDeclaration(
                                response.data.receiving_address.country,
                                response.data.receiving_address.state
                            );

                            if (shouldEnableDeclaration) {
                                console.log('Enabling declaration form after API load');
                                formik.setFieldValue('declaration_form', 1);
                                setShowDeclarationPopup(true);
                            } else {
                                console.log('Disabling declaration form after API load');
                                formik.setFieldValue('declaration_form', 0);
                                setDeclarationAgreed(false);
                            }
                            
                            // Handle declaration_agreed_at
                            if (response.data.receiving_address.declaration_agreed_at) {
                                formik.setFieldValue('declaration_agreed_at', response.data.receiving_address.declaration_agreed_at);
                                setDeclarationAgreed(true);
                            } else {
                                formik.setFieldValue('declaration_agreed_at', '');
                                setDeclarationAgreed(false);
                            }
                            
                            // Handle existing files
                            if (response.data.receiving_address.item_image_url) {
                                formik.setFieldValue('item_image_url', response.data.receiving_address.item_image_url);
                                setExistingFiles(prev => ({ ...prev, item_image_url: response.data.receiving_address.item_image_url }));
                            } else {
                                setExistingFiles(prev => ({ ...prev, item_image_url: '' }));
                            }
                            if (response.data.receiving_address.authorzie_letter_url) {
                                setExistingFiles(prev => ({ ...prev, authorize_letter_url: response.data.receiving_address.authorzie_letter_url }));
                            } else {
                                setExistingFiles(prev => ({ ...prev, authorize_letter_url: '' }));
                            }

                } else {
                    setReceivingAddress({});
                    formik.setFieldValue('items', []);
                }
            } else {
                console.log('Disabling declaration form after API load');
                formik.setFieldValue('declaration_form', 0);
                setDeclarationAgreed(false);
            }
            // Handle existing files from API response
            if (address && (address.item_image_url || address.authorzie_letter_url)) {
                let authorizeLetterType = '';
                // Determine file type from media array if available
                if (address.media && address.media.length > 0) {
                    const authLetterMedia = address.media.find(
                        media => media.collection_name === 'authorzie_letter_url'
                    );
                    if (authLetterMedia) {
                        authorizeLetterType = authLetterMedia.mime_type;
                    }
                }
                // Fallback to URL extension if media info not available
                if (!authorizeLetterType && address.authorzie_letter_url) {
                    authorizeLetterType = address.authorzie_letter_url.toLowerCase().includes('.pdf')
                        ? 'application/pdf'
                        : 'image';
                }
                const filesToSet = {
                    item_image_url: address.item_image_url || '',
                    authorize_letter_url: address.authorzie_letter_url || '',
                    authorize_letter_type: authorizeLetterType
                };
                console.log('Setting existing files:', filesToSet);
                setExistingFiles(filesToSet);

                // Also set the item_image_url in formik values for validation
                if (address.item_image_url) {
                    console.log('Setting item_image_url in formik from address data:', address.item_image_url);
                    formik.setFieldValue('item_image_url', address.item_image_url);
                }
            } else {
                // Clear item_image_url when no file is selected
                setExistingFiles({
                    ...existingFiles,
                    item_image_url: ''
                });
                formik.setFieldValue('item_image_url', '');
            }
            // Handle items array if it exists
            if (address && address.items) {
                try {
                    const itemsData = typeof address.items === 'string'
                        ? JSON.parse(address.items)
                        : address.items;
                    if (Array.isArray(itemsData) && itemsData.length > 0) {
                        formik.setFieldValue('items', itemsData);
                    }
                } catch (error) {
                    console.error('Error parsing items data:', error);
                }
            }
        } else {
            setReceivingAddress({});
        }
        if (order) {
            console.log('Fetching order data...');
            console.log('Order data:', order);
            console.log('Order insurance_value:', order.insurance_value);
            console.log('Order cold_chain_amount:', order.cold_chain_amount);
            setOrderData(order);
        }
        if (orders) {
            setOrderCount(orders.length);
            // setOrdersData(orders);
        }
        // if (token) {
        //     console.log('Fetching customer address summary...');
        //     customerAddressSummaryAction((response, err) => {
        //         if (response) {
        //             setOrdersData(response.data.orders);
        //             setOrderCount(response.data.orders_count);
        //             setOrderData(response.data.order);
        //             setLoading(false);
        //         } else {
        //             console.log(err);
        //         }
        //     });
        // }
        // Ensure loader turns off after syncing initial data
        setLoading(false);
    }, [address, order, orders]);

    const handlePhoneNumberPaste = (event, type) => {
        setLoading(true);
        const country = formik.values.country || 'MY';
        const minLength = 7;

        if (type == "blur") {
            let pastedValue = event.target.value.replace(/[^0-9+]/g, '');
            // Only add + if it was present in the original input
            if (event.target.value.includes('+')) {
                pastedValue = pastedValue.replace(/\+/g, '');
                pastedValue = '+' + pastedValue;
            }
            if (pastedValue.length >= minLength) { // Dynamic minimum length based on country
                formik.setFieldValue('mobile_number', pastedValue);
                triggerApiCall(pastedValue);
            }
            setLoading(false);
        } else {
            let pastedValue = event.clipboardData.getData("Text").replace(/[^0-9+]/g, '');
            console.log(pastedValue, "pastedValue");
            // Only add + if it was present in the pasted text
            if (event.clipboardData.getData("Text").includes('+')) {
                pastedValue = pastedValue.replace(/\+/g, '');
                pastedValue = '+' + pastedValue;
            }
            if (pastedValue.length >= minLength) { // Dynamic minimum length based on country
                //    formik.setFieldValue('mobile_number', pastedValue);
                triggerApiCall(pastedValue);
            } else {
                //  formik.setFieldValue('mobile_number', pastedValue);
            }
            setLoading(false);
        }
    };
    useEffect(() => {
        if (formik.values && formik.values.country) {
            let option = CountryOptions.find(item => item.value === formik.values.country);
            if (option) {
                setLoading(true);
            }
            GetState(parseInt(option.id)).then((result) => {
                setLoading(false);
                let states = result.map((item) => {
                    return {
                        value: item.name,
                        label: item.name
                    }
                })
                setStateOptions(states);
            });
        }
    }, [formik.values.country]);

    // Update validation schema when country or item_image_url changes
    useEffect(() => {
        if (formik.values.country) {
            const newSchema = createValidationSchema(formik.values.country);
            formik.setFieldValue('validationSchema', newSchema);
        }
    }, [formik.values.country, formik.values.item_image_url]);

    const handlePaymentMethodSelection = (type) => {
        let paylaod = {
            payment_method: type == "cod" ? 'cod' : activeOrderData.payment_method == "cod" ? 'cash' : activeOrderData.payment_method || "cash",
        }
        payemntMethodsSelectAction(paylaod, (response, err) => {
        });
    }
    useEffect(() => {
        if (formik.values.delivery_type) {
            handlePaymentMethodSelection("cod");
        } else {
            handlePaymentMethodSelection("cash");
            // Clear bank-related validation errors when COD is disabled
            const errors = { ...formik.errors };
            delete errors.bank_name;
            delete errors.bank_account_number;
            delete errors.bank_account_name;
            delete errors.cod_price;
            delete errors.minimum_payable_amount;
            formik.setErrors(errors);
        }
    }, [formik.values.delivery_type]);
    useEffect(() => {
        if (!!formik?.values?.delivery_type) {
            let paylaod = {
                payment_method: 'cod'
            }
            getPaymentMethods(paylaod, (response, err) => {
                if (response) {
                    setCodRate(response.data);
                }
            });
        }
    }, [formik?.values?.delivery_type]);
    useEffect(() => {
        if (!!formik?.values?.delivery_type) {
            if (formik?.values?.cod_price && codRate) {
                let amount = ((parseFloat(formik?.values?.cod_price) * parseFloat(codRate?.percentage)) / 100);
                let fixedAmount = parseFloat(codRate.fixed);
                if (amount <= fixedAmount) {
                    formik.setFieldValue('minimum_payable_amount', fixedAmount)
                } else {
                    formik.setFieldValue('minimum_payable_amount', amount)
                }
                if (formik?.values?.country == 'SG' || formik?.values?.country == 'PH') {
                    if (formik?.values?.country == 'SG') {
                        let codCollectionValue = formik?.values?.cod_price / codRate?.sgd_currency_rate;
                        formik.setFieldValue('cod_collection_value', Math.round(codCollectionValue));
                    } else {
                        let codCollectionValue = formik?.values?.cod_price / codRate?.php_currency_rate;
                        formik.setFieldValue('cod_collection_value', Math.round(codCollectionValue));
                    }
                }
            }
        } else {
            formik.setFieldValue('cod_price', 0);
            formik.setFieldValue('cod_collection_value', 0);
            formik.setFieldValue('minimum_payable_amount', 0);
        }
    }, [formik?.values?.cod_price, codRate, formik?.values?.delivery_type, formik?.values?.country]);

    // Check declaration form condition when zipcodes are loaded and we have postcode data
    useEffect(() => {
        if (receivingAddress && receivingAddress.state) {
            const addressKey = `${receivingAddress.country}-${receivingAddress.state}`;
            // Skip if we've already processed this address
            if (lastProcessedAddress.current === addressKey) {
                console.log('Already processed this address, skipping declaration check');
                return;
            }
            console.log('Checking declaration condition for existing state:', receivingAddress.state, 'Current declaration_form:', formik.values.declaration_form);
            const shouldEnableDeclaration = validatePostcodeForDeclaration(
                receivingAddress.country,
                receivingAddress.state
            );

            if (shouldEnableDeclaration) {
                // Always enable declaration form for non-Malaysia countries
                if (formik.values.declaration_form !== 1) {
                    console.log('Enabling declaration form after zipcodes loaded');
                    formik.setFieldValue('declaration_form', 1);
                    setShowDeclarationPopup(true);
                } else {
                    console.log('Declaration form already enabled, skipping');
                }
            } else if (!shouldEnableDeclaration && formik.values.declaration_form) {
                // Only disable if we're sure this is a Malaysia address that shouldn't have declaration
                console.log('Disabling declaration form after zipcodes loaded - Malaysia address');
                formik.setFieldValue('declaration_form', 0);
                setDeclarationAgreed(false);
            } else {
                console.log('No change needed for declaration form');
            }
            // Mark this address as processed
            lastProcessedAddress.current = addressKey;
        }
    }, [receivingAddress.state, receivingAddress.country]);

    // Handle declaration popup actions
    const handleDeclarationAgree = () => {
        setDeclarationAgreed(true);
        setShowDeclarationPopup(false);
        // set agreed timestamp to persist on save
        try {
            const nowIso = new Date().toISOString();
            formik.setFieldValue('declaration_agreed_at', nowIso);
        } catch (e) { }
    };
    const handleDeclarationClose = () => {
        setShowDeclarationPopup(false);
        // if (!declarationAgreed) {
        //     formik.setFieldValue('declaration_form', 0);
        // }
        formik.setFieldValue('declaration_agreed_at', '');

    };

    const handleFileChange = (event, fieldName) => {
        const files = event.currentTarget.files;
        if (files && files.length > 0) {
            const file = files[0];
            // Check file size (10MB = 10 * 1024 * 1024 bytes)
            const maxSize = 10 * 1024 * 1024; // 10MB in bytes
            if (file.size > maxSize) {
                toast.error('File size must be less than 10MB', {
                    position: "top-right",
                    autoClose: 5000,
                    hideProgressBar: false,
                    closeOnClick: true,
                    pauseOnHover: true,
                });
                // Clear the file input
                event.target.value = '';
                return;
            }
            const reader = new FileReader();
            reader.onload = () => {
                const base64String = reader.result;
                formik.setFieldValue(fieldName, base64String);
            };
            reader.readAsDataURL(file);
        } else {
            // Clear the field value when no file is selected
            formik.setFieldValue(fieldName, '');
            // Clear the corresponding URL in existingFiles if it's item_image
            if (fieldName === 'item_image') {
                setExistingFiles(prev => ({
                    ...prev,
                    item_image_url: ''
                }));
            }
        }
    };
    const handleAddItem = () => {
        if (formik.values.items.length < 1) {
            formik.setFieldValue('items', [...formik.values.items, {
                item_name: '',
                quantity: '',
                value: ''
            }]);
        }
        else {
            formik.setFieldValue('items', [...formik.values.items, {
                item_name: '',
                quantity: '',
                value: ''
            }]);
        }
    };


    const handleRemoveItem = (index) => {
        if (formik.values.items.length > 1) {
            const newItems = formik.values.items.filter((_, i) => i !== index);
            formik.setFieldValue('items', newItems);
        }
        else {
            toast.error('At least one item is required', {
                position: "top-right",
                autoClose: 5000,
                hideProgressBar: false,
                closeOnClick: true,
                pauseOnHover: true,
            });
        }
    };
    useEffect(() => {
        if (formik.errors) {
            setLoading(false);
            setIsAddOrder(false);
        }
    }, [formik.errors]);

    // Monitor key formik values changes
    useEffect(() => {
        console.log('Formik product_item value changed:', formik.values.product_item);
    }, [formik.values.product_item]);
    // Sync formik values when receiving address data changes
    useEffect(() => {
        if (receivingAddress && Object.keys(receivingAddress).length > 0) {
            console.log('Receiving address updated, syncing formik values');
            // Update formik values with receiving address data
            Object.keys(receivingAddress).forEach(key => {
                if (key === 'items' && receivingAddress[key]) {
                    try {
                        const itemsData = typeof receivingAddress[key] === 'string'
                            ? JSON.parse(receivingAddress[key])
                            : receivingAddress[key];
                        if (Array.isArray(itemsData) && itemsData.length > 0) {
                            formik.setFieldValue('items', itemsData);
                        }
                    } catch (error) {
                        console.error('Error parsing items data:', error);
                    }
                } else if (key !== 'media' && key !== 'id' && key !== 'user_id' && key !== 'customer_id' && key !== 'order_id' && key !== 'created_at' && key !== 'updated_at' && key !== 'declaration_form') {
                    // Update other fields except system fields and declaration_form (managed separately)
                    // Ensure we don't set undefined or null values to avoid controlled/uncontrolled input warnings
                    const value = receivingAddress[key] !== undefined && receivingAddress[key] !== null ? receivingAddress[key] : '';
                    formik.setFieldValue(key, value);
                }
            });
        } else {
            formik.setFieldValue('items', []);
        }
    }, [receivingAddress]);

    // Monitor form state changes
    useEffect(() => {
        console.log('Existing files state changed:', existingFiles);
        console.log('Form validation state changed - isValid:', formik.isValid, 'Errors:', formik.errors);
        console.log('Add Order button state - isAddOrder:', isAddOrder, 'isSubmitting:', formik.isSubmitting, 'loading:', loading, 'showDeclarationPopup:', showDeclarationPopup);
    }, [existingFiles, formik.isValid, formik.errors, isAddOrder, formik.isSubmitting, loading, showDeclarationPopup]);

    // Temporary debug useEffect to monitor formik values
    useEffect(() => {
        console.log('Formik values updated - item_image_url:', formik.values.item_image_url, 'declaration_form:', formik.values.declaration_form, 'errors:', formik.errors);
    }, [formik.values.item_image_url, formik.values.declaration_form, formik.errors]);

    return (
        <>
            <DeclarationPopup
                isOpen={showDeclarationPopup}
                onClose={handleDeclarationClose}
                onAgree={handleDeclarationAgree}
            />
            {/* Backdrop overlay to disable background interactions when popup is open */}
            {showDeclarationPopup && (
                <div
                    style={{
                        position: 'fixed',
                        top: 0,
                        left: 0,
                        width: '100%',
                        height: '100%',
                        backgroundColor: 'rgba(0, 0, 0, 0.5)',
                        backdropFilter: 'blur(2px)',
                        zIndex: 9990,
                        pointerEvents: 'auto'
                    }}
                />
            )}
            <div style={{
                // height: 'calc(100vh - 100px)',
                overflow: 'hidden',
                position: 'relative',
                width: '100%',
                pointerEvents: showDeclarationPopup ? 'none' : 'auto'
            }}>
                {/* <div className='d-flex flex-row p-4' style={{ position: 'sticky', top: 0, backgroundColor: 'white', zIndex: 1 }}>
                    <button className='btn btn-danger me-4' disabled={loading || formik.isSubmitting || showDeclarationPopup} onClick={() => Router.push(`/logistics/menu/${categorySlug}/sender-detail`)}> <i className="bi bi-arrow-left mx-1"></i>Back</button>
                    <p className='my-auto fs-18 fw-semibold'>New Order</p>
                </div> */}
                <div style={{
                    // height: 'calc(100% - 60px)',
                    overflow: 'auto',
                    width: '100%',
                    paddingRight: '17px', // Compensate for scrollbar width
                    boxSizing: 'content-box'
                }}>
                    <style>{SkeletonStyles}</style>
                    <form onSubmit={formik.handleSubmit}>
                        {loading ? <FormSkeleton /> : (
                            <div>
                                <div className="p-4">
                                    <div className='row g-2'>
                                        <div className='col-sm-12 border rounded-3 p-4'>
                                            <p className='fs-20 fw-bold'>Receiver Details</p>
                                            {/* Mobile + Email */}
                                            <div className="mb-3 row g-3">
                                                <div className="col-md-6">
                                                    <div className="row g-2">
                                                        <label className="col-4 col-form-label fs-16">Mobile</label>
                                                        <div className="col-8">
                                                            <input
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
                                                            <input type="email" name="email" value={formik.values.email} className={`form-control p-2 ${formik.errors.email && formik.touched.email && "error"}`} id="email" placeholder="Enter email" onChange={formik.handleChange} />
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
                                                            <input type="text" name="name" value={formik.values.name} className={`form-control p-2 ${formik.errors.name && formik.touched.name && "error"}`} id="name" placeholder="Enter name" onChange={formik.handleChange} />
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
                                                            <input type="text" name="street_name" value={formik.values.street_name} className={`form-control p-2 ${formik.errors.street_name && formik.touched.street_name && "error"}`} id="street_name" placeholder="Enter address, starting with unit number, block, building etc." onChange={formik.handleChange} />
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
                                                            <input type="text" name="city" value={formik.values.city} className={`form-control p-2 ${formik.errors.city && formik.touched.city && "error"}`} id="city" placeholder="City" onChange={formik.handleChange} />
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
                                                            <input type="text" name="postcode" value={formik.values.postcode} className={`form-control p-2 ${formik.errors.postcode && formik.touched.postcode && "error"}`} id="postcode" placeholder="Postcode"
                                                                onChange={formik.handleChange}
                                                                // onBlur={handlePostcodeBlur}
                                                                disabled={showDeclarationPopup}
                                                            // onKeyDown={(e) => {
                                                            //     if (e.key === 'Enter') {
                                                            //         e.preventDefault();
                                                            //         formik.setFieldTouched('postcode', true);
                                                            //         console.log('Enter key pressed with postcode:', e.target.value);
                                                            //         console.log('West Malaysia zipcodes loaded:', westMalaysiaZipcodes.size);
                                                            //         console.log('Current country:', formik.values.country);

                                                            //         // Set declarationAgreed to null on postcode change
                                                            //         setDeclarationAgreed(null);

                                                            //         // Trigger validation immediately
                                                            //         const shouldEnableDeclaration = validatePostcodeForDeclaration(
                                                            //             e.target.value,
                                                            //             formik.values.country,
                                                            //             formik.values.state
                                                            //         );
                                                            //         console.log('Should enable declaration:', shouldEnableDeclaration);
                                                            //         console.log('Is postcode in West Malaysia:', westMalaysiaZipcodes.has(e.target.value));
                                                            //         if (shouldEnableDeclaration) {
                                                            //             console.log('Enabling declaration form and showing popup');
                                                            //             formik.setFieldValue('declaration_form', 1);
                                                            //             setShowDeclarationPopup(true);
                                                            //         } else {
                                                            //             console.log('Disabling declaration form');
                                                            //             formik.setFieldValue('declaration_form', 0);
                                                            //             setDeclarationAgreed(false);
                                                            //         }
                                                            //     }
                                                            // }} 
                                                            />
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
                                                                name="country"
                                                                className={`w-100 ${formik.errors.country && formik.touched.country && "error"}`}
                                                                classNamePrefix="select"
                                                                id="country"
                                                                placeholder="Select country"
                                                                value={CountryOptions.find(e => e.value == formik?.values?.country)}
                                                                onChange={(e) => {
                                                                    formik.setFieldValue('country', e.value)
                                                                    formik.setFieldValue('declaration_form', 0);
                                                                    setDeclarationAgreed(false);
                                                                    formik.setFieldValue('declaration_agreed_at', '');
                                                                }}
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
                                                                name="state"
                                                                className={`w-100 ${formik.errors.state && formik.touched.state && "error"}`}
                                                                classNamePrefix="select"
                                                                id="state"
                                                                placeholder="Select state"
                                                                value={stateOptions.find(e => e.value == formik?.values?.state)}
                                                                onChange={(e) => {
                                                                    formik.setFieldValue('state', e.value)
                                                                    // Trigger validation when state changes
                                                                    const shouldEnableDeclaration = validatePostcodeForDeclaration(
                                                                        formik.values.country,
                                                                        e.value
                                                                    );

                                                                    if (shouldEnableDeclaration) {
                                                                        console.log('Enabling declaration form after state change');
                                                                        formik.setFieldValue('declaration_form', 1);
                                                                        setShowDeclarationPopup(true);
                                                                    } else {
                                                                        console.log('Disabling declaration form after state change');
                                                                        formik.setFieldValue('declaration_form', 0);
                                                                        setDeclarationAgreed(false);
                                                                    }

                                                                }}
                                                                options={stateOptions}
                                                                menuPortalTarget={document.body}
                                                                menuPosition="fixed"
                                                            />
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                            {/* <div className="mb-3 row">
                                    <label htmlFor="mobile_number" className="col-sm-3 col-form-label  fs-16">Mobile</label>
                                    <div className="col-sm-9">
                                        <input
                                            type="text"
                                            name="mobile_number"
                                            value={formik.values.mobile_number}
                                            className={`form-control p-2 ${formik.errors.mobile_number && formik.touched.mobile_number && "error"}`}
                                            id="mobile_number"
                                            onPaste={(e) => handlePhoneNumberPaste(e, "paste")}
                                            onBlur={(e) => handlePhoneNumberPaste(e, "blur")}
                                            placeholder="Enter phone number"
                                            disabled={showDeclarationPopup}
                                            onChange={(e) => {
                                                let value = e.target.value.replace(/[^0-9+]/g, '');
                                                // Only add + if it was present in the original input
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
                                </div> */}
                                            {/* <div className="mb-3 row">
                                    <label htmlFor="name" className="col-sm-3 col-form-label  fs-16">Name</label>
                                    <div className="col-sm-9">
                                        <input type="text" name="name" value={formik.values.name} className={`form-control p-2 ${formik.errors.name && formik.touched.name && "error"}`} id="name" placeholder="Insert Name" disabled={showDeclarationPopup} onChange={formik.handleChange} />
                                        {formik.errors.name && formik.touched.name && (
                                            <p className=" text-danger">{formik.errors.name}</p>
                                        )}
                                    </div>
                                </div> */}
                                            {/* <div className="mb-3 row">
                                    <label htmlFor="email" className="col-sm-3 col-form-label  fs-16">Email</label>
                                    <div className="col-sm-9">
                                        <input type="email" name="email" value={formik.values.email} className={`form-control p-2 ${formik.errors.email && formik.touched.email && "error"}`} id="email" placeholder="Insert Email" disabled={showDeclarationPopup} onChange={formik.handleChange} />
                                        {formik.errors.email && formik.touched.email && (
                                            <p className=" text-danger">{formik.errors.email}</p>
                                        )}
                                    </div>
                                </div> */}
                                            {/* <p className='fs-16 fw-bold'>Address</p>
                                <div className="mb-3 row">
                                    <label htmlFor="street_name" className="col-sm-3 col-form-label  fs-16">Address 1</label>
                                    <div className="col-sm-9">
                                        <input type="text" name="street_name" value={formik.values.street_name} className={`form-control p-2 ${formik.errors.street_name && formik.touched.street_name && "error"}`} id="street_name" placeholder="Insert Address 1" disabled={showDeclarationPopup} onChange={formik.handleChange} />
                                        {formik.errors.street_name && formik.touched.street_name && (
                                            <p className=" text-danger">{formik.errors.street_name}</p>
                                        )}
                                    </div>
                                </div> */}
                                            {/* <div className="mb-3 row">
                                    <label htmlFor="street_name_2" className="col-sm-3 col-form-label  fs-16">Address 2</label>
                                    <div className="col-sm-9">
                                        <input type="text" name="street_name_2" value={formik.values.street_name_2} className={`form-control p-2 ${formik.errors.street_name_2 && formik.touched.street_name_2 && "error"}`} id="street_name_2" placeholder="Insert Address 2" disabled={showDeclarationPopup} onChange={formik.handleChange} />
                                        {formik.errors.street_name_2 && formik.touched.street_name_2 && (
                                            <p className=" text-danger">{formik.errors.street_name_2}</p>
                                        )}
                                    </div>
                                </div> */}
                                            {/* <div className="mb-3 row">
                                    <label htmlFor="area" className="col-sm-3 col-form-label  fs-16">Area</label>
                                    <div className="col-sm-9">
                                        <input type="text" name="area" value={formik.values.area} className={`form-control p-2 ${formik.errors.area && formik.touched.area && "error"}`} id="area" placeholder="Insert Area" disabled={showDeclarationPopup} onChange={formik.handleChange} />
                                        {formik.errors.area && formik.touched.area && (
                                            <p className=" text-danger">{formik.errors.area}</p>
                                        )}
                                    </div>
                                </div> */}
                                            {/* <div className="mb-3 row">
                                    <label htmlFor="postcode" className="col-sm-3 col-form-label  fs-16">Postcode</label>
                                    <div className="col-sm-9">
                                        <input
                                            type="text"
                                            name="postcode"
                                            value={formik.values.postcode}
                                            className={`form-control p-2 ${formik.errors.postcode && formik.touched.postcode && "error"}`}
                                            id="postcode"
                                            placeholder="Insert Postcode"
                                            onChange={formik.handleChange}
                                            // onBlur={handlePostcodeBlur}
                                            // onKeyDown={(e) => {
                                            //     if (e.key === 'Enter') {
                                            //         e.preventDefault();
                                            //         formik.setFieldTouched('postcode', true);

                                            //         console.log('Enter key pressed with postcode:', e.target.value);
                                            //         console.log('West Malaysia zipcodes loaded:', westMalaysiaZipcodes.size);
                                            //         console.log('Current country:', formik.values.country);

                                            //         // Trigger validation immediately
                                            //         const shouldEnableDeclaration = validatePostcodeForDeclaration(
                                            //             e.target.value,
                                            //             formik.values.country,
                                            //             formik.values.state
                                            //         );

                                            //         console.log('Should enable declaration:', shouldEnableDeclaration);
                                            //         console.log('Is postcode in West Malaysia:', westMalaysiaZipcodes.has(e.target.value));

                                            //         if (shouldEnableDeclaration) {
                                            //             console.log('Enabling declaration form and showing popup');
                                            //             formik.setFieldValue('declaration_form', 1);
                                            //             setShowDeclarationPopup(true);
                                            //         } else {
                                            //             console.log('Disabling declaration form');
                                            //             formik.setFieldValue('declaration_form', 0);
                                            //             setDeclarationAgreed(false);
                                            //         }
                                            //     }
                                            // }}
                                        />
                                        {formik.errors.postcode && formik.touched.postcode && (
                                            <p className=" text-danger">{formik.errors.postcode}</p>
                                        )}
                                    </div>
                                </div> */}
                                            {/* <div className="mb-3 row">
                                    <label htmlFor="city" className="col-sm-3 col-form-label  fs-16">City / District</label>
                                    <div className="col-sm-9">
                                        <input type="text" name="city" value={formik.values.city} className={`form-control p-2 ${formik.errors.city && formik.touched.city && "error"}`} id="city" placeholder="Select City / District" disabled={showDeclarationPopup} onChange={formik.handleChange} />
                                        {formik.errors.city && formik.touched.city && (
                                            <p className=" text-danger">{formik.errors.city}</p>
                                        )}
                                    </div>
                                </div> */}
                                            {/* <div className="mb-3 row">
                                    <label htmlFor="state" className="col-sm-3 col-form-label  fs-16">State</label>
                                    <div className="col-sm-9">
                                        <Select
                                            type="text"
                                            styles={customStyles}
                                            name="state"
                                            className={`form-control-  p-2-  ${formik.errors.state && formik.touched.state && "error"}`}
                                            id="state"
                                            placeholder="Select State"
                                            value={stateOptions.filter(e => e.value == formik?.values?.state)}
                                            onChange={(e) => {
                                                formik.setFieldValue('state', e.value);
                                                
                                                const shouldEnableDeclaration = validatePostcodeForDeclaration(
                                                    formik.values.country,
                                                    e.value
                                                );
                                                
                                                if (shouldEnableDeclaration) {
                                                    formik.setFieldValue('declaration_form', 1);
                                                    formik.setFieldValue('declaration_agreed_at', '');
                                                    setShowDeclarationPopup(true);
                                                } else {
                                                    formik.setFieldValue('declaration_form', 0);
                                                    formik.setFieldValue('declaration_agreed_at', '');
                                                    setDeclarationAgreed(false);
                                                }
                                                
                                            }}
                                            isDisabled={showDeclarationPopup}
                                            options={stateOptions}
                                        />
                                        {formik.errors.state && formik.touched.state && (
                                            <p className=" text-danger">{formik.errors.state}</p>
                                        )}
                                    </div>
                                </div> */}
                                            {/* <div className="mb-3 row">
                                    <label htmlFor="country" className="col-sm-3 col-form-label  fs-16">Country</label>
                                    <div className="col-sm-9">
                                        <Select
                                            type="text"
                                            styles={customStyles}
                                            name="country"
                                            className={`form-control-  p-2-  ${formik.errors.country && formik.touched.country && "error"}`}
                                            id="country"
                                            placeholder="Select Country"
                                            value={CountryOptions.filter(e => e.value == formik?.values?.country)}
                                            onChange={(e) => {
                                                formik.setFieldValue('country', e.value);
                                                formik.setFieldValue('cod_collection_value', 0);
                                                formik.setFieldValue('declaration_agreed_at', '');
                                                
                                                // Check if declaration form should be enabled for the new country
                                                const shouldEnableDeclaration = validatePostcodeForDeclaration(
                                                    e.value,
                                                    formik.values.state
                                                );
                                                
                                                if (shouldEnableDeclaration) {
                                                    formik.setFieldValue('declaration_form', 1);
                                                    setShowDeclarationPopup(true);
                                                } else {
                                                    formik.setFieldValue('declaration_form', 0);
                                                    setDeclarationAgreed(false);
                                                }
                                                
                                                formik.setFieldValue('state', '');
                                            }}
                                            isDisabled={showDeclarationPopup}
                                            options={CountryOptions}
                                        />
                                        {formik.errors.country && formik.touched.country && (
                                            <p className=" text-danger">{formik.errors.country}</p>
                                        )}
                                    </div>
                                </div> */}
                                        </div>
                                        <div className="mb-3 row gap-0 column-gap-2">
                                            <label className="col-sm-4 col-form-label fs-16">Bank Account Number</label>
                                            <div className="col-sm-7">
                                                <input
                                                    type="text"
                                                    name="bank_account_number"
                                                    className={`form-control p-2 ${formik.errors.bank_account_number && formik.touched.bank_account_number && "error"}`}
                                                    value={formik.values.bank_account_number}
                                                    onChange={formik.handleChange}
                                                    placeholder="Enter bank account number"
                                                />
                                                {formik.errors.bank_account_number && formik.touched.bank_account_number && (
                                                    <p className="text-danger">{formik.errors.bank_account_number}</p>
                                                )}
                                            </div>
                                        </div>

                                <div className="mb-3 row gap-0 column-gap-2">
                                    <label className="col-sm-4 col-form-label fs-16">Weekend Delivery</label>
                                    <div className="col-sm-7">
                                        <div className="form-check form-switch">
                                            <input
                                                type="checkbox"
                                                name="weekend_delivery"
                                                className="form-check-input"
                                                role="switch"
                                                checked={formik.values.weekend_delivery === 1 || formik.values.weekend_delivery === true}
                                                onChange={(e) => formik.setFieldValue('weekend_delivery', e.target.checked ? 1 : 0)}
                                            />
                                        </div>
                                        {formik.errors.weekend_delivery && formik.touched.weekend_delivery && (
                                            <p className="text-danger">{formik.errors.weekend_delivery}</p>
                                        )}
                                    </div>
                                </div>
                                <div className="mb-3 row gap-0 column-gap-2">
                                    <label htmlFor="parcel_description" className="col-sm-4 col-form-label fs-16">Parcel Description</label>
                                    <div className="col-sm-7">
                                        <textarea
                                            type="text"
                                            name="parcel_description"
                                            value={formik.values.parcel_description}
                                            className={`form-control p-2 ${formik.errors.parcel_description && formik.touched.parcel_description && "error"}`}
                                            id="parcel_description"
                                            placeholder="Insert short description"
                                            onChange={formik.handleChange}
                                        />
                                        {formik.errors.parcel_description && formik.touched.parcel_description && (
                                            <p className="text-danger">{formik.errors.parcel_description}</p>
                                        )}
                                    </div>
                                </div>
                                {/* Declaration form is auto-enabled based on postcode - no UI toggle needed */}
                                {/* {isLoadingZipcodes && (
                                    <div className="mb-3 row gap-0 column-gap-2">
                                        <div className="col-sm-7 ms-auto">
                                            <div className="d-flex align-items-center">
                                                <div className="spinner-border spinner-border-sm me-2" role="status">
                                                    <span className="visually-hidden">Loading...</span>
                                                </div>
                                                <small className="text-muted">Loading zipcode data...</small>
                                            </div>
                                        </div>
                                    </div>
                                )} */}

                                {console.log('Declaration form value:', formik.values.declaration_form, 'Type:', typeof formik.values.declaration_form)}
                                {(formik.values.declaration_form === 1 || formik.values.declaration_form === true || formik.values.declaration_form === "1") && (
                                    <>
                                        <div className="mb-3 row gap-0 column-gap-2">
                                            <label className="col-sm-4 col-form-label fs-16">Name</label>
                                            <div className="col-sm-7">
                                                <input
                                                    type="text"
                                                    name="declaration_name"
                                                    className={`form-control p-2 ${formik.errors.declaration_name && formik.touched.declaration_name && "error"}`}
                                                    value={formik.values.declaration_name}
                                                    onChange={formik.handleChange}
                                                    placeholder="Enter name"
                                                />
                                                {formik.errors.declaration_name && formik.touched.declaration_name && (
                                                    <p className="text-danger">{formik.errors.declaration_name}</p>
                                                )}
                                            </div>
                                        </div>
                                        <div className="mb-3 row gap-0 column-gap-2">
                                            <label className="col-sm-4 col-form-label fs-16">Identification Number</label>
                                            <div className="col-sm-7">
                                                <input
                                                    type="text"
                                                    name="identification_number"
                                                    className={`form-control p-2 ${formik.errors.identification_number && formik.touched.identification_number && "error"}`}
                                                    value={formik.values.identification_number}
                                                    onChange={formik.handleChange}
                                                    placeholder="Enter identification number"
                                                />
                                                {formik.errors.identification_number && formik.touched.identification_number && (
                                                    <p className="text-danger">{formik.errors.identification_number}</p>
                                                )}
                                            </div>
                                        </div>

                                        <div className="mb-3 row gap-0 column-gap-2">
                                            <label className="col-sm-4 col-form-label fs-16">Product Item</label>
                                            <div className="col-sm-7">
                                                <select
                                                    name="product_item"
                                                    className={`form-select p-2 ${formik.errors.product_item && formik.touched.product_item && "error"}`}
                                                    value={formik.values.product_item || ''}
                                                    onChange={(e) => {
                                                        console.log('Product item selected:', e.target.value);
                                                        formik.handleChange(e);
                                                    }}
                                                >
                                                    <option value="">Select Product Item</option>

                                                    {/* Apparel & Fashion */}
                                                    <optgroup label="Apparel & Fashion">
                                                        <option value="Men's Fashion">Men's Fashion</option>
                                                        <option value="Women's Fashion">Women's Fashion</option>
                                                        <option value="Muslimah Fashion">Muslimah Fashion</option>
                                                        <option value="Kids & Baby Apparel">Kids & Baby Apparel</option>
                                                        <option value="Luxury Fashion">Luxury Fashion</option>
                                                        <option value="Accessories & Costume Jewellery">Accessories & Costume Jewellery</option>
                                                        <option value="Footwear">Footwear</option>
                                                        <option value="Bags & Wallets">Bags & Wallets</option>
                                                        <option value="Traditional & Cultural Wear">Traditional & Cultural Wear</option>
                                                    </optgroup>

                                                    {/* Food & Beverages */}
                                                    <optgroup label="Food & Beverages">
                                                        <option value="Packaged & Processed Food">Packaged & Processed Food</option>
                                                        <option value="Snacks & Confectionery">Snacks & Confectionery</option>
                                                        <option value="Instant & Ready-to-Eat Meals">Instant & Ready-to-Eat Meals</option>
                                                        <option value="Cooking Ingredients & Condiments">Cooking Ingredients & Condiments</option>
                                                        <option value="Beverages (Non-alcoholic)">Beverages (Non-alcoholic)</option>
                                                        <option value="Organic & Health Food">Organic & Health Food</option>
                                                    </optgroup>

                                                    {/* Home & Living */}
                                                    <optgroup label="Home & Living">
                                                        <option value="Furniture">Furniture</option>
                                                        <option value="Home Decor">Home Decor</option>
                                                        <option value="Lighting">Lighting</option>
                                                        <option value="Bedding & Mattresses">Bedding & Mattresses</option>
                                                        <option value="Bathroom Essentials">Bathroom Essentials</option>
                                                        <option value="Cleaning Tools & Supplies">Cleaning Tools & Supplies</option>
                                                    </optgroup>

                                                    {/* Kitchen & Dining */}
                                                    <optgroup label="Kitchen & Dining">
                                                        <option value="Cookware & Bakeware">Cookware & Bakeware</option>
                                                        <option value="Tableware & Cutlery">Tableware & Cutlery</option>
                                                        <option value="Kitchen Appliances">Kitchen Appliances</option>
                                                        <option value="Storage & Organisers">Storage & Organisers</option>
                                                    </optgroup>

                                                    {/* Mother & Baby */}
                                                    <optgroup label="Mother & Baby">
                                                        <option value="Maternity Wear">Maternity Wear</option>
                                                        <option value="Baby Apparel">Baby Apparel</option>
                                                        <option value="Baby Food & Formula">Baby Food & Formula</option>
                                                        <option value="Diapers & Baby Toiletries">Diapers & Baby Toiletries</option>
                                                        <option value="Baby Gear (Strollers, Carriers, etc.)">Baby Gear (Strollers, Carriers, etc.)</option>
                                                    </optgroup>

                                                    {/* Beauty & Personal Care */}
                                                    <optgroup label="Beauty & Personal Care">
                                                        <option value="Skincare">Skincare</option>
                                                        <option value="Hair Care">Hair Care</option>
                                                        <option value="Cosmetics & Makeup">Cosmetics & Makeup</option>
                                                        <option value="Fragrances">Fragrances</option>
                                                        <option value="Men's Grooming">Men's Grooming</option>
                                                        <option value="Bath & Body">Bath & Body</option>
                                                    </optgroup>

                                                    {/* Healthcare & Supplements */}
                                                    <optgroup label="Healthcare & Supplements">
                                                        <option value="Vitamins & Supplements">Vitamins & Supplements</option>
                                                        <option value="First Aid & Medical Supplies">First Aid & Medical Supplies</option>
                                                        <option value="Personal Hygiene">Personal Hygiene</option>
                                                        <option value="Medical Devices (Non-prescription)">Medical Devices (Non-prescription)</option>
                                                    </optgroup>

                                                    {/* Electronics & Gadgets */}
                                                    <optgroup label="Electronics & Gadgets">
                                                        <option value="Mobile Phones & Accessories">Mobile Phones & Accessories</option>
                                                        <option value="Computers & Laptops">Computers & Laptops</option>
                                                        <option value="Audio & Video Devices">Audio & Video Devices</option>
                                                        <option value="Gaming Consoles & Accessories">Gaming Consoles & Accessories</option>
                                                        <option value="Smart Home Devices">Smart Home Devices</option>
                                                    </optgroup>

                                                    {/* Automotive & Accessories */}
                                                    <optgroup label="Automotive & Accessories">
                                                        <option value="Car Accessories">Car Accessories</option>
                                                        <option value="Motorcycle Accessories">Motorcycle Accessories</option>
                                                        <option value="Car Care & Maintenance">Car Care & Maintenance</option>
                                                        <option value="Tyres & Rims (Non-regulated)">Tyres & Rims (Non-regulated)</option>
                                                    </optgroup>

                                                    {/* Entertainment & Hobbies */}
                                                    <optgroup label="Entertainment & Hobbies">
                                                        <option value="Books & Stationery">Books & Stationery</option>
                                                        <option value="Musical Instruments">Musical Instruments</option>
                                                        <option value="Arts & Crafts">Arts & Crafts</option>
                                                        <option value="Board Games & Puzzles">Board Games & Puzzles</option>
                                                        <option value="Collectibles">Collectibles</option>
                                                        <option value="DIY Tools">DIY Tools</option>
                                                    </optgroup>

                                                    {/* Pets & Supplies */}
                                                    <optgroup label="Pets & Supplies">
                                                        <option value="Pet Food">Pet Food</option>
                                                        <option value="Pet Toys">Pet Toys</option>
                                                        <option value="Pet Grooming Products">Pet Grooming Products</option>
                                                        <option value="Aquatic & Small Animal Supplies">Aquatic & Small Animal Supplies</option>
                                                    </optgroup>

                                                    {/* Sports & Outdoor */}
                                                    <optgroup label="Sports & Outdoor">
                                                        <option value="Sports Equipment">Sports Equipment</option>
                                                        <option value="Gym Accessories">Gym Accessories</option>
                                                        <option value="Outdoor & Camping Gear">Outdoor & Camping Gear</option>
                                                        <option value="Activewear & Sportswear">Activewear & Sportswear</option>
                                                    </optgroup>

                                                    {/* Islamic Lifestyle */}
                                                    <optgroup label="Islamic Lifestyle">
                                                        <option value="Halal Products">Halal Products</option>
                                                        <option value="Prayer Items">Prayer Items</option>
                                                        <option value="Modest Clothing">Modest Clothing</option>
                                                        <option value="Islamic Books & Media">Islamic Books & Media</option>
                                                    </optgroup>

                                                    {/* Household Essentials */}
                                                    <optgroup label="Household Essentials">
                                                        <option value="Detergents & Cleaning Supplies">Detergents & Cleaning Supplies</option>
                                                        <option value="Pest Control">Pest Control</option>
                                                        <option value="Tissue & Paper Products">Tissue & Paper Products</option>
                                                    </optgroup>

                                                    {/* Office & Stationery */}
                                                    <optgroup label="Office & Stationery">
                                                        <option value="Office Supplies">Office Supplies</option>
                                                        <option value="Printers & Scanners">Printers & Scanners</option>
                                                        <option value="Writing Instruments">Writing Instruments</option>
                                                        <option value="Filing & Storage Solutions">Filing & Storage Solutions</option>
                                                    </optgroup>

                                                    {/* Packaging & Industrial Supplies */}
                                                    <optgroup label="Packaging & Industrial Supplies">
                                                        <option value="Packaging Materials">Packaging Materials</option>
                                                        <option value="Safety Equipment">Safety Equipment</option>
                                                        <option value="Light Tools & Hardware">Light Tools & Hardware</option>
                                                    </optgroup>

                                                    {/* Business Services */}
                                                    <optgroup label="Business Services">
                                                        <option value="PR & Marketing Merchandise">PR & Marketing Merchandise</option>
                                                        <option value="Event Decorations">Event Decorations</option>
                                                        <option value="Corporate Gifts">Corporate Gifts</option>
                                                    </optgroup>

                                                    {/* Travel & Luggage */}
                                                    <optgroup label="Travel & Luggage">
                                                        <option value="Travel Bags & Suitcases">Travel Bags & Suitcases</option>
                                                        <option value="Travel Accessories">Travel Accessories</option>
                                                        <option value="Travel Bottles & Toiletries">Travel Bottles & Toiletries</option>
                                                    </optgroup>

                                                    {/* DIY, Tools & Hardware */}
                                                    <optgroup label="DIY, Tools & Hardware">
                                                        <option value="Power Tools">Power Tools</option>
                                                        <option value="Hand Tools">Hand Tools</option>
                                                        <option value="Plumbing & Electrical">Plumbing & Electrical</option>
                                                        <option value="Building Materials">Building Materials</option>
                                                        <option value="Safety & Protective Gear">Safety & Protective Gear</option>
                                                    </optgroup>

                                                    {/* Home Improvement & Renovation */}
                                                    <optgroup label="Home Improvement & Renovation">
                                                        <option value="Paints & Wallpapers">Paints & Wallpapers</option>
                                                        <option value="Doors, Windows & Accessories">Doors, Windows & Accessories</option>
                                                        <option value="Flooring Materials">Flooring Materials</option>
                                                        <option value="Sanitary Ware">Sanitary Ware</option>
                                                        <option value="Ceiling Fans & Fixtures">Ceiling Fans & Fixtures</option>
                                                    </optgroup>

                                                    {/* School & Educational Supplies */}
                                                    <optgroup label="School & Educational Supplies">
                                                        <option value="School Uniforms">School Uniforms</option>
                                                        <option value="Educational Toys & Flashcards">Educational Toys & Flashcards</option>
                                                        <option value="Stationery & Notebooks">Stationery & Notebooks</option>
                                                        <option value="Tuition & Learning Materials">Tuition & Learning Materials</option>
                                                    </optgroup>

                                                    {/* Wellness & Lifestyle */}
                                                    <optgroup label="Wellness & Lifestyle">
                                                        <option value="Yoga & Meditation Accessories">Yoga & Meditation Accessories</option>
                                                        <option value="Essential Oils & Diffusers">Essential Oils & Diffusers</option>
                                                        <option value="Massage Tools">Massage Tools</option>
                                                        <option value="Sleep Aids">Sleep Aids</option>
                                                        <option value="Stress Relief Products">Stress Relief Products</option>
                                                    </optgroup>

                                                    {/* Crafts, Handmade & DIY Kits */}
                                                    <optgroup label="Crafts, Handmade & DIY Kits">
                                                        <option value="Scrapbooking Supplies">Scrapbooking Supplies</option>
                                                        <option value="Beads & Sewing Materials">Beads & Sewing Materials</option>
                                                        <option value="Resin Art Supplies">Resin Art Supplies</option>
                                                        <option value="Pottery, Paint, and Drawing Kits">Pottery, Paint, and Drawing Kits</option>
                                                    </optgroup>

                                                    {/* Photography & Videography */}
                                                    <optgroup label="Photography & Videography">
                                                        <option value="Cameras">Cameras</option>
                                                        <option value="Tripods & Stabilizers">Tripods & Stabilizers</option>
                                                        <option value="Lighting Equipment">Lighting Equipment</option>
                                                        <option value="Photo Props & Backdrops">Photo Props & Backdrops</option>
                                                    </optgroup>

                                                    {/* F&B Business Use / Horeca Supplies */}
                                                    <optgroup label="F&B Business Use / Horeca Supplies">
                                                        <option value="Commercial Kitchenware">Commercial Kitchenware</option>
                                                        <option value="Food Packaging">Food Packaging</option>
                                                        <option value="Barista & Café Tools">Barista & Café Tools</option>
                                                        <option value="Disposable Utensils & Straws">Disposable Utensils & Straws</option>
                                                    </optgroup>

                                                    {/* Smart & IoT Devices */}
                                                    <optgroup label="Smart & IoT Devices">
                                                        <option value="Smart Plugs & Switches">Smart Plugs & Switches</option>
                                                        <option value="Smart Lighting">Smart Lighting</option>
                                                        <option value="Home Security Cameras">Home Security Cameras</option>
                                                        <option value="Smart Thermometers & Sensors">Smart Thermometers & Sensors</option>
                                                    </optgroup>

                                                    {/* Safety & Hygiene */}
                                                    <optgroup label="Safety & Hygiene">
                                                        <option value="Reusable Face Masks">Reusable Face Masks</option>
                                                        <option value="Disinfectants & Sanitisers">Disinfectants & Sanitisers</option>
                                                        <option value="Thermometers">Thermometers</option>
                                                        <option value="First Aid Kits">First Aid Kits</option>
                                                        <option value="Fire Extinguishers">Fire Extinguishers</option>
                                                    </optgroup>

                                                    {/* Mobility Devices & Accessories */}
                                                    <optgroup label="Mobility Devices & Accessories">
                                                        <option value="Bicycles">Bicycles</option>
                                                        <option value="Electric Scooters">Electric Scooters</option>
                                                        <option value="Bicycle Accessories">Bicycle Accessories</option>
                                                        <option value="Kids Ride-Ons">Kids Ride-Ons</option>
                                                    </optgroup>

                                                    {/* Seasonal & Party Supplies */}
                                                    <optgroup label="Seasonal & Party Supplies">
                                                        <option value="Festive Decorations">Festive Decorations</option>
                                                        <option value="Balloons">Balloons</option>
                                                        <option value="Candles & Props">Candles & Props</option>
                                                        <option value="Costumes & Party Hats">Costumes & Party Hats</option>
                                                    </optgroup>

                                                    {/* Corporate & Gifting */}
                                                    <optgroup label="Corporate & Gifting">
                                                        <option value="Customised Merchandise">Customised Merchandise</option>
                                                        <option value="Trophy & Awards">Trophy & Awards</option>
                                                        <option value="Corporate Stationery">Corporate Stationery</option>
                                                        <option value="Planners & Organisers">Planners & Organisers</option>
                                                    </optgroup>

                                                    {/* Art & Decor */}
                                                    <optgroup label="Art & Decor">
                                                        <option value="Wall Art & Prints">Wall Art & Prints</option>
                                                        <option value="Framing Materials">Framing Materials</option>
                                                        <option value="Sculptures & Handmade Decor">Sculptures & Handmade Decor</option>
                                                        <option value="Digital Artwork">Digital Artwork</option>
                                                    </optgroup>

                                                    {/* Lighting & Electrical */}
                                                    <optgroup label="Lighting & Electrical">
                                                        <option value="LED Bulbs">LED Bulbs</option>
                                                        <option value="Decorative Lights">Decorative Lights</option>
                                                        <option value="Power Extensions & Sockets">Power Extensions & Sockets</option>
                                                        <option value="Solar Garden Lights">Solar Garden Lights</option>
                                                    </optgroup>

                                                    {/* Digital & Downloadables */}
                                                    <optgroup label="Digital & Downloadables">
                                                        <option value="E-books & E-learning Content">E-books & E-learning Content</option>
                                                        <option value="Digital Art/Prints">Digital Art/Prints</option>
                                                        <option value="Software Licenses">Software Licenses</option>
                                                        <option value="Printable Templates">Printable Templates</option>
                                                    </optgroup>

                                                    {/* Hobby & Collector's Items */}
                                                    <optgroup label="Hobby & Collector's Items">
                                                        <option value="Trading Cards">Trading Cards</option>
                                                        <option value="Figurines & Models">Figurines & Models</option>
                                                        <option value="Model Kits">Model Kits</option>
                                                        <option value="Remote-Controlled Toys">Remote-Controlled Toys</option>
                                                    </optgroup>

                                                    {/* Gardening & Outdoor */}
                                                    <optgroup label="Gardening & Outdoor">
                                                        <option value="Seeds & Soil">Seeds & Soil</option>
                                                        <option value="Pots & Planters">Pots & Planters</option>
                                                        <option value="Fertilizers & Gardening Tools">Fertilizers & Gardening Tools</option>
                                                        <option value="Outdoor Furniture">Outdoor Furniture</option>
                                                    </optgroup>

                                                    {/* Gaming */}
                                                    <optgroup label="Gaming">
                                                        <option value="Game Consoles">Game Consoles</option>
                                                        <option value="Game Controllers & Accessories">Game Controllers & Accessories</option>
                                                        <option value="Gaming Chairs & Desks">Gaming Chairs & Desks</option>
                                                        <option value="In-game Merchandise">In-game Merchandise</option>
                                                    </optgroup>

                                                    {/* Document-Related Items */}
                                                    <optgroup label="Document-Related Items">
                                                        <option value="Folders">Folders</option>
                                                        <option value="Binders">Binders</option>
                                                        <option value="Stamps & Seal Kits">Stamps & Seal Kits</option>
                                                        <option value="Laminators">Laminators</option>
                                                        <option value="ID Holders & Card Slots">ID Holders & Card Slots</option>
                                                    </optgroup>
                                                </select>
                                                {formik.errors.product_item && formik.touched.product_item && (
                                                    <p className="text-danger">{formik.errors.product_item}</p>
                                                )}
                                            </div>

                                        </div>

                                        <div className="mb-3 row gap-0 column-gap-2">
                                            <label className="col-sm-4 col-form-label fs-16">Item Description</label>
                                            <div className="col-sm-7">
                                                <textarea
                                                    name="item_description"
                                                    className={`form-control p-2 ${formik.errors.item_description && formik.touched.item_description && "error"}`}
                                                    value={formik.values.item_description}
                                                    onChange={formik.handleChange}
                                                    placeholder="Enter item description"
                                                    rows={3}
                                                    style={{ resize: 'vertical' }}
                                                />
                                                {formik.errors.item_description && formik.touched.item_description && (
                                                    <p className="text-danger">{formik.errors.item_description}</p>
                                                )}
                                        </div>
                                        <div className='col-sm-12 border rounded-3 p-4'>
                                            <p className='fs-20 fw-bold'>Parcel Details</p>
                                            <div className="mb-3 row g-3">
                                                <div className="col-md-6">
                                                    <div className="row g-2">
                                                        <label className="col-4 col-form-label fs-16">Order No.</label>
                                                        <div className="col-8">
                                                            <input type="text" name="order_number" value={formik.values.order_number} className={`form-control p-2 ${formik.errors.order_number && formik.touched.order_number && "error"}`} id="order_number" placeholder="Insert Order number" onChange={formik.handleChange} />
                                                            {formik.errors.order_number && formik.touched.order_number && (
                                                                <p className=" text-danger">{formik.errors.order_number}</p>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="col-md-6">
                                                    <div className='row g-2'>
                                                        <label htmlFor="email" className="col-4 col-form-label fs-16">Weight (Kg)</label>
                                                        <div className="col-8">
                                                            <input
                                                                type="number"
                                                                onWheel={(e) => e.target.blur()} // scroll disable
                                                                onFocus={(e) => {
                                                                    if (formik.values.parcel_weight === 0 || e.target.value === '0') {
                                                                        formik.setFieldValue('parcel_weight', '');
                                                                    }
                                                                }}
                                                                name="parcel_weight"
                                                                value={formik.values.parcel_weight === 0 ? '' : formik.values.parcel_weight}
                                                                className={`form-control p-2 ${formik.errors.parcel_weight && formik.touched.parcel_weight && "error"}`}
                                                                id="parcel_weight"
                                                                placeholder="Insert weight"
                                                                min="0"
                                                                step="any"
                                                                disabled={showDeclarationPopup}
                                                                onChange={(e) => {
                                                                    if (e.target.value > 0 && e.target.value <= 0.5 && e.target.value != "") {
                                                                        formik.setFieldValue('parcel_weight', 0.5)
                                                                        return;
                                                                    } else if (e.target.value > 0.5 && e.target.value <= 1 && e.target.value != "") {
                                                                        formik.setFieldValue('parcel_weight', 1)
                                                                        return;
                                                                    } else if (e.target.value > 1 && e.target.value <= 1.5 && e.target.value != "") {
                                                                        formik.setFieldValue('parcel_weight', 1.5)
                                                                        return;
                                                                    } else if (e.target.value > 1.5 && e.target.value <= 2 && e.target.value != "") {
                                                                        formik.setFieldValue('parcel_weight', 2)
                                                                        return;
                                                                    } else {
                                                                        formik.setFieldValue('parcel_weight', Math.ceil(e.target.value))
                                                                    }
                                                                }}
                                                            />
                                                            {formik.errors.parcel_weight && formik.touched.parcel_weight && (
                                                                <p className="text-danger">{formik.errors.parcel_weight}</p>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="mb-3 row g-3">

                                                <div className='col-md-6'>
                                                    <div className="row g-2">
                                                        <label className="col-4 col-form-label fs-16">Product Item</label>
                                                        <div className="col-8">
                                                            <select
                                                                name="product_item"
                                                                className={`form-select p-2 ${formik.errors.product_item && formik.touched.product_item && "error"}`}
                                                                value={formik.values.product_item || ''}
                                                                onChange={(e) => {
                                                                    console.log('Product item selected:', e.target.value);
                                                                    formik.handleChange(e);
                                                                }}
                                                            >
                                                                <option value="">Select Product Item</option>
                                                                {renderProductCategories()}
                                                            </select>
                                                            {formik.errors.product_item && formik.touched.product_item && (
                                                                <p className="text-danger">{formik.errors.product_item}</p>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="col-md-6">
                                                    <div className="row g-2">
                                                        <label className="col-4 col-form-label fs-16">Size</label>
                                                        <div className="col-8">
                                                            <input type="text" name="parcel_size" value={formik.values.parcel_size} className={`form-control p-2 ${formik.errors.parcel_size && formik.touched.parcel_size && "error"}`} id="parcel_size" placeholder="Insert Product Size" disabled={showDeclarationPopup} onChange={formik.handleChange} />
                                                            {formik.errors.parcel_size && formik.touched.parcel_size && (
                                                                <p className=" text-danger">{formik.errors.parcel_size}</p>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="mb-3 row g-3">
                                                <div className="col-12">
                                                    <div className="row g-2">
                                                        <label htmlFor="street_name" className="col-2 col-form-label fs-16">Instructions</label>
                                                        <div className="col-10">
                                                            <textarea
                                                                name="instructions"
                                                                value={formik.values.instructions}
                                                                className={`form-control p-2 ${formik.errors.instructions && formik.touched.instructions && "error"}`}
                                                                id="instructions"
                                                                placeholder="Add delivery instructions"
                                                                onChange={formik.handleChange}
                                                            />
                                                            {formik.errors.instructions && formik.touched.instructions && (
                                                                <p className="text-danger">{formik.errors.instructions}</p>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="mb-3 row g-3">
                                                <div className="col-12">
                                                    <div className="row g-2">
                                                        <label htmlFor="street_name" className="col-2 col-form-label fs-16">COD</label>
                                                        <div className="col-10 form-check form-switch">
                                                            <input
                                                                type="checkbox"
                                                                name="delivery_type"
                                                                className="form-check-input me-2"
                                                                role="switch"
                                                                checked={formik.values.delivery_type === 1 || formik.values.delivery_type === true}
                                                                disabled={showDeclarationPopup}
                                                                onChange={(e) => formik.setFieldValue('delivery_type', e.target.checked ? 1 : 0)}
                                                            />
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                            {(formik.values.delivery_type === 1 || formik.values.delivery_type === true || formik.values.delivery_type === "1") && (
                                                <>
                                                    <div className="mb-3 row g-3">
                                                        <div className='col-md-6'>
                                                            <div className="row g-2">
                                                                <label className="col-4 col-form-label fs-16">Price (RM)</label>
                                                                <div className="col-8">
                                                                    <input
                                                                        type="number"
                                                                        onWheel={(e) => e.target.blur()} // scroll disable
                                                                        onKeyDown={(e) => {
                                                                            if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
                                                                                e.preventDefault();
                                                                            }
                                                                        }} // prevent arrow key changes
                                                                        onFocus={(e) => {
                                                                            if (formik.values.cod_price === 0 || e.target.value === '0') {
                                                                                formik.setFieldValue('cod_price', '');
                                                                            }
                                                                        }}
                                                                        name="cod_price"
                                                                        className={`form-control p-2 ${formik.errors.cod_price && formik.touched.cod_price && "error"}`}
                                                                        value={formik.values.cod_price}
                                                                        onChange={formik.handleChange}
                                                                        placeholder="Enter price"
                                                                        min="0"
                                                                        step="1"
                                                                    />
                                                                    {formik.errors.cod_price && formik.touched.cod_price && (
                                                                        <p className="text-danger">{formik.errors.cod_price}</p>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <div className='col-md-6'>
                                                            <div className="row g-2">
                                                                <label className="col-4 col-form-label fs-16">Payable Amount (RM)</label>
                                                                <div className="col-8">
                                                                    <input
                                                                        type="number"
                                                                        onWheel={(e) => e.target.blur()} // scroll disable
                                                                        onFocus={(e) => {
                                                                            if (formik.values.minimum_payable_amount === 0 || e.target.value === '0') {
                                                                                formik.setFieldValue('minimum_payable_amount', '');
                                                                            }
                                                                        }}
                                                                        onKeyDown={(e) => {
                                                                            if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
                                                                                e.preventDefault();
                                                                            }
                                                                        }} // prevent arrow key changes
                                                                        className="form-control p-2"
                                                                        name='minimum_payable_amount'
                                                                        value={formik?.values?.minimum_payable_amount}
                                                                        readOnly
                                                                    />
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                    {((formik?.values?.country == 'SG') || (formik?.values?.country == 'PH')) && <div className='col-md-6'>
                                                        <div className="row g-2 mb-3">
                                                            <label className="col-4 col-form-label fs-16">Cod Collection Value</label>
                                                            <div className="col-8">
                                                                <input
                                                                    type="number"
                                                                    onWheel={(e) => e.target.blur()} // scroll disable
                                                                    onFocus={(e) => {
                                                                        if (formik.values.cod_collection_value === 0 || e.target.value === '0') {
                                                                            formik.setFieldValue('cod_collection_value', '');
                                                                        }
                                                                    }}
                                                                    className="form-control p-2"
                                                                    name='cod_collection_value'
                                                                    value={formik?.values?.cod_collection_value}
                                                                    readOnly
                                                                />
                                                                {formik.errors.cod_price && formik.touched.cod_price && (
                                                                    <p className="text-danger">{formik.errors.cod_price}</p>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </div>}
                                                </>
                                            )}
                                            {(formik.values.delivery_type === 1 || formik.values.delivery_type === true || formik.values.delivery_type === "1") && (
                                                <div className="mb-3 row g-3">
                                                    <div className='col-md-6'>
                                                        <div className="row g-2">
                                                            <label className="col-4 col-form-label fs-16">SSM</label>
                                                            <div className="col-8">
                                                                <input type="text" name="ssm" value={formik.values.ssm} className={`form-control p-2 ${formik.errors.ssm && formik.touched.ssm && "error"}`} id="ssm" placeholder="Insert SSM" onChange={formik.handleChange} />
                                                                {formik.errors.ssm && formik.touched.ssm && (
                                                                    <p className=" text-danger">{formik.errors.ssm}</p>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <div className='col-md-6'>
                                                        <div className="row g-2">
                                                            <label className="col-4 col-form-label fs-16">IC</label>
                                                            <div className="col-8">
                                                                <input type="text" name="ic" value={formik.values.ic} className={`form-control p-2 ${formik.errors.ic && formik.touched.ic && "error"}`} id="ic" placeholder="Insert IC" onChange={formik.handleChange} />
                                                                {formik.errors.ic && formik.touched.ic && (
                                                                    <p className=" text-danger">{formik.errors.ic}</p>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>)}

                                            {(formik.values.delivery_type === 1 || formik.values.delivery_type === true || formik.values.delivery_type === "1") && (
                                                <>
                                                    <div className="mb-3 row g-3">
                                                        <div className='col-md-6'>
                                                            <div className="row g-2">
                                                                <label className="col-4 col-form-label fs-16">Bank Name</label>
                                                                <div className="col-8">
                                                                    <Select
                                                                        name="bank_name"
                                                                        className={`form-control- p-2- ${formik.errors.bank_name && formik.touched.bank_name && "error"}`}
                                                                        value={bankNameOptions.find(option => option.value === formik.values.bank_name)}
                                                                        onChange={(e) => formik.setFieldValue('bank_name', e.value)}
                                                                        options={bankNameOptions}
                                                                        placeholder="Select Bank Name"
                                                                        menuPortalTarget={document.body}
                                                                        menuPosition="fixed"
                                                                    />
                                                                    {formik.errors.bank_name && formik.touched.bank_name && (
                                                                        <p className="text-danger">{formik.errors.bank_name}</p>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <div className='col-md-6'>
                                                            <div className="row g-2">
                                                                <label className="col-4 col-form-label fs-16">Bank Account Name</label>
                                                                <div className="col-8">
                                                                    <input
                                                                        type="text"
                                                                        name="bank_account_name"
                                                                        className={`form-control p-2 ${formik.errors.bank_account_name && formik.touched.bank_account_name && "error"}`}
                                                                        value={formik.values.bank_account_name}
                                                                        onChange={formik.handleChange}
                                                                        placeholder="Enter bank account name"
                                                                    />
                                                                    {formik.errors.bank_account_name && formik.touched.bank_account_name && (
                                                                        <p className="text-danger">{formik.errors.bank_account_name}</p>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <div className="mb-3 row g-3">
                                                        <div className='col-md-6'>
                                                            <div className="row g-2">
                                                                <label className="col-4 col-form-label fs-16">Bank Account Number</label>
                                                                <div className="col-8">
                                                                    <input
                                                                        type="text"
                                                                        name="bank_account_number"
                                                                        className={`form-control p-2 ${formik.errors.bank_account_number && formik.touched.bank_account_number && "error"}`}
                                                                        value={formik.values.bank_account_number}
                                                                        onChange={formik.handleChange}
                                                                        placeholder="Enter bank account number"
                                                                    />
                                                                    {formik.errors.bank_account_number && formik.touched.bank_account_number && (
                                                                        <p className="text-danger">{formik.errors.bank_account_number}</p>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </>)}

                                            <div className="mb-3 row g-3">
                                                <div className="col-12">
                                                    <div className="row g-2">
                                                        <label htmlFor="insurance_enabled" className="col-2 col-form-label fs-16">Insurance</label>
                                                        <div className="col-10 form-check form-switch">
                                                            <input
                                                                type="checkbox"
                                                                name="insurance_enabled"
                                                                className="form-check-input me-2"
                                                                role="switch"
                                                                checked={formik.values.insurance_enabled === true || formik.values.insurance_enabled === 1}
                                                                disabled={showDeclarationPopup}
                                                                onChange={(e) => {
                                                                    formik.setFieldValue('insurance_enabled', e.target.checked);
                                                                    // if (!e.target.checked) {
                                                                    //     formik.setFieldValue('insurance_value', 0);
                                                                    // }
                                                                }}
                                                            />
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>

                                            {(formik.values.insurance_enabled === 1 || formik.values.insurance_enabled === true || formik.values.insurance_enabled === "1") && (
                                                <>
                                                    <div className="mb-3 row g-3">
                                                        <div className="col-md-6">
                                                            <div className="row g-2">
                                                                <label className="col-4 col-form-label fs-16">Value (RM)</label>
                                                                <div className="col-8">
                                                                    <input
                                                                        type="number"
                                                                        onWheel={(e) => e.target.blur()} // scroll disable
                                                                        onKeyDown={(e) => {
                                                                            if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
                                                                                e.preventDefault();
                                                                            }
                                                                        }} // prevent arrow key changes
                                                                        onFocus={(e) => {
                                                                            if (formik.values.insurance_value === 0 || e.target.value === '0') {
                                                                                formik.setFieldValue('insurance_value', '');
                                                                            }
                                                                        }}
                                                                        name="insurance_value"
                                                                        className={`form-control p-2 ${formik.errors.insurance_value && formik.touched.insurance_value && "error"}`}
                                                                        value={formik.values.insurance_value}
                                                                        onChange={(e) => handleInsuranceValueChange(e.target.value)}
                                                                        placeholder="RM 0.00"
                                                                        min="0"
                                                                        step="0.01"
                                                                        disabled={showDeclarationPopup}
                                                                    />
                                                                    {formik.errors.insurance_value && formik.touched.insurance_value && (
                                                                        <p className="text-danger">{formik.errors.insurance_value}</p>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <div className="col-md-6">
                                                            <div className="row g-2">
                                                                <label className="col-4 col-form-label fs-16">Percentage</label>
                                                                <div className="col-8">
                                                                    <input
                                                                        type="number"
                                                                        onWheel={(e) => e.target.blur()} // scroll disable
                                                                        onFocus={(e) => {
                                                                            if (formik.values.insurance_percentage === 0 || e.target.value === '0') {
                                                                                formik.setFieldValue('insurance_percentage', '');
                                                                            }
                                                                        }}
                                                                        name="insurance_percentage"
                                                                        className={`form-control p-2 ${formik.errors.insurance_percentage && formik.touched.insurance_percentage && "error"}`}
                                                                        value={formik.values.insurance_percentage}
                                                                        onChange={(e) => handleInsurancePercentageChange(e.target.value)}
                                                                        placeholder="1.5%"
                                                                        min="0"
                                                                        step="0.1"
                                                                        disabled={showDeclarationPopup || (formik.values && (formik.values.country === 'MY' || formik.values.country === 'SG'))}
                                                                    />
                                                                    <small className="text-muted">
                                                                        Based on {formik.values.country === 'MY' ? 'Malaysia' : formik.values.country === 'SG' ? 'Singapore' : 'Selected Country'}
                                                                    </small>
                                                                    {formik.errors.insurance_percentage && formik.touched.insurance_percentage && (
                                                                        <p className="text-danger">{formik.errors.insurance_percentage}</p>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <div className="mb-3 row g-3">
                                                        <div className="col-md-6">
                                                            <div className="row g-2">
                                                                <label className="col-4 col-form-label fs-16">Total Insured (RM)</label>
                                                                <div className="col-8">
                                                                    <input
                                                                        type="number"
                                                                        onWheel={(e) => e.target.blur()} // scroll disable
                                                                        onFocus={(e) => {
                                                                            if (formik.values.insurance_amount === 0 || e.target.value === '0') {
                                                                                formik.setFieldValue('insurance_amount', '');
                                                                            }
                                                                        }}
                                                                        name="insurance_amount"
                                                                        className={`form-control p-2 ${formik.errors.insurance_amount && formik.touched.insurance_amount && "error"}`}
                                                                        value={formik.values.insurance_amount}
                                                                        readOnly
                                                                        placeholder="Calculated amount"
                                                                        disabled={showDeclarationPopup}
                                                                    />
                                                                    {formik.errors.insurance_amount && formik.touched.insurance_amount && (
                                                                        <p className="text-danger">{formik.errors.insurance_amount}</p>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </>
                                            )}

                                            {(user?.branch.is_cold_chain == 1 && !validatePostcodeForDeclaration(
                                                formik.values.country,
                                                formik.values.state
                                            )) && <div className="mb-3 row g-3">
                                                    <div className="col-12">
                                                        <div className="row g-2">
                                                            <label htmlFor="cold_chain_enabled" className="col-2 col-form-label fs-16">Cold Chain</label>
                                                            <div className="col-10 form-check form-switch">
                                                                <input
                                                                    type="checkbox"
                                                                    name="cold_chain_enabled"
                                                                    className="form-check-input me-2"
                                                                    role="switch"
                                                                    checked={formik.values.cold_chain_enabled === true || formik.values.cold_chain_enabled === 1}
                                                                    disabled={showDeclarationPopup}
                                                                    onChange={(e) => {
                                                                        formik.setFieldValue('cold_chain_enabled', e.target.checked);
                                                                        if (!e.target.checked) {
                                                                            formik.setFieldValue('cold_chain_amount', 0);
                                                                        }
                                                                    }}
                                                                />
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>}

                                            {(user?.branch.is_cold_chain == 1 && (formik.values.cold_chain_enabled === 1 || formik.values.cold_chain_enabled === true || formik.values.cold_chain_enabled === "1")) && (
                                                <>
                                                    <div className="mb-3 row g-3">
                                                        {/* <div className="col-md-6">
                                                            <div className="row g-2">
                                                                <label className="col-4 col-form-label fs-16">Value (RM)</label>
                                                                <div className="col-8">
                                                                    <input
                                                                        type="number"
                                                                        onWheel={(e) => e.target.blur()} // scroll disable
                                                                        onFocus={(e) => {
                                                                            if (formik.values.cold_chain_amount === 0 || e.target.value === '0') {
                                                                                formik.setFieldValue('cold_chain_amount', '');
                                                                            }
                                                                        }}
                                                                        name="cold_chain_amount"
                                                                        className={`form-control p-2 ${formik.errors.cold_chain_amount && formik.touched.cold_chain_amount && "error"}`}
                                                                        value={formik.values.cold_chain_amount}
                                                                        onChange={(e) => handleColdChainValueChange(e.target.value)}
                                                                        placeholder="RM 0.00"
                                                                        min="0"
                                                                        step="0.01"
                                                                        disabled={showDeclarationPopup}
                                                                    />
                                                                    {formik.errors.cold_chain_amount && formik.touched.cold_chain_amount && (
                                                                        <p className="text-danger">{formik.errors.cold_chain_amount}</p>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        </div> */}

                                                        <div className="col-md-6">
                                                            <div className='row g-2'>
                                                                <label className="col-4 col-form-label fs-16">Temperature</label>
                                                                <div className="col-8">
                                                                    <Select
                                                                        type="text"
                                                                        styles={customStyles}
                                                                        name="temperature_range"
                                                                        className={`w-100 ${formik.errors.temperature_range && formik.touched.temperature_range && "error"}`}
                                                                        classNamePrefix="select"
                                                                        id="temperature_range"
                                                                        placeholder="Select temperature range"
                                                                        value={temperatureOptions.find(e => e.value === formik.values.temperature_range)}
                                                                        onChange={(e) => formik.setFieldValue('temperature_range', e.value)}
                                                                        options={temperatureOptions}
                                                                        menuPortalTarget={document.body}
                                                                        menuPosition="absolute"
                                                                    />
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </>
                                            )}

                                            {/* <div className="mb-3 row g-3">
                                                <div className="col-12">
                                                    <div className="row g-2">
                                                        <label htmlFor="street_name" className="col-2 col-form-label fs-16">Parcel Description</label>
                                                        <div className="col-10">
                                                            <textarea
                                                                type="text"
                                                                name="parcel_description"
                                                                value={formik.values.parcel_description}
                                                                className={`form-control p-2 ${formik.errors.parcel_description && formik.touched.parcel_description && "error"}`}
                                                                id="parcel_description"
                                                                placeholder="Insert short description"
                                                                onChange={formik.handleChange}
                                                            />
                                                            {formik.errors.parcel_description && formik.touched.parcel_description && (
                                                                <p className="text-danger">{formik.errors.parcel_description}</p>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div> */}
                                            {(formik.values.declaration_form === 1 || formik.values.declaration_form === true || formik.values.declaration_form === "1") && (
                                                <>
                                                    <div className="mb-4">
                                                        <h5 className="fw-bold text-primary border-bottom pb-2">Declaration Form Details</h5>
                                                    </div>
                                                    <div className="mb-3 row g-3">
                                                        <div className='col-md-6'>
                                                            <div className="row g-2">
                                                                <label className="col-4 col-form-label fs-16">Name</label>
                                                                <div className="col-8">
                                                                    <input
                                                                        type="text"
                                                                        name="declaration_name"
                                                                        className={`form-control p-2 ${formik.errors.declaration_name && formik.touched.declaration_name && "error"}`}
                                                                        value={formik.values.declaration_name}
                                                                        onChange={formik.handleChange}
                                                                        placeholder="Enter name"
                                                                    />
                                                                    {formik.errors.declaration_name && formik.touched.declaration_name && (
                                                                        <p className="text-danger">{formik.errors.declaration_name}</p>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <div className='col-md-6'>
                                                            <div className="row g-2">
                                                                <label className="col-4 col-form-label fs-16">Identification Number</label>
                                                                <div className="col-8">
                                                                    <input
                                                                        type="text"
                                                                        name="identification_number"
                                                                        className={`form-control p-2 ${formik.errors.identification_number && formik.touched.identification_number && "error"}`}
                                                                        value={formik.values.identification_number}
                                                                        onChange={formik.handleChange}
                                                                        placeholder="Enter identification number"
                                                                    />
                                                                    {formik.errors.identification_number && formik.touched.identification_number && (
                                                                        <p className="text-danger">{formik.errors.identification_number}</p>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <div className="mb-3 row g-3">
                                                        <div className='col-md-6'>
                                                            <div className="row g-2">
                                                                <label className="col-4 col-form-label fs-16">Product Item</label>
                                                                <div className="col-8">
                                                                    <select
                                                                        name="product_item"
                                                                        className={`form-select p-2 ${formik.errors.product_item && formik.touched.product_item && "error"}`}
                                                                        value={formik.values.product_item || ''}
                                                                        onChange={(e) => {
                                                                            console.log('Product item selected:', e.target.value);
                                                                            formik.handleChange(e);
                                                                        }}
                                                                    >
                                                                        <option value="">Select Product Item</option>
                                                                        {renderProductCategories()}
                                                                    </select>
                                                                    {formik.errors.product_item && formik.touched.product_item && (
                                                                        <p className="text-danger">{formik.errors.product_item}</p>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <div className="mb-3 row g-3">
                                                        <div className="col-12">
                                                            <div className="row g-2">
                                                                <label htmlFor="street_name" className="col-2 col-form-label fs-16">Item Description</label>
                                                                <div className="col-10">
                                                                    <textarea
                                                                        name="item_description"
                                                                        className={`form-control p-2 ${formik.errors.item_description && formik.touched.item_description && "error"}`}
                                                                        value={formik.values.item_description}
                                                                        onChange={formik.handleChange}
                                                                        placeholder="Enter item description"
                                                                        rows={3}
                                                                        style={{ resize: 'vertical' }}
                                                                    />
                                                                    {formik.errors.item_description && formik.touched.item_description && (
                                                                        <p className="text-danger">{formik.errors.item_description}</p>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <div className="mb-3 row g-3">
                                                        <div className='col-md-6'>
                                                            <div className="row g-2">
                                                                <label className="col-4 col-form-label fs-16">Item Quantity</label>
                                                                <div className="col-8">
                                                                    <input
                                                                        type="number"
                                                                        onWheel={(e) => e.target.blur()} // scroll disable
                                                                        onFocus={(e) => {
                                                                            if (formik.values.item_quantity === 0 || e.target.value === '0') {
                                                                                formik.setFieldValue('item_quantity', '');
                                                                            }
                                                                        }}
                                                                        name="item_quantity"
                                                                        onKeyDown={(e) => {
                                                                            if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
                                                                                e.preventDefault();
                                                                            }
                                                                        }} // prevent arrow key changes
                                                                        className={`form-control p-2 ${formik.errors.item_quantity && formik.touched.item_quantity && "error"}`}
                                                                        value={formik.values.item_quantity}
                                                                        onChange={formik.handleChange}
                                                                        placeholder="Enter item quantity"
                                                                        min="1"
                                                                        step="1"
                                                                    />
                                                                    {formik.errors.item_quantity && formik.touched.item_quantity && (
                                                                        <p className="text-danger">{formik.errors.item_quantity}</p>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <div className='col-md-6'>
                                                            <div className="row g-2">
                                                                <label className="col-4 col-form-label fs-16">Item Price</label>
                                                                <div className="col-8">
                                                                    <input
                                                                        type="number"
                                                                        onWheel={(e) => e.target.blur()} // scroll disable
                                                                        onFocus={(e) => {
                                                                            if (formik.values.item_price === 0 || e.target.value === '0') {
                                                                                formik.setFieldValue('item_price', '');
                                                                            }
                                                                        }}
                                                                        name="item_price"
                                                                        onKeyDown={(e) => {
                                                                            if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
                                                                                e.preventDefault();
                                                                            }
                                                                        }} // prevent arrow key changes
                                                                        className={`form-control p-2 ${formik.errors.item_price && formik.touched.item_price && "error"}`}
                                                                        value={formik.values.item_price}
                                                                        onChange={formik.handleChange}
                                                                        placeholder="Enter item price"
                                                                        min="0"
                                                                        step="1"
                                                                    />
                                                                    {formik.errors.item_price && formik.touched.item_price && (
                                                                        <p className="text-danger">{formik.errors.item_price}</p>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <div className="mb-3 row g-3">
                                                        <div className='col-md-6'>
                                                            <div className="row g-2">
                                                                <label className="col-4 col-form-label fs-16">Item Image</label>
                                                                <div className="col-8">
                                                                    <input
                                                                        type="file"
                                                                        name="item_image"
                                                                        className={`form-control p-2 ${formik.errors.item_image && formik.touched.item_image && "error"}`}
                                                                        onChange={(event) => {
                                                                            handleFileChange(event, 'item_image');
                                                                            if (event.target.files && event.target.files[0]) {
                                                                                setExistingFiles({
                                                                                    ...existingFiles,
                                                                                    item_image_url: URL.createObjectURL(event.target.files[0])
                                                                                });
                                                                            } else {
                                                                                // Clear item_image_url when no file is selected
                                                                                setExistingFiles({
                                                                                    ...existingFiles,
                                                                                    item_image_url: ''
                                                                                });
                                                                            }
                                                                        }}
                                                                        accept="image/*"
                                                                    />
                                                                    {existingFiles.item_image_url && (
                                                                        <div className="mt-2">
                                                                            <img
                                                                                src={existingFiles.item_image_url}
                                                                                alt="Item Image"
                                                                                className="img-thumbnail mt-2"
                                                                                style={{ maxHeight: '100px' }}
                                                                                onError={(e) => {
                                                                                    console.error('Error loading item image:', e);
                                                                                    e.target.style.display = 'none';
                                                                                }}
                                                                            />
                                                                        </div>
                                                                    )}
                                                                    {formik.errors.item_image && formik.touched.item_image && (
                                                                        <p className="text-danger">{formik.errors.item_image}</p>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <div className='col-md-6'>
                                                            <div className="row g-2">
                                                                <label className="col-4 col-form-label fs-16">MSGS/ Commercial Invoice/ Packing List</label>
                                                                <div className="col-8">
                                                                    <input
                                                                        type="file"
                                                                        name="authorize_letter"
                                                                        className={`form-control p-2 ${formik.errors.authorize_letter && formik.touched.authorize_letter && "error"}`}
                                                                        onChange={(event) => {
                                                                            handleFileChange(event, 'authorize_letter');
                                                                            if (event.target.files && event.target.files[0]) {
                                                                                const file = event.target.files[0];
                                                                                setExistingFiles({
                                                                                    ...existingFiles,
                                                                                    authorize_letter_url: URL.createObjectURL(file),
                                                                                    authorize_letter_type: file.type
                                                                                });
                                                                            }
                                                                        }}
                                                                        accept="image/*,.pdf,.doc,.docx"
                                                                    />
                                                                    {console.log('Rendering MSGS/ Commercial Invoice/ Packing List section, existingFiles:', existingFiles)}
                                                                    {existingFiles.authorize_letter_url && (
                                                                        <div className="mt-2">
                                                                            {existingFiles.authorize_letter_type === 'application/pdf' ? (
                                                                                <div className="d-flex align-items-center gap-2">
                                                                                    <i className="bi bi-file-pdf text-danger fs-4"></i>
                                                                                    <a
                                                                                        href={existingFiles.authorize_letter_url}
                                                                                        target="_blank"
                                                                                        rel="noopener noreferrer"
                                                                                        className="text-decoration-none"
                                                                                    >
                                                                                        View MSGS/ Commercial Invoice/ Packing List (PDF)
                                                                                    </a>
                                                                                </div>
                                                                            ) : (
                                                                                <img
                                                                                    src={existingFiles.authorize_letter_url}
                                                                                    alt="MSGS/ Commercial Invoice/ Packing List"
                                                                                    className="img-thumbnail mt-2"
                                                                                    style={{ maxHeight: '100px' }}
                                                                                    onError={(e) => {
                                                                                        console.error('Error loading MSGS/ Commercial Invoice/ Packing List image:', e);
                                                                                        e.target.style.display = 'none';
                                                                                    }}
                                                                                />
                                                                            )}
                                                                        </div>
                                                                    )}
                                                                    {formik.errors.authorize_letter && formik.touched.authorize_letter && (
                                                                        <p className="text-danger">{formik.errors.authorize_letter}</p>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                    {(formik.values.country !== 'MY') &&
                                                        <div className='row mt-2'>
                                                            {((formik.values.items && formik.values.items.length > 0) ? formik.values.items : [{ item_name: '', quantity: '', value: '' }]).map((item, index) => (
                                                                <div key={index} className='row' >

                                                                    <div className='col-sm-4'>
                                                                        <div className="row g-2">
                                                                            <label className="col-sm-3 col-form-label fs-16">Item Name</label>
                                                                            <div className="col-sm-9">
                                                                                <input
                                                                                    type="text"
                                                                                    id={`item_name_${index}`}
                                                                                    className={`form-control p-2 ${formik.touched.items?.[index]?.item_name &&
                                                                                        formik.errors.items?.[index]?.item_name ? 'is-invalid' : ''
                                                                                        }`}
                                                                                    value={item.item_name}
                                                                                    onChange={(e) => {
                                                                                        formik.setFieldValue(`items.${index}.item_name`, e.target.value);
                                                                                    }}
                                                                                    placeholder="Enter item name"
                                                                                />
                                                                                {formik.touched.items?.[index]?.item_name &&
                                                                                    formik.errors.items?.[index]?.item_name && (
                                                                                        <div className="invalid-feedback">
                                                                                            {formik.errors.items[index].item_name}
                                                                                        </div>
                                                                                    )}
                                                                            </div>
                                                                        </div>
                                                                    </div>

                                                                    <div className='col-sm-4'>
                                                                        <div className="row g-2">
                                                                            <label className="col-sm-3 col-form-label fs-16">Quantity</label>
                                                                            <div className="col-sm-9">
                                                                                <input
                                                                                    type="number"
                                                                                    onWheel={(e) => e.target.blur()} // scroll disable
                                                                                    onFocus={(e) => {
                                                                                        if (formik.values.quantity === 0 || e.target.value === '0') {
                                                                                            formik.setFieldValue('quantity', '');
                                                                                        }
                                                                                    }}
                                                                                    onKeyDown={(e) => {
                                                                                        if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
                                                                                            e.preventDefault();
                                                                                        }
                                                                                    }} // prevent arrow key changes
                                                                                    id={`quantity_${index}`}
                                                                                    className={`form-control p-2 ${formik.touched.items?.[index]?.quantity &&
                                                                                        formik.errors.items?.[index]?.quantity ? 'is-invalid' : ''
                                                                                        }`}
                                                                                    value={item.quantity || ''}
                                                                                    onChange={(e) => {
                                                                                        const value = e.target.value ? Math.round(Number(e.target.value)) : '';
                                                                                        formik.setFieldValue(`items.${index}.quantity`, value);
                                                                                    }}
                                                                                    placeholder="Enter quantity"
                                                                                    min="1"
                                                                                    step="1"
                                                                                />
                                                                                {formik.touched.items?.[index]?.quantity &&
                                                                                    formik.errors.items?.[index]?.quantity && (
                                                                                        <div className="invalid-feedback">
                                                                                            {formik.errors.items[index].quantity}
                                                                                        </div>
                                                                                    )}
                                                                            </div>
                                                                        </div>
                                                                    </div>

                                                                    <div className='col-sm-4'>
                                                                        <div className="row g-2">
                                                                            <label className="col-sm-3 col-form-label fs-16">Value</label>
                                                                            <div className="col-sm-9">
                                                                                <input
                                                                                    type="number"
                                                                                    onWheel={(e) => e.target.blur()} // scroll disable
                                                                                    onFocus={(e) => {
                                                                                        if (formik.values.value === 0 || e.target.value === '0') {
                                                                                            formik.setFieldValue('value', '');
                                                                                        }
                                                                                    }}
                                                                                    onKeyDown={(e) => {
                                                                                        if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
                                                                                            e.preventDefault();
                                                                                        }
                                                                                    }} // prevent arrow key changes
                                                                                    id={`value_${index}`}
                                                                                    className={`form-control p-2 ${formik.touched.items?.[index]?.value &&
                                                                                        formik.errors.items?.[index]?.value ? 'is-invalid' : ''
                                                                                        }`}
                                                                                    value={item.value || ''}
                                                                                    step="any"
                                                                                    onChange={(e) => {
                                                                                        const value = e.target.value ? (Number(e.target.value)) : '';
                                                                                        formik.setFieldValue(`items.${index}.value`, value);
                                                                                    }}
                                                                                    placeholder="Enter value"
                                                                                    min="0"
                                                                                />
                                                                                {formik.touched.items?.[index]?.value &&
                                                                                    formik.errors.items?.[index]?.value && (
                                                                                        <div className="invalid-feedback">
                                                                                            {formik.errors.items[index].value}
                                                                                        </div>
                                                                                    )}
                                                                            </div>
                                                                        </div>
                                                                    </div>

                                                                    <div className="d-flex justify-content-end gap-2 me-5">
                                                                        {index !== 0 && (
                                                                            <button
                                                                                type="button"
                                                                                className="btn btn-sm btn-danger"
                                                                                disabled={formik.isSubmitting || loading}
                                                                                onClick={() => handleRemoveItem(index)}
                                                                            >
                                                                                <i className="bi bi-trash"></i>
                                                                            </button>
                                                                        )}
                                                                        {index === ((formik.values.items || [{ item_name: '', quantity: '', value: '' }]).length - 1) && (
                                                                            <button
                                                                                type="button"
                                                                                disabled={formik.isSubmitting || loading}
                                                                                className="btn btn-sm btn-primary"
                                                                                onClick={handleAddItem}
                                                                            >
                                                                                <i className="bi bi-plus"></i>
                                                                            </button>
                                                                        )}
                                                                    </div>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    )}

                                                </>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </form>
                </div>
            </div>
        </>
    );
});
export default ReceicerDetail;