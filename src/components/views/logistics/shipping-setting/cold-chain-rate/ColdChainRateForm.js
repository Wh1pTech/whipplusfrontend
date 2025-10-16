import React, { useEffect, useState } from "react";
import { FormikProvider, useFormik } from "formik";
import * as yup from "yup";
import Router from "next/router";
import { 
    createColdChainRateAction, 
    getColdChainRateAction, 
    updateColdChainRateAction,
    getColdChainCountriesAction
} from "@/components/actions/DocumentActions";
import { Field } from 'formik';
import Select from "react-select";

const schema = yup.object().shape({
  country: yup.string().required('Country is required'),
  weight_from: yup.number()
    .required('Weight from is required')
    .min(0, 'Weight from must be positive'),
  weight_to: yup.number()
    .required('Weight to is required')
    .min(0, 'Weight to must be positive')
    .test('is-greater', 'Weight to must be greater than weight from', function(value) {
      const { weight_from } = this.parent;
      return value > weight_from;
    }),
  kv_rate: yup.number()
    .required('KV rate is required')
    .min(0, 'KV rate must be positive'),
  non_kv_rate: yup.number()
    .required('Non-KV rate is required')
    .min(0, 'Non-KV rate must be positive'),
  is_active: yup.boolean().required('Status is required'),
});

const customStyles = {
  control: (styles) => ({
    ...styles,
    minHeight: '42px',
    borderColor: '#e5e5e5'
  }),
};

function ColdChainRateForm() {
  const [rateData, setRateData] = useState({});
  const [countries, setCountries] = useState([]);
  const token = localStorage.getItem('auth_token');
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  let id = router?.query?.id;

  useEffect(() => {
    if (token) {
      loadCountries();
    }
    if (id && token) {
      setLoading(true);
      getColdChainRateAction(id, (response, err) => {
        if (response) {
          setRateData(response.rate);
          setLoading(false);
        } else {
          console.log(err);
          setLoading(false);
        }
      });
    }
  }, [id, token]);

  const loadCountries = () => {
    getColdChainCountriesAction((response, err) => {
      if (response) {
        const countryOptions = response.countries.map(country => ({
          value: country,
          label: country
        }));
        setCountries(countryOptions);
      } else {
        console.log(err);
      }
    });
  }

  const redirectUrl = () => {
    Router.push('/logistics/settings?tab=other-settings&subTab=cold_chain_weight')
  }

  const formik = useFormik({
    initialValues: {
      country: rateData?.country || '',
      weight_from: rateData?.weight_from || '',
      weight_to: rateData?.weight_to || '',
      kv_rate: rateData?.kv_rate || '',
      non_kv_rate: rateData?.non_kv_rate || '',
      is_active: rateData?.is_active !== undefined ? rateData.is_active : true,
    },
    enableReinitialize: true,
    validationSchema: schema,
    onSubmit: (values, actions) => {
      actions.setSubmitting(true);
      if (id) {
        updateColdChainRateAction(id, values, (response, err) => {
          if (response) {
            redirectUrl();
          } else {
            console.log(err);
          }
          actions.setSubmitting(false);
        });
      } else {
        createColdChainRateAction(values, (response, err) => {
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
        {loading ? (
          <div className="text-center p-5">
            <div className="spinner-border text-primary mx-auto" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
          </div>
        ) : (
          <form onSubmit={formik.handleSubmit}>
            <div className='d-flex flex-row mt-5'>
              <button className='btn btn-danger me-4' type="button" onClick={() => redirectUrl()}>
                <i className="bi bi-arrow-left mx-1"></i>Back
              </button>
              <p className='my-auto fs-18 fw-semibold'>
                {id ? 'Edit Cold Chain Rate' : 'Add Cold Chain Rate'}
              </p>
            </div>
            <hr className="py-2" />
            
            <div className="container">
              <div className="row">
                <div className="col-md-8">
                  <div className="mb-3 row">
                    <label htmlFor="country" className="col-sm-4 col-form-label fs-14">
                      Country <span className="text-danger">*</span>
                    </label>
                    <div className="col-sm-8">
                      <Select
                        styles={customStyles}
                        name="country"
                        className={`${formik.errors.country && formik.touched.country && "error"}`}
                        id="country"
                        placeholder="Select country"
                        value={countries.find(option => option.value === formik.values.country)}
                        onChange={(e) => {
                          formik.setFieldValue('country', e.value);
                        }}
                        options={countries}
                        isDisabled={!!id} // Disable country selection when editing
                      />
                      {formik.errors.country && formik.touched.country && (
                        <p className="text-danger">{formik.errors.country}</p>
                      )}
                    </div>
                  </div>

                  <div className="mb-3 row">
                    <label htmlFor="weight_from" className="col-sm-4 col-form-label fs-14">
                      Weight From (kg) <span className="text-danger">*</span>
                    </label>
                    <div className="col-sm-8">
                      <Field 
                        type="number" 
                        name="weight_from" 
                        value={formik.values.weight_from} 
                        className={`form-control p-2 ${formik.errors.weight_from && formik.touched.weight_from && "error"}`} 
                        id="weight_from" 
                        placeholder="Enter weight from" 
                        onChange={formik.handleChange}
                        step="0.01"
                        min="0"
                      />
                      {formik.errors.weight_from && formik.touched.weight_from && (
                        <p className="text-danger">{formik.errors.weight_from}</p>
                      )}
                    </div>
                  </div>

                  <div className="mb-3 row">
                    <label htmlFor="weight_to" className="col-sm-4 col-form-label fs-14">
                      Weight To (kg) <span className="text-danger">*</span>
                    </label>
                    <div className="col-sm-8">
                      <Field 
                        type="number" 
                        name="weight_to" 
                        value={formik.values.weight_to} 
                        className={`form-control p-2 ${formik.errors.weight_to && formik.touched.weight_to && "error"}`} 
                        id="weight_to" 
                        placeholder="Enter weight to" 
                        onChange={formik.handleChange}
                        step="0.01"
                        min="0"
                      />
                      {formik.errors.weight_to && formik.touched.weight_to && (
                        <p className="text-danger">{formik.errors.weight_to}</p>
                      )}
                    </div>
                  </div>

                  <div className="mb-3 row">
                    <label htmlFor="kv_rate" className="col-sm-4 col-form-label fs-14">
                      KV Rate (RM) <span className="text-danger">*</span>
                    </label>
                    <div className="col-sm-8">
                      <Field 
                        type="number" 
                        name="kv_rate" 
                        value={formik.values.kv_rate} 
                        className={`form-control p-2 ${formik.errors.kv_rate && formik.touched.kv_rate && "error"}`} 
                        id="kv_rate" 
                        placeholder="Enter KV rate" 
                        onChange={formik.handleChange}
                        step="0.01"
                        min="0"
                      />
                      {formik.errors.kv_rate && formik.touched.kv_rate && (
                        <p className="text-danger">{formik.errors.kv_rate}</p>
                      )}
                    </div>
                  </div>

                  <div className="mb-3 row">
                    <label htmlFor="non_kv_rate" className="col-sm-4 col-form-label fs-14">
                      Non-KV Rate (RM) <span className="text-danger">*</span>
                    </label>
                    <div className="col-sm-8">
                      <Field 
                        type="number" 
                        name="non_kv_rate" 
                        value={formik.values.non_kv_rate} 
                        className={`form-control p-2 ${formik.errors.non_kv_rate && formik.touched.non_kv_rate && "error"}`} 
                        id="non_kv_rate" 
                        placeholder="Enter Non-KV rate" 
                        onChange={formik.handleChange}
                        step="0.01"
                        min="0"
                      />
                      {formik.errors.non_kv_rate && formik.touched.non_kv_rate && (
                        <p className="text-danger">{formik.errors.non_kv_rate}</p>
                      )}
                    </div>
                  </div>

                  <div className="mb-3 row">
                    <label htmlFor="is_active" className="col-sm-4 col-form-label fs-14">
                      Status <span className="text-danger">*</span>
                    </label>
                    <div className="col-sm-8">
                      <Select
                        styles={customStyles}
                        name="is_active"
                        className={`${formik.errors.is_active && formik.touched.is_active && "error"}`}
                        id="is_active"
                        placeholder="Select status"
                        value={[
                          { value: true, label: 'Active' },
                          { value: false, label: 'Inactive' }
                        ].find(option => option.value === formik.values.is_active)}
                        onChange={(e) => {
                          formik.setFieldValue('is_active', e.value);
                        }}
                        options={[
                          { value: true, label: 'Active' },
                          { value: false, label: 'Inactive' }
                        ]}
                      />
                      {formik.errors.is_active && formik.touched.is_active && (
                        <p className="text-danger">{formik.errors.is_active}</p>
                      )}
                    </div>
                  </div>

                  <div className="my-5 text-end">
                    <button 
                      type="button" 
                      className="btn btn-light bg-white border-1 border-dark-subtle" 
                      onClick={() => redirectUrl()}
                    >
                      Cancel
                    </button>
                    <button 
                      type="submit" 
                      disabled={formik.isSubmitting} 
                      className="btn btn-primary px-3 ms-3"
                    >
                      {formik.isSubmitting ? 'Saving...' : 'Save'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </form>
        )}
      </div>
    </FormikProvider>
  );
}

export default ColdChainRateForm;
