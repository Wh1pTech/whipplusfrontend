import { useState, useEffect, useCallback } from 'react';
import { payemntMethodsSelectAction } from '@/components/actions/OrderActions';
import { getPaymentMethods } from '@/components/actions/CartActions';
import { codSupportedCountries } from '@/utils/addressUtils';

export const useCODLogic = (formik, activeOrderData) => {
    const [codRate, setCodRate] = useState(null);
    const isCodCountry = codSupportedCountries.includes(formik.values.country);

    const resetCodFields = useCallback(() => {
        formik.setFieldValue('delivery_type', 0);
        formik.setFieldValue('cod_price', 0);
        formik.setFieldValue('cod_collection_value', 0);
        formik.setFieldValue('minimum_payable_amount', 0);
        formik.setFieldValue('bank_name', '');
        formik.setFieldValue('bank_account_number', '');
        formik.setFieldValue('bank_account_name', '');
        formik.setFieldValue('ssm', '');
        formik.setFieldValue('ic', '');
    }, [formik.setFieldValue]); // Added dependency

    const handlePaymentMethodSelection = useCallback((type) => {
        let paylaod = {
            payment_method: type == "cod" ? 'cod' : activeOrderData.payment_method == "cod" ? 'cash' : activeOrderData.payment_method || "cash",
        }
        payemntMethodsSelectAction(paylaod, (response, err) => {
        });
    }, [activeOrderData.payment_method]);

    // Handle payment method selection and reset fields on delivery type change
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
    }, [formik.values.delivery_type, handlePaymentMethodSelection]);

    // Reset COD fields if country is not supported
    useEffect(() => {
        if (!isCodCountry && (formik.values.delivery_type === 1 || formik.values.delivery_type === true || formik.values.delivery_type === "1")) {
            resetCodFields();
        }
    }, [isCodCountry, formik.values.delivery_type, formik.values.country, resetCodFields]);

    // Fetch payment methods (COD rate)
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

    // Calculate COD fields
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
    }, [formik.values.cold_chain_enabled, resetCodFields]);

    return {
        codRate,
        isCodCountry,
        resetCodFields
    };
};
