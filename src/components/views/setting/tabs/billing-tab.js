import React, { useEffect, useRef, useState } from "react";
import PhoneInput from "react-phone-input-2";
import { useFormik } from "formik";
import * as yup from "yup";
import { getBillingAction, profile, UpdateUserBillingAction } from "@/components/actions";
import Select from "react-select";
import parsePhoneNumber from 'libphonenumber-js'
import Switch from "react-switch";
import { setUser } from "@/redux/auth/user.slice";
import { useDispatch } from "react-redux";
import { CountryOptions, StateOptions } from "@/components/constants/AppConstant";
import { GetState } from "react-country-state-city";
import { FormSkeleton } from "@/components/common/Skeleton";

const countryInitials = {
  us: 'US',
  in: 'IN',
};
const options = [
  { value: 'sole_proprietorship', label: 'Sole Proprietorship' },
  { value: 'partnership', label: 'Partnership' },
  { value: 'corporation', label: 'Corporation' },
  { value: 'limited_liability_company', label: 'Limited Liability Company' },
];
const customStyles = {
  control: (styles) => ({
    ...styles,
    minHeight: '42px',  // You can modify the height here

  }),
};
const schema = yup.object().shape({
  business_name: yup.string().required('Business name is a required field'),
  // business_registration_number: yup.string().required('Registration number is a required field'),
  business_type: yup.string().required('Business  type is a required field'),
  business_address: yup.string().required('Address is a required field'),
  email: yup.string().email().required("Email is required"),
  contact_number: yup.number('enter numbers only').required('Contact number is a required field'),
  mobile_number: yup.number('enter numbers only').required('Mobile number is a required field'),
  whatsapp_number: yup.number("enter numbers only").required('Whatsapp number is a required field'),
  website: yup.string(),
  card_holder_name: yup.string().required('Card holder name is a required field'),
  card_bank_name: yup.string().required('Bank name is a required field'),
  card_number: yup.number('enter numbers only').required('Card Number  is a required field'),
  store_id: yup.string().required('Store ID is required'),
  user_name: yup.string(),
  ninja_branch_id: yup.string().required('Ninja branch ID is required'),
  is_cold_chain: yup.boolean(),
  post_code: yup.string().required('Post code is a required field'),
  country: yup.string().required('Country is a required field'),
  state: yup.string().required('State is a required field'),
  ninjavan_divisor: yup.number().integer().min(1).required('Ninjavan divisor is required'),
  ups_divisor: yup.number().integer().min(1).required('UPS divisor is required'),
});

function BillingTab() {
  const dispatch = useDispatch();
  const [isReadonly, setIsReadonly] = useState(true);
  const [billingData, setBillingData] = useState({});
  const contactInputRef = useRef(null);
  const mobileInputRef = useRef(null);
  const whatsappInputRef = useRef(null);
  const token = localStorage.getItem('auth_token');
  const [countryCode, setCountryCode] = useState({
    whatsapp_number: 'us',
    contact_number: 'us',
    mobile_number: 'us'
  }); // Default country code
  const [initials, setInitials] = useState({
    whatsapp_number: 'US',
    contact_number: 'US',
    mobile_number: 'US'
  }
  );
  const [stateOptions, setStateOptions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(false);
  const fetchBillingData = () => {
    if (token) {
      setPageLoading(true);
      getBillingAction((response, err) => {
        setPageLoading(false);
        if (response) {
          console.log(response.data);
          setBillingData(response.data);
        } else {
          console.log(err);
        }
      });
    }
  };

  useEffect(() => {
    fetchBillingData();
  }, [token]);

  const formik = useFormik({
    initialValues: {
      business_name: billingData && billingData.business_name ? billingData.business_name : "",
      business_registration_number: billingData && billingData.business_registration_number ? billingData.business_registration_number : "",
      business_type: billingData && billingData.business_type ? billingData.business_type : "",
      business_address: billingData && billingData.business_address ? billingData.business_address : "",
      email: billingData && billingData.email ? billingData.email : "",
      contact_number: billingData && billingData.contact_number ? billingData.contact_number : "",
      mobile_number: billingData && billingData.mobile_number ? billingData.mobile_number : "",
      whatsapp_number: billingData && billingData.whatsapp_number ? billingData.whatsapp_number : "",
      website: billingData && billingData.website ? billingData.website : "",
      card_holder_name: billingData && billingData.card_holder_name ? billingData.card_holder_name : "",
      card_bank_name: billingData && billingData.card_bank_name ? billingData.card_bank_name : "",
      card_number: billingData && billingData.card_number ? billingData.card_number : "",
      store_id: billingData && billingData.store_id ? billingData.store_id : "",
      user_name: billingData && billingData?.user?.user_name ? billingData?.user?.user_name : "",
      ninja_branch_id: billingData && billingData.ninja_branch_id ? billingData.ninja_branch_id : "",
      is_cold_chain: billingData && billingData.is_cold_chain ? billingData.is_cold_chain : false,
      post_code: billingData && billingData.post_code ? billingData.post_code : "",
      state: StateOptions.find(item => item.value === billingData?.state)?.value || billingData?.state || "",
      country: CountryOptions.find(item => item.value === billingData?.country)?.value || billingData?.country || "",
      ninjavan_divisor: billingData && billingData.ninjavan_divisor ? billingData.ninjavan_divisor : 5000,
      ups_divisor: billingData && billingData.ups_divisor ? billingData.ups_divisor : 5000,
    },
    enableReinitialize: true,
    validationSchema: schema,
    onSubmit: (values, actions) => {
      let payload = values;
      if (values.is_cold_chain) {
        payload.is_cold_chain = 1;
      } else {
        payload.is_cold_chain = 0;
      }
      actions.setSubmitting(true);
      UpdateUserBillingAction({ ...payload, id: billingData.id }, (response, err) => {
        if (response) {
          actions.setSubmitting(false);
          setIsReadonly(!isReadonly);
          fetchBillingData();
          profile((response, err) => {
            if (response) {
              dispatch(setUser({ ...response?.user, token: response?.token, branch: response?.branch, google2fa_auth: response?.google2fa_auth }));
            }
            if (err) {
              console.log(err);
            }
          });
        } else {
          console.log(err);
        }
      });

    }
  });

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

  const handleOnChange = (value, country, field) => {
    formik.setFieldValue(field, value)
    setInitials((prevState) => ({
      ...prevState,
      [field]: countryInitials[country.countryCode] || country.countryCode.toUpperCase(),
    }));
    setCountryCode((prevState) => ({
      ...prevState,
      [field]: country.countryCode || country.countryCode.toUpperCase(),
    }));
  };
  const handleSpanClick = (data) => {
    if (data === "contact") {
      const dropdownButton = contactInputRef.current?.querySelector('.selected-flag');
      if (dropdownButton) {
        dropdownButton.click();
      }
    }
    if (data === "whatsapp") {
      const dropdownButton = whatsappInputRef.current?.querySelector('.selected-flag');
      if (dropdownButton) {
        dropdownButton.click();
      }
    }
    if (data === "mobile") {
      const dropdownButton = mobileInputRef.current?.querySelector('.selected-flag');
      if (dropdownButton) {
        dropdownButton.click();
      }
    }

  };
  if (pageLoading) {
    return <FormSkeleton />;
  }

  return (
    <div>
      <form onSubmit={formik.handleSubmit}>
        <div className="d-flex flex-row align-items-center">
          <div>
            <h3 className="fs-18">Business information </h3>
            <p className="fs-14 text-lightgray mb-0">Update business details here.</p>
          </div>
          <div className="ms-auto">
            {isReadonly && <button className="btn btn- border bg-white p-2 px-3 fs-14 fw-semibold" onClick={() => setIsReadonly(!isReadonly)}><i className="bi bi-pencil me-2"></i>Edit</button>}
          </div>
        </div>
        <hr className="py-2" />
        <div className="mb-3 row">
          <label htmlFor="business_name" className="col-sm-4 col-form-label  fs-14">Business Name</label>
          <div className="col-sm-8">
            <input type="text" name="business_name" readOnly={isReadonly} value={formik.values.business_name} className={`form-control p-2 ${formik.errors.business_name && formik.touched.business_name && "error"}`} id="business_name" placeholder="ABC Enterprise" onChange={formik.handleChange} />
            {formik.errors.business_name && formik.touched.business_name && (
              <p className=" text-danger">{formik.errors.business_name}</p>
            )}
          </div>
        </div>
        <div className="mb-3 row">
          <label htmlFor="user_name" className="col-sm-4 col-form-label  fs-14">User Name</label>
          <div className="col-sm-8">
            <input type="text" name="user_name" readOnly={isReadonly} value={formik.values.user_name} className={`form-control p-2 ${formik.errors.user_name && formik.touched.user_name && "error"}`} id="user_name" placeholder="ABC Enterprise" onChange={formik.handleChange} />
            {formik.errors.user_name && formik.touched.user_name && (
              <p className=" text-danger">{formik.errors.user_name}</p>
            )}
          </div>
        </div>
        <div className="mb-3 row">
          <label htmlFor="ninja_branch_id" className="col-sm-4 col-form-label  fs-14">Ninja Branch ID</label>
          <div className="col-sm-8">
            <input type="text" name="ninja_branch_id" readOnly={isReadonly} value={formik.values.ninja_branch_id} className={`form-control p-2 ${formik.errors.ninja_branch_id && formik.touched.ninja_branch_id && "error"}`} id="ninja_branch_id" placeholder="Ninja Branch Id" onChange={formik.handleChange} />
            {formik.errors.ninja_branch_id && formik.touched.ninja_branch_id && (
              <p className=" text-danger">{formik.errors.ninja_branch_id}</p>
            )}
          </div>
        </div>
        <div className="mb-3 row">
          <label htmlFor="ninjavan_divisor" className="col-sm-4 col-form-label  fs-14">Ninjavan Divisor</label>
          <div className="col-sm-8">
            <input type="number" name="ninjavan_divisor" readOnly={isReadonly} value={formik.values.ninjavan_divisor} className={`form-control p-2 ${formik.errors.ninjavan_divisor && formik.touched.ninjavan_divisor && "error"}`} id="ninjavan_divisor" placeholder="5000" onChange={formik.handleChange} />
            {formik.errors.ninjavan_divisor && formik.touched.ninjavan_divisor && (
              <p className=" text-danger">{formik.errors.ninjavan_divisor}</p>
            )}
          </div>
        </div>
        <div className="mb-3 row">
          <label htmlFor="ups_divisor" className="col-sm-4 col-form-label  fs-14">UPS Divisor</label>
          <div className="col-sm-8">
            <input type="number" name="ups_divisor" readOnly={isReadonly} value={formik.values.ups_divisor} className={`form-control p-2 ${formik.errors.ups_divisor && formik.touched.ups_divisor && "error"}`} id="ups_divisor" placeholder="5000" onChange={formik.handleChange} />
            {formik.errors.ups_divisor && formik.touched.ups_divisor && (
              <p className=" text-danger">{formik.errors.ups_divisor}</p>
            )}
          </div>
        </div>


        <div className="mb-3 row">
          <label htmlFor="business_registration_number" className="col-sm-4 col-form-label fs-14">Business Registration Number</label>
          <div className="col-sm-8">
            <input type="text" name="business_registration_number" value={formik.values.business_registration_number} readOnly={isReadonly} className={`form-control p-2 ${formik.errors.business_registration_number && formik.touched.business_registration_number && "error"}`} id="business_registration_number" placeholder="Insert business registration number" onChange={formik.handleChange} />
            {formik.errors.business_registration_number && formik.touched.business_registration_number && (
              <p className=" text-danger">{formik.errors.business_registration_number}</p>
            )}
          </div>
        </div>
        <div className="mb-3 row">
          <label htmlFor="store_id" className="col-sm-4 col-form-label fs-14">Store ID</label>
          <div className="col-sm-8">
            <input
              type="text"
              name="store_id"
              readOnly={isReadonly}
              value={formik.values.store_id}
              onChange={formik.handleChange}
              className={`form-control p-2 ${formik.errors.store_id && formik.touched.store_id && "error"}`}
              id="store_id"
              placeholder="Enter store ID"
            />
            {formik.errors.store_id && formik.touched.store_id && (
              <p className="text-danger">{formik.errors.store_id}</p>
            )}
          </div>
        </div>
        <div className="mb-3 row">
          <label htmlFor="business_type" className="col-sm-4 col-form-label fs-14">Business Type</label>
          <div className="col-sm-8">
            <Select
              type="text"
              styles={customStyles}
              name="business_type"
              isDisabled={isReadonly}
              className={`form-control p-2 ${formik.errors.business_type && formik.touched.business_type && "error"}`}
              id="business_type"
              readOnly={isReadonly}
              placeholder="Business type"
              defaultValue={options.filter((item => item.value === formik.values.business_type))}
              value={options.filter((item => item.value === formik.values.business_type))}
              onChange={(e) => formik.setFieldValue('business_type', e.value)}
              options={options}
            />
            {/* <input type="text" name="business_type" readOnly={isReadonly} value={formik.values.business_type} onChange={formik.handleChange} className={`form-control p-2 ${formik.errors.business_type && formik.touched.business_type && "error"}`} id="business_type" placeholder="Business type" /> */}
            {formik.errors.business_type && formik.touched.business_type && (
              <p className=" text-danger">{formik.errors.business_type}</p>
            )}
          </div>
        </div>
        <div className="mb-3 row">
          <label htmlFor="post_code" className="col-sm-4 col-form-label fs-14">Post Code</label>
          <div className="col-sm-8">
            <input type="text" name="post_code" readOnly={isReadonly} value={formik.values.post_code} onChange={formik.handleChange} className={`form-control p-2 ${formik.errors.post_code && formik.touched.post_code && "error"}`} id="post_code" placeholder="Post Code" />
          </div>
        </div>
        <div className="mb-3 row">
          <label htmlFor="state" className="col-sm-4 col-form-label  fs-14">State</label>
          <div className="col-sm-8">
            <Select
              type="text"
              styles={customStyles}
              name="state"
              className={`form-control-  p-2-  ${formik.errors.state && formik.touched.state && "error"}`}
              id="state"
              placeholder="Select State"
              value={stateOptions.filter(e => e.value == formik?.values?.state)}
              onChange={(e) => {
                formik.setFieldValue('state', e.value)
              }}
              options={stateOptions}
            />
            {formik.errors.state && formik.touched.state && (
              <p className=" text-danger">{formik.errors.state}</p>
            )}
          </div>
        </div>
        <div className="mb-3 row">
          <label htmlFor="country" className="col-sm-4 col-form-label  fs-14">Country</label>
          <div className="col-sm-8">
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
              }}
              options={CountryOptions}
            />
            {formik.errors.country && formik.touched.country && (
              <p className=" text-danger">{formik.errors.country}</p>
            )}
          </div>
        </div>

        <div className="mb-3 row">
          <label htmlFor="business_address" className="col-sm-4 col-form-label fs-14">Business Address</label>
          <div className="col-sm-8">
            <textarea type="text" name="business_address" readOnly={isReadonly} value={formik.values.business_address} onChange={formik.handleChange} className={`form-control p-2 ${formik.errors.business_address && formik.touched.business_address && "error"}`} id="business_address" placeholder="Business address" />
            {formik.errors.business_address && formik.touched.business_address && (
              <p className=" text-danger">{formik.errors.business_address}</p>
            )}
          </div>
        </div>
        <hr className="text-lightgray" />
        <div className="mb-3 row">
          <label htmlFor="email" className="col-sm-4 col-form-label fs-14">Email</label>
          <div className="col-sm-8">
            <input type="email" name="email" readOnly={isReadonly} value={formik.values.email} onChange={formik.handleChange} className={`form-control p-2 ${formik.errors.email && formik.touched.email && "error"}`} id="email" placeholder="abc@email.com" />
            {formik.errors.email && formik.touched.email && (
              <p className=" text-danger">{formik.errors.email}</p>
            )}
          </div>
        </div>
        <div className="mb-3 row">
          <label htmlFor="contact_number" className="col-sm-4 col-form-label fs-14">Contact Number</label>
          <div className="col-sm-8" ref={contactInputRef}>
            <PhoneInput
              disabled={isReadonly}
              country={countryCode['contact_number']}
              containerclassName="custom-phone-input"
              enableAreaCodes={true}
              name="contact_number"
              id="contact_number"
              placeholder="Contact Number"
              disableCountryCode={false}
              countryCodeEditable={false}
              value={formik.values.contact_number}
              onChange={(value, country) => {
                handleOnChange(value, country, "contact_number")
              }}
              inputClass={` custom-phone-input form-control w-100 ${formik.errors.contact_number && formik.touched.contact_number && "error"}`}
              dropdownclassName=" border border-end-0"
            >
            </PhoneInput>
            <span className="selected-flag  country cursor-pointer" onClick={() => handleSpanClick('contact')}>{parsePhoneNumber("+" + formik.values?.contact_number)?.country || initials['contact_number']} <i className="bi bi-chevron-down "></i></span>
            {formik.errors.contact_number && formik.touched.contact_number && (
              <p className=" text-danger">{formik.errors.contact_number}</p>
            )}
          </div>
        </div>
        <div className="mb-3 row">
          <label htmlFor="mobile_number" className="col-sm-4 col-form-label fs-14">Mobile Number</label>
          <div className="col-sm-8" ref={mobileInputRef}>
            <PhoneInput
              disabled={isReadonly}
              country={countryCode['mobile_number']}
              containerclassName="custom-phone-input"
              enableAreaCodes={true}
              name="mobile_number"
              id="contact_number"

              placeholder="Mobile Number"
              disableCountryCode={false}
              countryCodeEditable={false}
              value={formik.values.mobile_number}
              onChange={(value, country) => handleOnChange(value, country, "mobile_number")}
              inputClass={` custom-phone-input form-control w-100 ${formik.errors.mobile_number && formik.touched.mobile_number && "error"}`}
              dropdownclassName=" border border-end-0"
            >
            </PhoneInput>
            <span className="selected-flag  country cursor-pointer" onClick={() => handleSpanClick('mobile')}>{parsePhoneNumber("+" + formik.values?.mobile_number)?.country || initials['mobile_number']} <i className="bi bi-chevron-down "></i></span>

            {formik.errors.mobile_number && formik.touched.mobile_number && (
              <p className=" text-danger fs-6">{formik.errors.mobile_number}</p>
            )}
          </div>
        </div>
        <div className="mb-3 row">
          <label htmlFor="whatsapp_number" className="col-sm-4 col-form-label fs-14">Whatsapp Number</label>
          <div className="col-sm-8" ref={whatsappInputRef}>
            <PhoneInput
              disabled={isReadonly}
              country={countryCode['whatsapp_number']}
              containerclassName="custom-phone-input"
              enableAreaCodes={true}
              name="whatsapp_number"
              id="whatsapp_number"
              placeholder="Whatsapp Number"
              disableCountryCode={false}
              countryCodeEditable={false}
              value={formik.values.whatsapp_number}
              onChange={(value, country) => handleOnChange(value, country, "whatsapp_number")}
              inputClass={` custom-phone-input form-control w-100 ${formik.errors.whatsapp_number && formik.touched.whatsapp_number && "error"}`}
              dropdownclassName=" border border-end-0"
            >
            </PhoneInput>
            <span className="selected-flag  country cursor-pointer" onClick={() => handleSpanClick('whatsapp')}>{parsePhoneNumber("+" + formik.values?.whatsapp_number)?.country || initials['whatsapp_number']} <i className="bi bi-chevron-down "></i></span>

            {formik.errors.whatsapp_number && formik.touched.whatsapp_number && (
              <p className=" text-danger">{formik.errors.whatsapp_number}</p>
            )}
          </div>
        </div>
        <div className="mb-3 row">
          <label htmlFor="website" className="col-sm-4 col-form-label fs-14">Website (Optional)</label>
          <div className="col-sm-8">
            <input type="text" readOnly={isReadonly} name="website" value={formik.values.website} onChange={formik.handleChange} className={`form-control p-2 ${formik.errors.website && formik.touched.website && "error"}`} id="website" placeholder="abc.com" />
            {formik.errors.website && formik.touched.website && (
              <p className=" text-danger">{formik.errors.website}</p>
            )}
          </div>
        </div>
        <p className="col-form-label fs-14 mb-3 ">Credit Card Details</p>
        <div className="mb-3 row">
          <label htmlFor="card_holder_name" className="col-sm-4 col-form-label fs-14">Card Holder Name</label>
          <div className="col-sm-8">
            <input type="text" name="card_holder_name" readOnly={isReadonly} value={formik.values.card_holder_name} onChange={formik.handleChange} className={`form-control p-2 ${formik.errors.card_holder_name && formik.touched.card_holder_name && "error"}`} id="card_holder_name" placeholder="abc@email.com" />
            {formik.errors.card_holder_name && formik.touched.card_holder_name && (
              <p className=" text-danger">{formik.errors.card_holder_name}</p>
            )}
          </div>
        </div>
        <div className="mb-3 row">
          <label htmlFor="card_bank_name" className="col-sm-4 col-form-label fs-14">Card Bank Name</label>
          <div className="col-sm-8">
            <input type="text" name="card_bank_name" readOnly={isReadonly} onChange={formik.handleChange} value={formik.values.card_bank_name} className={`form-control p-2 ${formik.errors.card_bank_name && formik.touched.card_bank_name && "error"}`} id="card_bank_name" placeholder="+601 2345 6789" />
            {formik.errors.card_bank_name && formik.touched.card_bank_name && (
              <p className=" text-danger">{formik.errors.card_bank_name}</p>
            )}
          </div>
        </div>
        <div className="mb-3 row">
          <label htmlFor="card_number" className="col-sm-4 col-form-label fs-14">Card Number</label>
          <div className="col-sm-8">
            <input type="text" name="card_number" readOnly={isReadonly} onChange={formik.handleChange} value={formik.values.card_number} className={`form-control p-2 ${formik.errors.card_number && formik.touched.card_number && "error"}`} id="card_number" placeholder="+601 2345 6789" />
            {formik.errors.card_number && formik.touched.card_number && (
              <p className=" text-danger">{formik.errors.card_number}</p>
            )}
          </div>
        </div>
        <div className="mb-3 row">
          <label htmlFor="is_cold_chain" className="col-sm-4 col-form-label fs-14">Is Cold Chain</label>
          <div className="col-sm-8">
            <Switch
              checked={formik.values.is_cold_chain}
              onChange={(checked) => {
                formik.setFieldValue('is_cold_chain', checked);
              }}
              name="is_cold_chain"
              onColor="#86d3ff"
              offColor="#ccc"
              disabled={isReadonly}
              uncheckedIcon={false}
              checkedIcon={false}
            />
            {formik.errors.is_cold_chain && formik.touched.is_cold_chain && (
              <p className=" text-danger">{formik.errors.is_cold_chain}</p>
            )}
          </div>
        </div>
        <div className="my-5 text-end">
          <button type="button" className="btn btn-light bg-white border-1 border-dark-subtle" onClick={() => setIsReadonly(true)}>Cancel</button>
          <button type="submit" disabled={formik.isSubmitting || isReadonly} className="btn btn-primary px-3 ms-3">Save</button>
        </div>
      </form>
    </div>
  );
}

export default BillingTab;