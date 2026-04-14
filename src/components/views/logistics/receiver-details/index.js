import Router from 'next/router';
import React, { useEffect, useState, useRef, forwardRef, useImperativeHandle, useMemo, useCallback } from 'react';
import { useFormik } from "formik";
import { createCustomerAddressAction, getCustomerAddressByPhoneAction, getPaymentMethods, SaveOrderAsDraftAction, updateActiveOrderAction, uploadUPSPaperlessDocumentAction } from '@/components/actions';
import { useSelector } from 'react-redux';
import { bankNameOptions, CountryOptions } from '@/components/constants/AppConstant';
import Select from "react-select";
import { GetState } from 'react-country-state-city';
import { addNewOrderAction, payemntMethodsSelectAction } from '@/components/actions/OrderActions';
import { isEastMalaysiaState, temperatureOptions, serviceProviderOptions, japanRegions, macauRegions, codSupportedCountries } from '@/utils/addressUtils';
import moment from 'moment';
import { FormSkeleton, SkeletonStyles } from '@/components/common/Skeleton';
import { toast } from 'react-toastify';
import DeclarationPopup from '@/components/modals/DeclarationPopup';
import { productCategories } from '@/utils/productCategories';
import { useUPSRating } from './hooks/useUPSRating';
import UPSRateSelector from './UPSRateSelector';
import { useAddressLocation } from './hooks/useAddressLocation';
import { useInsuranceLogic } from './hooks/useInsuranceLogic';
import { useCODLogic } from './hooks/useCODLogic';
import { createValidationSchema } from './hooks/validation';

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

// Transform product categories for react-select with groups
const getProductCategoriesOptions = () => {
    return productCategories.map((category) => ({
        label: category.label,
        options: category.options.map((option) => ({
            value: option,
            label: option
        }))
    }));
};

// Currency options for NinjaVan customs declaration (ISO 4217)
const CURRENCY_OPTIONS = [
    { value: 'USD', label: 'USD' },
    { value: 'SGD', label: 'SGD' },
    { value: 'MYR', label: 'MYR' },
    { value: 'IDR', label: 'IDR' },
    { value: 'VND', label: 'VND' },
    { value: 'PHP', label: 'PHP' },
    { value: 'THB', label: 'THB' },
    { value: 'MMK', label: 'MMK' },
];


const ReceicerDetail = forwardRef(({ address, order, orders, onSuccess }, ref) => {
    const user = useSelector(state => state.data.user);
    const [isDraft, setIsDraft] = useState(false);
    const [loading, setLoading] = useState(true);
    const [receivingAddress, setReceivingAddress] = useState({});
    const [orderData, setOrderData] = useState({});
    const activeOrderData = useSelector(state => state.data.activeOrderData);
    const [orderCount, setOrderCount] = useState(0);
    const [isAddOrder, setIsAddOrder] = useState(false);
    const nextThreeDays = useMemo(() => {
        return moment().add(3, 'days').format('YYYY-MM-DD');
    }, []);

    const productCategoriesOptions = useMemo(() => {
        return productCategories.map((category) => ({
            label: category.label,
            options: category.options.map((option) => ({
                value: option,
                label: option
            }))
        }));
    }, []);
    const [existingFiles, setExistingFiles] = useState({
        item_image_url: '',
        authorize_letter_url: '',
        authorize_letter_type: ''
    });
    const [showDeclarationPopup, setShowDeclarationPopup] = useState(false);
    const [declarationAgreed, setDeclarationAgreed] = useState(false);

    const [upsPaperlessFile, setUpsPaperlessFile] = useState(null);
    const [upsPaperlessDocumentType, setUpsPaperlessDocumentType] = useState('013');
    const [upsPaperlessUploadLoading, setUpsPaperlessUploadLoading] = useState(false);
    const [upsPaperlessDocumentIds, setUpsPaperlessDocumentIds] = useState([]);
    const [upsPaperlessUploadId, setUpsPaperlessUploadId] = useState(null);
    const [upsPaperlessCustomerContext, setUpsPaperlessCustomerContext] = useState('');



    const stateOptionsRef = useRef([]);
    const lastProcessedAddress = useRef(null);
    /** When set, suppress validation toast for this submit (API already showed message + setErrors). */
    const skipValidationToastForSubmitCountRef = useRef(null);

    const getBase64FromDataUrl = (value) => {
        if (!value || typeof value !== 'string') return '';
        const commaIdx = value.indexOf(',');
        return commaIdx >= 0 ? value.slice(commaIdx + 1) : value;
    };

    const getFileFormatFromName = (name) => {
        if (!name || typeof name !== 'string') return '';
        const parts = name.split('.');
        if (parts.length < 2) return '';
        return parts.pop().toLowerCase();
    };

    const getBase64FromFile = (file) =>
        new Promise((resolve, reject) => {
            if (!file) return resolve('');
            const reader = new FileReader();
            reader.onload = () => {
                const result = typeof reader.result === 'string' ? reader.result : '';
                resolve(getBase64FromDataUrl(result));
            };
            reader.onerror = reject;
            reader.readAsDataURL(file);
        });

    const handleUpsPaperlessUpload = async () => {
        if (!upsPaperlessFile) {
            toast.error('Please select a document file first.');
            return;
        }

        const fileName = upsPaperlessFile.name || 'Document';
        const fileFormat = getFileFormatFromName(fileName);
        if (!fileFormat) {
            toast.error('Unable to detect file format from file name.');
            return;
        }

        // UPS Shipment API (InternationalForms FormType=07) expects a PDF in IFR for the referenced DocumentID.
        if (fileFormat !== 'pdf') {
            toast.error('Please upload a PDF for UPS Paperless (custom invoice).');
            return;
        }

        setUpsPaperlessUploadLoading(true);
        try {
            const base64File = await getBase64FromFile(upsPaperlessFile);
            if (!base64File) {
                toast.error('Unable to read the selected file. Please try again.');
                return;
            }

            const customerContext = `${user?.id || ''}-${orderData?.id || ''}`.slice(0, 512);
            const payload = {
                UploadRequest: {
                    Request: {
                        TransactionReference: {
                            CustomerContext: customerContext,
                        },
                    },
                    UserCreatedForm: {
                        UserCreatedFormFileName: fileName,
                        UserCreatedFormFileFormat: fileFormat,
                        UserCreatedFormDocumentType: upsPaperlessDocumentType,
                        UserCreatedFormFile: base64File,
                    },
                },
            };

            const res = await uploadUPSPaperlessDocumentAction(payload, { transactionSrc: 'ecommercepwa' });
            const ids = res?.UploadResponse?.FormsHistoryDocumentID?.DocumentID || [];
            setUpsPaperlessDocumentIds(Array.isArray(ids) ? ids : [ids].filter(Boolean));
            const uploadId = res?.paperless_upload_id || null;
            setUpsPaperlessUploadId(uploadId);
            setUpsPaperlessCustomerContext(customerContext);
            if (uploadId) {
                try {
                    localStorage.setItem('ups_paperless_upload_id', String(uploadId));
                    localStorage.setItem('ups_paperless_customer_context', customerContext);
                } catch (e) {
                    // ignore
                }
            }
            toast.success('Uploaded to UPS Paperless Documents.');
        } catch (err) {
            console.error('UPS Paperless upload failed:', err);
            const message =
                err?.response?.data?.message ||
                err?.response?.data?.details?.response?.errors?.[0]?.message ||
                'Failed to upload document to UPS.';
            toast.error(message);
        } finally {
            setUpsPaperlessUploadLoading(false);
        }
    };
    const findProductItemOption = useCallback(
        (maybeValue) => {
            if (!maybeValue) return null;
            const rawValue = typeof maybeValue === 'object' ? maybeValue?.value : maybeValue;
            if (!rawValue) return null;

            for (const group of productCategoriesOptions || []) {
                const found = (group?.options || []).find((opt) => opt?.value === rawValue);
                if (found) return found;
            }
            return { value: rawValue, label: String(rawValue) };
        },
        [productCategoriesOptions]
    );

    // Function to validate postcode and auto-enable declaration form
    const validatePostcodeForDeclaration = useCallback((country, state) => {


        console.log('Validating for country:', country, 'state:', state);

        // For all countries except Malaysia (MY), enable declaration form
        if (country !== 'MY') {
            console.log('Non-Malaysia country, enabling declaration');
            return true;
        }

        // East Malaysia states that should show declaration form
        const eastMalaysiaStates = [
            'sabah',
            'sarawak',
            'labuan',
            'w.p. labuan',
            'wilayah persekutuan labuan'
        ];

        // Check if the state is in East Malaysia
        const isEastMalaysiaState = eastMalaysiaStates.includes(state?.toLowerCase()?.trim());
        console.log('Is East Malaysia state:', isEastMalaysiaState, 'State:', state);

        // If it's a East Malaysia state, show declaration form
        if (isEastMalaysiaState) {
            console.log('East Malaysia state detected, enabling declaration');
            return true;
        }
        console.log('Declaration form disabled');
        return false;
    }, []);

    const formik = useFormik({
        initialValues: {
            address_type: "receiving",
            mobile_number: receivingAddress && receivingAddress.mobile_number ? (receivingAddress.mobile_number || '') : '',
            name: receivingAddress && receivingAddress.name ? (receivingAddress.name || '') : '',
            email: receivingAddress && receivingAddress.email ? (receivingAddress.email || '') : '',
            // area: receivingAddress && receivingAddress.area ? (receivingAddress.area || '') : '',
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
            height: receivingAddress && receivingAddress.height ? receivingAddress.height : '',
            width: receivingAddress && receivingAddress.width ? receivingAddress.width : '',
            length: receivingAddress && receivingAddress.length ? receivingAddress.length : '',
            service_provider: receivingAddress && receivingAddress.service_provider ? receivingAddress.service_provider : 'Ninjavan',
            delivery_type: receivingAddress && receivingAddress.delivery_type ? (receivingAddress.delivery_type === 1 || receivingAddress.delivery_type === "1" || receivingAddress.delivery_type === true) ? 1 : 0 : 0,
            instructions: receivingAddress && receivingAddress.instructions ? (receivingAddress.instructions || '') : '',
            is_dangerous: receivingAddress && receivingAddress.is_dangerous ? (receivingAddress.is_dangerous === 1 || receivingAddress.is_dangerous === "1" || receivingAddress.is_dangerous === true) ? 1 : 0 : 0,
            cod_price: receivingAddress && receivingAddress.cod_price && parseFloat(receivingAddress.cod_price) > 0 ? parseFloat(receivingAddress.cod_price) : 0,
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
            is_cod: receivingAddress && receivingAddress.is_cod ? (receivingAddress.is_cod === 1 || receivingAddress.is_cod === "1" || receivingAddress.is_cod === true) ? 1 : 0 : 0,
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
            // Customs declaration (NinjaVan API 4.2 - International orders)
            // goods_currency: orderData && orderData.goods_currency ? orderData.goods_currency : 'USD',
            battery_present: orderData && (orderData.battery_present === 1 || orderData.battery_present === true || orderData.battery_present === "1"),
            liquid_present: orderData && (orderData.liquid_present === 1 || orderData.liquid_present === true || orderData.liquid_present === "1"),
            // trade_terms: orderData && orderData.trade_terms ? orderData.trade_terms : 'DDP',
            // tax_id: orderData && orderData.tax_id ? orderData.tax_id : '',
            // is_gst_included_in_goods_value: orderData && (orderData.is_gst_included_in_goods_value === 1 || orderData.is_gst_included_in_goods_value === true || orderData.is_gst_included_in_goods_value === "1"),
            // gst_registration_number: orderData && orderData.gst_registration_number ? orderData.gst_registration_number : '',
            // lvg_registration_number: orderData && orderData.lvg_registration_number ? orderData.lvg_registration_number : '',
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

            // When UPS is selected, pass the chosen rate fields to the backend
            if (values.service_provider === 'UPS' && selectedUpsRate) {
                payload.ups_service_code = selectedUpsRate.code;
                payload.ups_service_name = selectedUpsRate.name;
                payload.ups_rate_amount = selectedUpsRate.amount;
                payload.ups_rate_currency = selectedUpsRate.currency;
            }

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
            } else {
                // Disable COD when cold chain is enabled
                payload.delivery_type = 0;
                payload.cod_price = 0;
                payload.cod_collection_value = 0;
                payload.minimum_payable_amount = 0;
                payload.bank_name = '';
                payload.bank_account_number = '';
                payload.bank_account_name = '';
                payload.ssm = '';
                payload.ic = '';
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
                            toastId: 'order-form-api-error',
                            position: "top-right",
                            autoClose: 5000,
                            hideProgressBar: false,
                            closeOnClick: true,
                            pauseOnHover: true,
                        });
                    }
                    if (err && err?.response?.data?.error == "invalid_weight") {
                        skipValidationToastForSubmitCountRef.current = formik.submitCount;
                        formik.setErrors({ parcel_weight: "Invalid weight!" })
                    }
                    if (err && err?.response?.data?.error == "invalid_zip") {
                        skipValidationToastForSubmitCountRef.current = formik.submitCount;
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
                parcel_weight: 'Weight',
                cod_price: 'Price',
                minimum_payable_amount: 'Minimum Payable Amount',
                bank_name: 'Bank Name',
                bank_account_number: 'Bank Account Number',
                bank_account_name: 'Bank Account Name',
                identification_number: 'Identification Number',
                item_description: 'Please add item description',
                item_quantity: 'Item Quantity',
                item_price: 'Item Price',
                items: 'Items',
                declaration_name: 'Declaration Name',
                product_item: 'Please add product item',
                item_image: 'Item Image',
                ssm: 'SSM/IC',
                gst_registration_number: 'GST Registration Number',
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

    const { stateOptions, setStateOptions, loading: stateLoading } = useAddressLocation(formik);
    const { updateInsurancePercentage, handleInsuranceValueChange, handleInsurancePercentageChange } = useInsuranceLogic(formik, orderData, order);
    const { codRate, isCodCountry, resetCodFields } = useCODLogic(formik, activeOrderData);

    const {
        upsRates,
        selectedUpsRate,
        isUpsLoading,
        setSelectedUpsRate,
        handleFetchUPSRating,
    } = useUPSRating(formik, user?.branch);

    const isUpsReady = formik.values.service_provider !== 'UPS' || !!selectedUpsRate;

    const isDeclarationEnabled = (value) =>
        value === 1 || value === true || value === "1" || value === "true";

    const triggerSubmitWithDeclarationCheck = (event) => {
        if (event?.preventDefault) {
            event.preventDefault();
        }

        if (!isUpsReady) {
            toast.error('Please fetch and select a UPS shipping rate before confirming.');
            return;
        }

        if (isDeclarationEnabled(formik.values.declaration_form) && !declarationAgreed) {
            setShowDeclarationPopup(true);
            toast.error('Please agree to the declaration form before proceeding', {
                position: "top-right",
                autoClose: 5000,
                hideProgressBar: false,
                closeOnClick: true,
                pauseOnHover: true,
            });
            return;
        }

        formik.handleSubmit();
    };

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
            triggerSubmitWithDeclarationCheck();
        },
        isUpsReady,
    }));


    const triggerApiCall = useCallback((pastedValue) => {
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
                        // area: rest.area,
                        street_name: rest.street_name,
                        street_name_2: rest.street_name_2,
                        postcode: rest.postcode,
                        city: rest.city,
                        state: rest.state,
                        country: rest.country,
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
                } else {
                    setLoading(false);
                    formik.setFieldValue('name', '');
                    formik.setFieldValue('email', '');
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
    }, [formik, existingFiles, validatePostcodeForDeclaration]);
    useEffect(() => {
        setLoading(true);
        if (address) {
            console.log('Fetching customer address summary...');
            let response = {};
            response.data = {};
            response.data.receiving_address = address;
            if (response) {
                if (response.data.receiving_address) {
                    setReceivingAddress(response.data.receiving_address);
                    const address = response.data.receiving_address;
                    let formUpdates = {};

                    // Handle declaration form logic
                    if (address.state) {
                        const shouldEnableDeclaration = validatePostcodeForDeclaration(
                            address.country,
                            address.state,
                        );
                        if (shouldEnableDeclaration) {
                            formUpdates.declaration_form = 1;
                        }
                    }

                    if (address.declaration_agreed_at) {
                        formUpdates.declaration_agreed_at = address.declaration_agreed_at;
                        setDeclarationAgreed(true);
                    } else {
                        formUpdates.declaration_agreed_at = '';
                        setDeclarationAgreed(false);
                    }
                    // Handle existing files
                    if (address.item_image_url) {
                        formUpdates.item_image_url = address.item_image_url;
                        setExistingFiles(prev => ({ ...prev, item_image_url: address.item_image_url }));
                    } else {
                        // Clear item_image_url when no file is selected
                        setExistingFiles({
                            ...existingFiles,
                            item_image_url: ''
                        });
                    }
                    if (address.authorzie_letter_url) {
                        setExistingFiles(prev => ({ ...prev, authorize_letter_url: address.authorzie_letter_url }));
                    } else {
                        // Clear authorize_letter_url when no file is selected
                        setExistingFiles({
                            ...existingFiles,
                            authorize_letter_url: ''
                        });
                    }

                    // Batch update formik values
                    Object.keys(formUpdates).forEach(key => {
                        formik.setFieldValue(key, formUpdates[key], false); // aintain validation off for now
                    });

                    formik.validateForm(); // Manually trigger validation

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
        }
        setLoading(false);
    }, [address, order, orders]);

    const handlePhoneNumberPaste = useCallback((event, type) => {
        setLoading(true);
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
    }, [formik]);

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
            if (showDeclarationPopup) {
                toast.error('Please complete declaration before using smart paste.');
                return;
            }

            if (formik.values.declaration_form && !declarationAgreed) {
                setShowDeclarationPopup(true);
                toast.error('Please agree to the declaration form before using smart paste.');
                return;
            }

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

                // Ensure declaration logic is applied for smart-paste data
                const declarationCountry = parsedValues.country || formik.values.country;
                const declarationState = parsedValues.state || formik.values.state;
                if (declarationCountry && declarationState) {
                    const shouldEnableDeclaration = validatePostcodeForDeclaration(
                        declarationCountry,
                        declarationState
                    );
                    if (shouldEnableDeclaration) {
                        formik.setFieldValue('declaration_form', 1);
                        formik.setFieldValue('declaration_agreed_at', '');
                        setDeclarationAgreed(false);
                        setShowDeclarationPopup(true);
                    } else {
                        formik.setFieldValue('declaration_form', 0);
                        formik.setFieldValue('declaration_agreed_at', '');
                        setDeclarationAgreed(false);
                    }
                }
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

                let nextStateOptions = [];
                if (states.length > 0) {
                    nextStateOptions = states;
                } else if (formik.values.country == 'JP') {
                    nextStateOptions = [ // Japan - Based on seeder regions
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
                    ];
                } else if (formik.values.country == 'MO') {
                    nextStateOptions = [ // Macau - Based on seeder regions
                        { value: "macau", label: "MACAU" }
                    ];
                }

                setStateOptions(nextStateOptions);
            })
            .catch(() => {
                setStateOptions([]);
            })
            .finally(() => {
                setLoading(false);
            });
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
        if (!isCodCountry && (formik.values.delivery_type === 1 || formik.values.delivery_type === true || formik.values.delivery_type === "1")) {
            resetCodFields();
        }
    }, [isCodCountry, formik.values.delivery_type, formik.values.country]);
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

    // Disable COD when cold chain is enabled
    useEffect(() => {
        if (formik.values.cold_chain_enabled === true || formik.values.cold_chain_enabled === 1) {
            if (formik.values.delivery_type === 1 || formik.values.delivery_type === true) {
                resetCodFields();
            }
        }
    }, [formik.values.cold_chain_enabled]);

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
                    <form onSubmit={triggerSubmitWithDeclarationCheck}>
                        {loading ? <FormSkeleton /> : (
                            <div>
                                <div className="p-4">
                                    <div className='row g-2'>
                                        <div className='col-sm-12 border rounded-3 p-4'>
                                            <div className='d-flex align-items-center justify-content-between mb-2'>
                                                <p className='fs-20 fw-bold mb-0'>Receiver Details</p>
                                                <button
                                                    type="button"
                                                    className='btn btn-outline-primary btn-sm p-2 px-3 fw-semibold'
                                                    onClick={handleSmartPasteAddress}
                                                    disabled={showDeclarationPopup || (formik.values.declaration_form && !declarationAgreed)}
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
                                                                disabled={showDeclarationPopup}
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
                                                            <Select
                                                                name="product_item"
                                                                className={`${formik.errors.product_item && formik.touched.product_item && "error"}`}
                                                                classNamePrefix="select"
                                                                options={productCategoriesOptions}
                                                                value={findProductItemOption(formik.values.product_item)}
                                                                onChange={(selectedOption) => {
                                                                    console.log('Product item selected:', selectedOption);
                                                                    formik.setFieldValue('product_item', selectedOption ? selectedOption.value : '');
                                                                }}
                                                                onBlur={() => formik.setFieldTouched('product_item', true)}
                                                                placeholder="Select Product Item"
                                                                isSearchable={true}
                                                                isClearable={true}
                                                                styles={customStyles}
                                                                isDisabled={showDeclarationPopup}
                                                            />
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
                                                            <select
                                                                name="parcel_size"
                                                                value={formik.values.parcel_size}
                                                                className={`form-control p-2 ${formik.errors.parcel_size && formik.touched.parcel_size && "error"}`}
                                                                id="parcel_size"
                                                                disabled={showDeclarationPopup}
                                                                onChange={formik.handleChange}
                                                            >
                                                                <option value="">Select Size</option>
                                                                <option value="EXTRA SMALL">EXTRA SMALL</option>
                                                                <option value="SMALL">SMALL</option>
                                                                <option value="MEDIUM">MEDIUM</option>
                                                                <option value="LARGE">LARGE</option>
                                                                <option value="EXTRA LARGE">EXTRA LARGE</option>
                                                            </select>
                                                            {formik.errors.parcel_size && formik.touched.parcel_size && (
                                                                <p className=" text-danger">{formik.errors.parcel_size}</p>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="mb-3 row g-3">
                                                <div className="col-md-6">
                                                    <div className="row g-2">
                                                        <label className="col-4 col-form-label fs-16">Dimensions</label>
                                                        <div className="col-8">
                                                            <div className="input-group">
                                                                <input
                                                                    type="number"
                                                                    name="height"
                                                                    value={formik.values.height}
                                                                    className={`form-control p-2 ${formik.errors.height && formik.touched.height && "error"}`}
                                                                    placeholder="H"
                                                                    onChange={formik.handleChange}
                                                                />
                                                                <input
                                                                    type="number"
                                                                    name="width"
                                                                    value={formik.values.width}
                                                                    className={`form-control p-2 ${formik.errors.width && formik.touched.width && "error"}`}
                                                                    placeholder="W"
                                                                    onChange={formik.handleChange}
                                                                />
                                                                <input
                                                                    type="number"
                                                                    name="length"
                                                                    value={formik.values.length}
                                                                    className={`form-control p-2 ${formik.errors.length && formik.touched.length && "error"}`}
                                                                    placeholder="L"
                                                                    onChange={formik.handleChange}
                                                                />
                                                            </div>
                                                            {(formik.errors.height && formik.touched.height) || (formik.errors.width && formik.touched.width) || (formik.errors.length && formik.touched.length) ? (
                                                                <p className="text-danger">Invalid dimensions</p>
                                                            ) : null}
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="col-md-6">
                                                    <div className="row g-2">
                                                        <label className="col-4 col-form-label fs-16">Service Provider</label>
                                                        <div className="col-8">
                                                            <Select
                                                                name="service_provider"
                                                                value={serviceProviderOptions.find(option => option.value === formik.values.service_provider)}
                                                                onChange={(option) => formik.setFieldValue('service_provider', option.value)}
                                                                options={serviceProviderOptions}
                                                                styles={customStyles}
                                                                className={`w-100 ${formik.errors.service_provider && formik.touched.service_provider && "error"}`}
                                                                classNamePrefix="select"
                                                                isDisabled={showDeclarationPopup}
                                                            />
                                                            {formik.errors.service_provider && formik.touched.service_provider && (
                                                                <p className="text-danger">{formik.errors.service_provider}</p>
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
                                                                id="is_cod"
                                                                name="is_cod"
                                                                className={`form-check-input ${formik.errors.is_cod && formik.touched.is_cod && "error"} mt-0 cursor-pointer p-2`}
                                                                type="checkbox"
                                                                checked={formik.values.is_cod === 1 || formik.values.is_cod === true || formik.values.is_cod === "1"}
                                                                disabled={!isCodCountry || showDeclarationPopup || (formik.values.cold_chain_enabled === true || formik.values.cold_chain_enabled === 1) || (formik.values.service_provider === 'UPS')}
                                                                onChange={(e) => {
                                                                    const val = e.target.checked ? 1 : 0;
                                                                    formik.setFieldValue('is_cod', val);
                                                                    formik.setFieldValue('delivery_type', val);
                                                                }}
                                                            />
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                            {isCodCountry && (formik.values.is_cod === 1 || formik.values.is_cod === true || formik.values.is_cod === "1") && (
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
                                                                            console.log("cod_price onFocus! formik state:", formik.values.cod_price, "| typeof:", typeof formik.values.cod_price, "| Input value:", e.target.value);
                                                                            if (formik.values.cod_price == 0 || e.target.value == 0) {
                                                                                console.log("cod_price cleared due to 0 check");
                                                                                formik.setFieldValue('cod_price', '');
                                                                            }
                                                                        }}
                                                                        name="cod_price"
                                                                        className={`form-control p-2 ${formik.errors.cod_price && formik.touched.cod_price && "error"}`}
                                                                        value={formik.values.cod_price == 0 ? '' : formik.values.cod_price}
                                                                        onChange={(e) => {
                                                                            console.log("cod_price onChange! typed value:", e.target.value);
                                                                            formik.handleChange(e);
                                                                        }}
                                                                        placeholder="Enter price"
                                                                        min="0"
                                                                        step="any"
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
                                            {isCodCountry && (formik.values.is_cod === 1 || formik.values.is_cod === true || formik.values.is_cod === "1") && (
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

                                            {isCodCountry && (formik.values.is_cod === 1 || formik.values.is_cod === true || formik.values.is_cod === "1") && (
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
                                                                    const isChecked = e.target.checked;
                                                                    formik.setFieldValue('insurance_enabled', isChecked);
                                                                    if (isChecked && formik.values.country) {
                                                                        updateInsurancePercentage(formik.values.country);
                                                                    } else {
                                                                        formik.setFieldValue('insurance_value', '');
                                                                        formik.setFieldValue('insurance_percentage', 0);
                                                                    }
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
                                                                    className={`form-check-input ${formik.errors.cold_chain_enabled && formik.touched.cold_chain_enabled && "error"} mt-0 cursor-pointer p-2`}
                                                                    checked={formik.values.cold_chain_enabled === true || formik.values.cold_chain_enabled === 1}
                                                                    disabled={showDeclarationPopup || (formik.values.service_provider === 'UPS')}
                                                                    onChange={(e) => {
                                                                        formik.setFieldValue('cold_chain_enabled', e.target.checked);
                                                                        if (!e.target.checked) {
                                                                            formik.setFieldValue('cold_chain_amount', 0);
                                                                        } else {
                                                                            // Disable COD when cold chain is enabled
                                                                            resetCodFields();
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

                                            {/* Customs Declaration - International orders (NinjaVan API 4.2) */}
                                            {formik.values.country && formik.values.country !== 'MY' && (
                                                <>
                                                    <div className="mb-4 mt-3">
                                                        <h5 className="fw-bold text-primary border-bottom pb-2">Customs Declaration</h5>
                                                        <small className="text-muted">For international shipments. Required for NinjaVan cross-border orders.</small>
                                                    </div>
                                                    {/* <div className="mb-3 row g-3">
                                                        <div className="col-md-6">
                                                            <div className="row g-2">
                                                                <label className="col-4 col-form-label fs-16">Goods Currency</label>
                                                                <div className="col-8">
                                                                    <Select
                                                                        styles={customStyles}
                                                                        name="goods_currency"
                                                                        className="w-100"
                                                                        classNamePrefix="select"
                                                                        placeholder="Select currency"
                                                                        value={[{ value: 'USD', label: 'USD' }, { value: 'SGD', label: 'SGD' }, { value: 'MYR', label: 'MYR' }].find(e => e.value === formik.values.goods_currency) || { value: formik.values.goods_currency, label: formik.values.goods_currency }}
                                                                        onChange={(e) => formik.setFieldValue('goods_currency', e?.value || 'USD')}
                                                                        options={[{ value: 'USD', label: 'USD' }, { value: 'SGD', label: 'SGD' }, { value: 'MYR', label: 'MYR' }, { value: 'IDR', label: 'IDR' }, { value: 'VND', label: 'VND' }, { value: 'PHP', label: 'PHP' }, { value: 'THB', label: 'THB' }]}
                                                                        menuPortalTarget={document.body}
                                                                        menuPosition="absolute"
                                                                    />
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <div className="col-md-6">
                                                            <div className="row g-2">
                                                                <label className="col-4 col-form-label fs-16">Trade Terms</label>
                                                                <div className="col-8">
                                                                    <Select
                                                                        styles={customStyles}
                                                                        name="trade_terms"
                                                                        className="w-100"
                                                                        classNamePrefix="select"
                                                                        placeholder="Select trade terms"
                                                                        value={[{ value: 'DDP', label: 'DDP (Delivered Duty Paid)' }, { value: 'DDU', label: 'DDU (Delivered Duty Unpaid)' }].find(e => e.value === formik.values.trade_terms)}
                                                                        onChange={(e) => formik.setFieldValue('trade_terms', e?.value || 'DDP')}
                                                                        options={[{ value: 'DDP', label: 'DDP (Delivered Duty Paid)' }, { value: 'DDU', label: 'DDU (Delivered Duty Unpaid)' }]}
                                                                        menuPortalTarget={document.body}
                                                                        menuPosition="absolute"
                                                                    />
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div> */}
                                                    <div className="mb-3 row g-3">
                                                        <div className="col-md-6">
                                                            <div className="row g-2">
                                                                <label className="col-4 col-form-label fs-16">Battery Present</label>
                                                                <div className="col-8 form-check form-switch d-flex align-items-center">
                                                                    <input
                                                                        type="checkbox"
                                                                        name="battery_present"
                                                                        className="form-check-input me-2"
                                                                        checked={formik.values.battery_present === true || formik.values.battery_present === 1}
                                                                        onChange={(e) => formik.setFieldValue('battery_present', e.target.checked)}
                                                                    />
                                                                    <span className="fs-14">Contains battery items</span>
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <div className="col-md-6">
                                                            <div className="row g-2">
                                                                <label className="col-4 col-form-label fs-16">Liquid Present</label>
                                                                <div className="col-8 form-check form-switch d-flex align-items-center">
                                                                    <input
                                                                        type="checkbox"
                                                                        name="liquid_present"
                                                                        className="form-check-input me-2"
                                                                        checked={formik.values.liquid_present === true || formik.values.liquid_present === 1}
                                                                        onChange={(e) => formik.setFieldValue('liquid_present', e.target.checked)}
                                                                    />
                                                                    <span className="fs-14">Contains liquid items</span>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                    {/* <div className="mb-3 row g-3">
                                                        <div className="col-md-6">
                                                            <div className="row g-2">
                                                                <label className="col-4 col-form-label fs-16">Tax ID</label>
                                                                <div className="col-8">
                                                                    <input
                                                                        type="text"
                                                                        name="tax_id"
                                                                        className="form-control p-2"
                                                                        value={formik.values.tax_id || ''}
                                                                        onChange={formik.handleChange}
                                                                        placeholder="Consignee tax number (Indonesia/Vietnam)"
                                                                    />
                                                                </div>
                                                            </div>
                                                        </div>
                                                        {(formik.values.country === 'SG' || formik.values.country === 'MY') && (
                                                            <>
                                                                <div className="col-md-6">
                                                                    <div className="row g-2">
                                                                        <label className="col-4 col-form-label fs-16">GST Included</label>
                                                                        <div className="col-8 form-check form-switch d-flex align-items-center">
                                                                            <input
                                                                                type="checkbox"
                                                                                name="is_gst_included_in_goods_value"
                                                                                className="form-check-input me-2"
                                                                                checked={formik.values.is_gst_included_in_goods_value === true || formik.values.is_gst_included_in_goods_value === 1}
                                                                                onChange={(e) => formik.setFieldValue('is_gst_included_in_goods_value', e.target.checked)}
                                                                            />
                                                                            <span className="fs-14">GST included in goods value</span>
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                                {formik.values.is_gst_included_in_goods_value && (
                                                                    <div className="col-md-6">
                                                                        <div className="row g-2">
                                                                            <label className="col-4 col-form-label fs-16">GST Reg. No.</label>
                                                                            <div className="col-8">
                                                                                <input
                                                                                    type="text"
                                                                                    name="gst_registration_number"
                                                                                    className={`form-control p-2 ${formik.errors.gst_registration_number && formik.touched.gst_registration_number && "error"}`}
                                                                                    value={formik.values.gst_registration_number || ''}
                                                                                    onChange={formik.handleChange}
                                                                                    placeholder="GST registration number (Singapore)"
                                                                                    pattern="[A-Za-z0-9]*"
                                                                                    maxLength={255}
                                                                                />
                                                                                {formik.errors.gst_registration_number && formik.touched.gst_registration_number && (
                                                                                    <p className="text-danger">{formik.errors.gst_registration_number}</p>
                                                                                )}
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                )}
                                                                {formik.values.country === 'MY' && (
                                                                    <div className="col-md-6">
                                                                        <div className="row g-2">
                                                                            <label className="col-4 col-form-label fs-16">LVG Reg. No.</label>
                                                                            <div className="col-8">
                                                                                <input
                                                                                    type="text"
                                                                                    name="lvg_registration_number"
                                                                                    className="form-control p-2"
                                                                                    value={formik.values.lvg_registration_number || ''}
                                                                                    onChange={formik.handleChange}
                                                                                    placeholder="LVG registration number (Malaysia)"
                                                                                    pattern="[A-Za-z0-9]*"
                                                                                    maxLength={255}
                                                                                />
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                )}
                                                            </>
                                                        )}
                                                    </div> */}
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
                                                                    <Select
                                                                        name="product_item"
                                                                        className={`${formik.errors.product_item && formik.touched.product_item && "error"}`}
                                                                        classNamePrefix="select"
                                                                        options={productCategoriesOptions}
                                                                        value={findProductItemOption(formik.values.product_item)}
                                                                        onChange={(selectedOption) => {
                                                                            console.log('Product item selected:', selectedOption);
                                                                            formik.setFieldValue('product_item', selectedOption ? selectedOption.value : '');
                                                                        }}
                                                                        onBlur={() => formik.setFieldTouched('product_item', true)}
                                                                        placeholder="Select Product Item"
                                                                        isSearchable={true}
                                                                        isClearable={true}
                                                                        styles={customStyles}
                                                                    />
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
                                                                                setUpsPaperlessFile(file);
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
                                                                    {formik.values.service_provider === 'UPS' && (
                                                                        <div className="mt-2 d-flex flex-column gap-2">
                                                                            <div className="d-flex align-items-center gap-2 flex-wrap">
                                                                                <select
                                                                                    className="form-select form-select-sm"
                                                                                    style={{ maxWidth: 220 }}
                                                                                    value={upsPaperlessDocumentType}
                                                                                    onChange={(e) => setUpsPaperlessDocumentType(e.target.value)}
                                                                                    disabled={showDeclarationPopup}
                                                                                >
                                                                                    <option value="001">001 - Authorization Form</option>
                                                                                    <option value="002">002 - Commercial Invoice</option>
                                                                                    <option value="003">003 - Certificate of Origin</option>
                                                                                    <option value="004">004 - Export Accompanying Document</option>
                                                                                    <option value="005">005 - Export License</option>
                                                                                    <option value="006">006 - Import Permit</option>
                                                                                    <option value="007">007 - One Time USMCA</option>
                                                                                    <option value="008">008 - Other Document</option>
                                                                                    <option value="009">009 - Power of Attorney</option>
                                                                                    <option value="010">010 - Packing List</option>
                                                                                    <option value="011">011 - SED Document</option>
                                                                                    <option value="012">012 - Shipper's Letter of Instruction</option>
                                                                                    <option value="013">013 - Declaration</option>
                                                                                </select>
                                                                                <button
                                                                                    type="button"
                                                                                    className="btn btn-outline-primary btn-sm"
                                                                                    onClick={handleUpsPaperlessUpload}
                                                                                    disabled={
                                                                                        showDeclarationPopup ||
                                                                                        upsPaperlessUploadLoading ||
                                                                                        !upsPaperlessFile ||
                                                                                        !formik.values.authorize_letter
                                                                                    }
                                                                                >
                                                                                    {upsPaperlessUploadLoading ? 'Uploading…' : 'Upload to UPS'}
                                                                                </button>
                                                                            </div>
                                                                            {upsPaperlessDocumentIds.length > 0 && (
                                                                                <div className="text-muted small">
                                                                                    Forms History Document ID: {upsPaperlessDocumentIds.join(', ')}
                                                                                </div>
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

                                                        </div>}
                                                </>
                                            )}

                                            {formik.values.service_provider === 'UPS' && (
                                                <>
                                                    <div className="mb-3 row">
                                                        <div className="col-12">
                                                            <div className="row g-2">
                                                                <div className="col-2"></div>
                                                                <div className="col-10">
                                                                    <UPSRateSelector
                                                                        rates={upsRates}
                                                                        selectedRate={selectedUpsRate}
                                                                        isLoading={isUpsLoading}
                                                                        onSelect={setSelectedUpsRate}
                                                                        onFetch={handleFetchUPSRating}
                                                                        showWarning={!isUpsReady}
                                                                    />
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </>
                                            )}
                                        </div>

                                    </div>
                                </div>
                            </div>
                        )}
                    </form>
                </div >
            </div >
        </>
    );
});
export default ReceicerDetail;
