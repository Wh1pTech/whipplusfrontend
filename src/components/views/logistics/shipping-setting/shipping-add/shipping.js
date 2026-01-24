
import React, { useEffect, useRef, useState } from "react";
import { FormikProvider, useFormik } from "formik";
import * as yup from "yup";
import Router, { useRouter } from "next/router";
import { createShippingRatesAction, getShippingRateAction, updateShippingRatesAction } from "@/components/actions/DocumentActions";
import { Field, FieldArray } from 'formik';
import { locationsOption, partnerTypeOptions, shippingTypeOptions, CountryOptions } from "@/components/constants/AppConstant";
import Select from "react-select";


const schema = yup.object().shape({
  range_of_rates: yup.array()
    .min(1, 'You must have at least one rate range.') // Validate array length
    .of(
      yup.object().shape({
        from_weight: yup.string()
          .required('From weight is required'), // Ensure field is not empty
        to_weight: yup.string()
          .required('To weight is required'),
        price: yup.string()
          .required('Price is required'),
        surcharge_price: yup.string()
          .nullable(), // Optional field
      })
    ),
  name: yup.string().required('Name is required'),
  type: yup.string().required('Zipcode is required'),
});

const customStyles = {
  control: (styles) => ({
    ...styles,
    minHeight: '42px',
    borderColor: '#e5e5e5'

  }),
};

function ShippingAdd() {
  const [shippingData, setShippingData] = useState({});
  const token = localStorage.getItem('auth_token');
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  let id = router?.query?.id;

  useEffect(() => {
    if (id && token) {
      setLoading(true);
      getShippingRateAction(id, (response, err) => {
        if (response) {
          setShippingData(response.data);
          setLoading(false);
        } else {

          console.log(err);
        }
      });
    }
  }, [id, token]);
  const redirectUrl = () => {
    Router.push('/logistics/settings?tab=other-settings&subTab=weight')
  }
  // Mapping of country codes to their location values
  const countryLocationMap = {
    'MY': ['west_malaysia', 'east_malaysia'],
    'SG': ['singapore'],
    'PH': ['philippines'],
    'ID': ['indonesia'],
    'TH': ['thailand'],
    'VN': ['vietnam'],
    'MM': ['myanmar'],
    'CL': ['northern_region', 'central_region', 'southern_region', 'austral_region'],
    'CO': ['caribbean_region', 'pacific_region', 'andean_region', 'orinoquia_region', 'amazon_region'],
    'JP': ['hokkaido_region', 'tohoku_region', 'kanto_region', 'chubu_region', 'kansai_region', 'chugoku_region', 'shikoku_region', 'kyushu_region', 'okinawa_region', 'izu_islands', 'ogasawara_islands'],
    'MO': ['macau'],
    'MX': ['mexico'],
    'AE': ['uae'],
    'AU': ['new_south_wales', 'victoria', 'queensland', 'south_australia', 'western_australia', 'tasmania'],
    'HK': ['hong_kong'],
    'NZ': ['new_zealand'],
    'US': ['northeast_region', 'southeast_region', 'midwest_region', 'southwest_region', 'west_region', 'pacific_region'],
    'GB': ['united_kingdom'],
    'SA': ['riyadh_region', 'makkah_region', 'eastern_province', 'asir_region', 'qassim_region', 'hail_region', 'tabuk_region', 'northern_borders', 'jazan_region', 'najran_region', 'al_bahah_region', 'al_jouf_region']
  };

  // Function to filter locations based on selected country
  const getFilteredLocations = (countryCode) => {
    if (!countryCode) {
      return locationsOption;
    }
    const locationValues = countryLocationMap[countryCode] || [];
    return locationsOption.filter(location => locationValues.includes(location.value));
  };

  const formik = useFormik({
    initialValues: {
      country: shippingData && shippingData.country ? shippingData.country : '',
      name: shippingData && shippingData.name ? shippingData.name : '',
      price: shippingData && shippingData.price ? shippingData.price : 0,
      partner_type: shippingData && shippingData.partner_type ? shippingData.partner_type : '1',
      from_weight: shippingData && shippingData.from_weight ? shippingData.from_weight : '',
      to_weight: shippingData && shippingData.to_weight ? shippingData.to_weight : '',
      range_of_rates: shippingData && shippingData.range_of_rates ? JSON.parse(shippingData.range_of_rates) : [{ from_weight: "", to_weight: "", price: "", surcharge_price: "" }],
      type: shippingData && shippingData.type ? shippingData.type : '1',
    },
    enableReinitialize: true,
    validationSchema: schema,
    validationSchema: schema,
    onSubmit: (values, actions) => {
      let { range_of_rates, ...payload } = values;
      payload.range_of_rates = JSON.stringify(range_of_rates);
      actions.setSubmitting(true);
      if (id) {
        updateShippingRatesAction(id, payload, (response, err) => {
          if (response) {
            redirectUrl();
          } else {
            console.log(err);
          }
          actions.setSubmitting(false);
        });
      } else {
        createShippingRatesAction(payload, (response, err) => {
          if (response) {
            redirectUrl();
          } else {
            console.log(err);
          }
          actions.setSubmitting(false);
        });
      }

    }
  });

  return (
    <FormikProvider value={formik}>
      <div>
        {loading ?
          <div className="text-center p-5"><div className="spinner-border text-primary mx-auto" role="status">
            <span className="visually-hidden">Loading...</span>
          </div></div> : <form onSubmit={formik.handleSubmit}>
            <div className='d-flex flex-row mt-5'>
              <button className='btn btn-danger me-4' type="button" onClick={() => redirectUrl()}> <i className="bi bi-arrow-left mx-1"></i>Back</button>
              <p className='my-auto fs-18 fw-semibold'>Add Rates</p>
            </div>
            <hr className="py-2" />
            <div className="col-sm-9">
              <div className="mb-3 row ">
                <label htmlFor="country" className="col-sm-4 col-form-label  fs-14">Country</label>
                <div className="col-sm-8">
                  <Select
                    type="text"
                    styles={customStyles}
                    name="country"
                    className={`${formik.errors.country && formik.touched.country && "error"}`}
                    id="country"
                    placeholder="Select country"
                    value={CountryOptions.find(option => option.value === formik.values.country)}
                    onChange={(e) => {
                      formik.setFieldValue('country', e.value);
                      formik.setFieldValue('name', ''); // Reset location when country changes
                    }}
                    options={CountryOptions}
                  />
                  {formik.errors.country && formik.touched.country && (
                    <p className=" text-danger">{formik.errors.country}</p>
                  )}
                </div>
              </div>
              <div className="mb-3 row ">
                <label htmlFor="name" className="col-sm-4 col-form-label  fs-14">Name</label>
                <div className="col-sm-8">
                  <Select
                    type="text"
                    styles={customStyles}
                    name="name"
                    className={`${formik.errors.name && formik.touched.name && "error"}`}
                    id="region"
                    placeholder="Select  name"
                    value={getFilteredLocations(formik.values.country).find(option => option.value === formik.values.name)}
                    onChange={(e) => {
                      formik.setFieldValue('name', e.value);
                    }}
                    options={getFilteredLocations(formik.values.country)}
                    isDisabled={!formik.values.country}
                  />
                  {formik.errors.name && formik.touched.name && (
                    <p className=" text-danger">{formik.errors.name}</p>
                  )}
                </div>
              </div>
              <div className="mb-3 row ">
                <label htmlFor="type" className="col-sm-4 col-form-label  fs-14">Type</label>
                <div className="col-sm-8">
                  <Select
                    type="text"
                    styles={customStyles}
                    name="type"
                    className={`   ${formik.errors.type && formik.touched.type && "error"}`}
                    id="type"
                    // isDisabled={formik.values.name !== "east_malaysia"}
                    placeholder="select  type"
                    value={shippingTypeOptions.find(option => option.value === formik.values.type)}
                    onChange={(e) => {
                      formik.setFieldValue('type', e.value)
                    }}
                    options={shippingTypeOptions}
                  />
                  {formik.errors.from_zipcode && formik.touched.from_zipcode && (
                    <p className=" text-danger">{formik.errors.from_zipcode}</p>
                  )}
                </div>
              </div>
              <div className="mb-3 row ">
                <label htmlFor="partner_type" className="col-sm-4 col-form-label  fs-14">Partner Type</label>
                <div className="col-sm-8">
                  <Select
                    type="text"
                    styles={customStyles}
                    name="partner_type"
                    className={`${formik.errors.partner_type && formik.touched.partner_type && "error"}`}
                    id="partner_type"
                    placeholder="Select partner type"
                    value={partnerTypeOptions.find(option => option.value === formik.values.partner_type)}
                    onChange={(e) => {
                      formik.setFieldValue('partner_type', e.value)
                    }}
                    options={partnerTypeOptions}
                  />
                </div>
              </div>
              {/* <div className="mb-3 row ">
                <label htmlFor="to_zipcode" className="col-sm-4 col-form-label  fs-14">Zip To</label>
                <div className="col-sm-8">
                  <input type="text" name="to_zipcode" value={formik.values.to_zipcode} className={`form-control p-2 ${formik.errors.to_zipcode && formik.touched.to_zipcode && "error"}`} id="name" placeholder="Insert Zipcode" onChange={formik.handleChange} />
                  {formik.errors.to_zipcode && formik.touched.to_zipcode && (
                    <p className=" text-danger">{formik.errors.to_zipcode}</p>
                  )}
                </div>
              </div> */}
              <div className="mb-3 row ">
                <label htmlFor="range_of_rates" className="col-sm-4 col-form-label  fs-14">Range of rates</label>
                <div className="col-sm-8">
                  <FieldArray
                    name="range_of_rates"
                    render={(arrayHelpers) => {
                      if (!Array.isArray(formik?.values?.range_of_rates)) {
                        formik.setFieldValue('range_of_rates', JSON.parse(formik?.values?.range_of_rates));
                      }
                      return (
                        <>
                        {/* Header Row */}
                        <div className="row mb-2">
                          <div className="col-md-2">
                            <label className="form-label fs-14 fw-semibold">#</label>
                          </div>
                          <div className="col-md-2">
                            <label className="form-label fs-14 fw-semibold">From Weight</label>
                          </div>
                          <div className="col-md-2">
                            <label className="form-label fs-14 fw-semibold">To Weight</label>
                          </div>
                          <div className="col-md-2">
                            <label className="form-label fs-14 fw-semibold">Price</label>
                          </div>
                          <div className="col-md-2">
                            <label className="form-label fs-14 fw-semibold">Surcharge Price</label>
                          </div>
                          <div className="col-md-2">
                            <label className="form-label fs-14 fw-semibold">Action</label>
                          </div>
                        </div>
                        
                        {/* Rate Rows */}
                        <div className="mb-3">
                          {formik?.values && formik?.values?.range_of_rates?.length > 0 && formik?.values?.range_of_rates?.map((rate, index) => (
                            <div key={index} className="row mb-3 align-items-start">
                              <div className="col-md-2 d-flex align-items-center">
                                <span className="badge bg-secondary fs-14">{index + 1}</span>
                              </div>
                              <div className="col-md-2">
                                <Field 
                                  type="number" 
                                  name={`range_of_rates[${index}].from_weight`} 
                                  placeholder="From weight" 
                                  className="form-control"
                                  step="0.01"
                                  min="0"
                                />
                                {formik.errors.range_of_rates && 
                                 formik.errors?.range_of_rates[index] && 
                                 formik.errors?.range_of_rates[index]?.from_weight && (
                                  <div className="text-danger small mt-1">
                                    {formik.errors?.range_of_rates[index].from_weight}
                                  </div>
                                )}
                              </div>
                              <div className="col-md-2">
                                <Field 
                                  type="number" 
                                  name={`range_of_rates[${index}].to_weight`} 
                                  placeholder="To weight" 
                                  className="form-control"
                                  step="0.01"
                                  min="0"
                                />
                                {formik.errors.range_of_rates && 
                                 formik.errors?.range_of_rates[index] && 
                                 formik.errors?.range_of_rates[index]?.to_weight && (
                                  <div className="text-danger small mt-1">
                                    {formik.errors?.range_of_rates[index].to_weight}
                                  </div>
                                )}
                              </div>
                              <div className="col-md-2">
                                <Field 
                                  type="number" 
                                  name={`range_of_rates[${index}].price`} 
                                  placeholder="Price" 
                                  className="form-control"
                                  step="0.01"
                                  min="0"
                                />
                                {formik.errors.range_of_rates && 
                                 formik.errors?.range_of_rates[index] && 
                                 formik.errors?.range_of_rates[index]?.price && (
                                  <div className="text-danger small mt-1">
                                    {formik.errors?.range_of_rates[index].price}
                                  </div>
                                )}
                              </div>
                              <div className="col-md-2">
                                <Field 
                                  type="number" 
                                  name={`range_of_rates[${index}].surcharge_price`} 
                                  placeholder="Surcharge price" 
                                  className="form-control"
                                  step="0.01"
                                  min="0"
                                />
                                {formik.errors.range_of_rates && 
                                 formik.errors?.range_of_rates[index] && 
                                 formik.errors?.range_of_rates[index]?.surcharge_price && (
                                  <div className="text-danger small mt-1">
                                    {formik.errors?.range_of_rates[index].surcharge_price}
                                  </div>
                                )}
                              </div>
                              <div className="col-md-2 d-flex align-items-center">
                                {index >= 1 ? (
                                  <button
                                    type="button"
                                    className="btn btn-outline-danger btn-sm"
                                    onClick={() => arrayHelpers.remove(index)}
                                    title="Remove rate"
                                  >
                                    <i className="bi bi-trash3"></i>
                                  </button>
                                ) : (
                                  <span className="text-muted small">Required</span>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>

                        {/* Add Rate Button */}
                        <div className="mt-3">
                          <button
                            type="button"
                            className="btn btn-primary"
                            onClick={() => {
                              arrayHelpers.push({ from_weight: "", to_weight: "", price: "", surcharge_price: "" });
                            }}
                          >
                            <i className="bi bi-plus-circle me-1"></i>
                            Add Rate
                          </button>
                        </div>
                        </>
                      )
                    }}
                  />


                </div>

              </div>




              {/* <div className="mb-3 row ">
                <label htmlFor="from_weight" className="col-sm-4 col-form-label  fs-14">Weight From</label>
                <div className="col-sm-8">
                  <input type="text" name="from_weight" value={formik.values.from_weight} className={`form-control p-2 ${formik.errors.from_weight&&formik.touched.from_weight&&"error"}`} id="from_weight" placeholder="Insert Weight" onChange={formik.handleChange} />
                  {formik.errors.from_weight&&formik.touched.from_weight&&(
                    <p className=" text-danger">{formik.errors.from_weight}</p>
                  )}
                </div>
              </div>

              <div className="mb-3 row ">
                <label htmlFor="to_weight" className="col-sm-4 col-form-label  fs-14">Weight To</label>
                <div className="col-sm-8">
                  <input type="text" name="to_weight" value={formik.values.to_weight} className={`form-control p-2 ${formik.errors.to_weight&&formik.touched.to_weight&&"error"}`} id="to_weight" placeholder="Insert Weight" onChange={formik.handleChange} />
                  {formik.errors.to_weight&&formik.touched.to_weight&&(
                    <p className=" text-danger">{formik.errors.to_weight}</p>
                  )}
                </div>
              </div>

              <div className="mb-3 row ">
                <label htmlFor="price" className="col-sm-4 col-form-label  fs-14">Price</label>
                <div className="col-sm-8">
                  <input type="Number" name="price" value={Math.ceil(formik.values.price)} className={`form-control p-2 ${formik.errors.price&&formik.touched.price&&"error"}`} id="price" placeholder="Insert Price" onChange={formik.handleChange} />
                  {formik.errors.price&&formik.touched.price&&(
                    <p className=" text-danger">{formik.errors.price}</p>
                  )}
                </div>
              </div> */}



              <div className="my-5 text-end">
                <button type="button" className="btn btn-light bg-white border-1 border-dark-subtle" onClick={() => redirectUrl()}>Cancel</button>
                <button type="submit" disabled={formik.isSubmitting} className="btn btn-primary px-3 ms-3">Save</button>
              </div>
            </div>
          </form>}
      </div></FormikProvider>
  );
}

export default ShippingAdd;