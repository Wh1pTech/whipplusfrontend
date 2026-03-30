import * as yup from "yup";

export const createValidationSchema = (country) => {
    const isDeclarationVisible = (declarationFormValue) =>
        declarationFormValue === 1 ||
        declarationFormValue === true ||
        declarationFormValue === "1" ||
        declarationFormValue === "true";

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
            is: (declaration_form) => isDeclarationVisible(declaration_form),
            then: () => yup.string().required('Please add item description')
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
        // product_item: yup.string().when('declaration_form', {
        //     is: (declaration_form) => isDeclarationVisible(declaration_form),
        //     then: () => yup.string().required('Please add product item'),
        //     otherwise: () => yup.string().nullable()
        // }),
        product_item: yup.string().required('Please add product item'),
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
        })
        .test('gst-number-required', 'GST registration number is required when GST is included in goods value.', function (values) {
            const { is_gst_included_in_goods_value, country, gst_registration_number } = values;
            if (country === 'SG' && (is_gst_included_in_goods_value === true || is_gst_included_in_goods_value === 1) && !gst_registration_number) {
                return this.createError({
                    path: 'gst_registration_number',
                    message: 'GST registration number is required when GST is included in goods value for Singapore.',
                });
            }
            return true;
        });
};
