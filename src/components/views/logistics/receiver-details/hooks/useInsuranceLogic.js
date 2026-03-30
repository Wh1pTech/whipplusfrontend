import { useEffect, useCallback } from 'react';
import { getInsurancePercentage } from '@/utils/addressUtils';

export const useInsuranceLogic = (formik, orderData, order) => {

    const updateInsurancePercentage = useCallback((country) => {
        const percentage = getInsurancePercentage(country);
        if (percentage) {
            formik.setFieldValue('insurance_percentage', percentage);
            // Recalculate insurance amount if value is already set
            if (formik.values.insurance_value > 0) {
                formik.setFieldValue('insurance_amount', (formik.values.insurance_value * percentage) / 100);
            }
        }
    }, [formik.values.insurance_value]);

    const handleInsuranceValueChange = useCallback((value) => {
        const numericValue = parseFloat(value) || 0;
        formik.setFieldValue('insurance_value', numericValue);
        if (formik.values.insurance_percentage) {
            formik.setFieldValue('insurance_amount', (numericValue * formik.values.insurance_percentage) / 100);
        }
    }, [formik.values.insurance_percentage]);

    const handleInsurancePercentageChange = useCallback((value) => {
        const numericValue = parseFloat(value) || 0;
        formik.setFieldValue('insurance_percentage', numericValue);
        if (formik.values.insurance_value > 0) {
            formik.setFieldValue('insurance_amount', (formik.values.insurance_value * numericValue) / 100);
        }
    }, [formik.values.insurance_value]);

    // Update insurance fields when order data changes
    useEffect(() => {
        if (orderData && orderData.insurance_value !== undefined) {
            const hasInsurance = parseFloat(orderData.insurance_value) > 0;
            formik.setFieldValue('insurance_enabled', hasInsurance);
            formik.setFieldValue('insurance_value', parseFloat(orderData.insurance_value) || 0);
        }

        if (orderData && orderData.cold_chain_amount !== undefined) {
            const hasColdChain = parseFloat(orderData.cold_chain_amount) > 0;
            formik.setFieldValue('cold_chain_enabled', hasColdChain);
            formik.setFieldValue('cold_chain_amount', parseFloat(orderData.cold_chain_amount) || 0);
            formik.setFieldValue('temperature_range', orderData.temperature_range);
        }
    }, [orderData]);

    // Update insurance fields when order prop changes
    useEffect(() => {
        if (order && order.insurance_value !== undefined) {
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
            const hasColdChain = parseFloat(order.cold_chain_amount) > 0;
            formik.setFieldValue('cold_chain_enabled', hasColdChain);
            setTimeout(() => {
                formik.setFieldValue('cold_chain_amount', parseFloat(order.cold_chain_amount) || 0);
                formik.setFieldValue('temperature_range', order.temperature_range);
            }, 100);
        }
    }, [order]);

    // Update insurance percentage when country or insurance enabled status changes
    useEffect(() => {
        if (formik.values.country && formik.values.insurance_enabled) {
            updateInsurancePercentage(formik.values.country);
        }
    }, [formik.values.country, formik.values.insurance_enabled, updateInsurancePercentage]);

    return {
        updateInsurancePercentage,
        handleInsuranceValueChange,
        handleInsurancePercentageChange
    };
};
