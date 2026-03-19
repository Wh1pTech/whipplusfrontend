import { useState, useEffect } from 'react';
import { GetState } from "react-country-state-city";
import { CountryOptions } from '@/components/constants/AppConstant';
import { japanRegions, macauRegions } from '@/utils/addressUtils';
import { createValidationSchema } from './validation';

export const useAddressLocation = (formik) => {
    const [stateOptions, setStateOptions] = useState([]);
    const [loading, setLoading] = useState(false);

    // Update validation schema when country changes
    useEffect(() => {
        if (formik.values && formik.values.country) {
            const newSchema = createValidationSchema(formik.values.country);
            formik.setFieldValue('validationSchema', newSchema);
        }
    }, [formik.values.country, formik.values.item_image_url]); // Added item_image_url dependency based on original code

    // Fetch states when country changes
    useEffect(() => {
        if (formik.values && formik.values.country) {
            let option = CountryOptions.find(item => item.value === formik.values.country);
            if (option) {
                setLoading(true);
                GetState(parseInt(option.id)).then((result) => {
                    setLoading(false);
                    let states = result.map((item) => {
                        return {
                            value: item.name,
                            label: item.name,
                            isoCode: item.isoCode
                        }
                    })
                    if (states.length > 0) {
                        setStateOptions(states);
                    } else if (formik.values.country == 'JP') {
                        setStateOptions(japanRegions);
                    } else if (formik.values.country == 'MO') {
                        setStateOptions(macauRegions);
                    } else {
                        setStateOptions([]);
                    }
                });
            } else {
                // If country not found or default, maybe clear or handle default
                setStateOptions([]);
            }
        }
    }, [formik.values.country]);

    return {
        stateOptions,
        setStateOptions,
        loading,
        setLoading
    };
};
