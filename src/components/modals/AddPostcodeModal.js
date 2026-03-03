import React, { useState, useMemo } from "react";
import { useFormik } from "formik";
import * as yup from "yup";
import { CreatePostCodesAction } from "../actions/DocumentActions";
import { CountryOptions, locationsOption } from "@/components/constants/AppConstant";
import Select from "react-select";

// Mapping of countries to their available regions based on seeder data
const countryRegionMapping = {
  "MY": [ // Malaysia
    { value: "west_malaysia", label: "WEST MALAYSIA" },
    { value: "east_malaysia", label: "EAST MALAYSIA" }
  ],
  "SG": [ // Singapore
    { value: "singapore", label: "SINGAPORE" }
  ],
  "PH": [ // Philippines
    { value: "philippines", label: "PHILIPPINES" }
  ],
  "ID": [ // Indonesia
    { value: "indonesia", label: "INDONESIA" }
  ],
  "TH": [ // Thailand
    { value: "thailand", label: "THAILAND" }
  ],
  "VN": [ // Vietnam
    { value: "vietnam", label: "VIETNAM" }
  ],
  "MM": [ // Myanmar (China in the list)
    { value: "myanmar", label: "MYANMAR" }
  ],
  "CL": [ // Chile - Based on seeder regions
    { value: "northern_region", label: "NORTHERN REGION" },
    { value: "central_region", label: "CENTRAL REGION" },
    { value: "southern_region", label: "SOUTHERN REGION" },
    { value: "austral_region", label: "AUSTRAL REGION" }
  ],
  "CO": [ // Colombia - Based on seeder regions
    { value: "caribbean_region", label: "CARIBBEAN REGION" },
    { value: "pacific_region", label: "PACIFIC REGION" },
    { value: "andean_region", label: "ANDEAN REGION" },
    { value: "orinoquia_region", label: "ORINOQUIA REGION" },
    { value: "amazon_region", label: "AMAZON REGION" }
  ],
  "JP": [ // Japan - Based on seeder regions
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
    { value: "ogasawara_islands", label: "OGAWARA ISLANDS" },
  ],
  "MO": [ // Macau
    { value: "macau", label: "MACAU" }
  ],
  "MX": [ // Mexico
    { value: "mexico", label: "MEXICO" }
  ],
  "AE": [ // United Arab Emirates
    { value: "uae", label: "UNITED ARAB EMIRATES" }
  ],
  "AU": [ // Australia - Based on seeder regions
    { value: "new_south_wales", label: "NEW SOUTH WALES" },
    { value: "victoria", label: "VICTORIA" },
    { value: "queensland", label: "QUEENSLAND" },
    { value: "south_australia", label: "SOUTH AUSTRALIA" },
    { value: "western_australia", label: "WESTERN AUSTRALIA" },
    { value: "tasmania", label: "TASMANIA" }
  ],
  "HK": [ // Hong Kong
    { value: "hong_kong", label: "HONG KONG" }
  ],
  "NZ": [ // New Zealand
    { value: "new_zealand", label: "NEW ZEALAND" }
  ],
  "US": [ // United States - Based on seeder regions
    { value: "northeast_region", label: "NORTHEAST REGION" },
    { value: "southeast_region", label: "SOUTHEAST REGION" },
    { value: "midwest_region", label: "MIDWEST REGION" },
    { value: "southwest_region", label: "SOUTHWEST REGION" },
    { value: "west_region", label: "WEST REGION" },
    { value: "pacific_region", label: "PACIFIC REGION" }
  ],
  "GB": [ // United Kingdom
    { value: "united_kingdom", label: "UNITED KINGDOM" }
  ],
  "SA": [ // Saudi Arabia - Based on seeder regions
    { value: "riyadh_region", label: "RIYADH REGION" },
    { value: "makkah_region", label: "MAKKAH REGION" },
    { value: "eastern_province", label: "EASTERN PROVINCE" },
    { value: "asir_region", label: "ASIR REGION" },
    { value: "qassim_region", label: "QASSIM REGION" },
    { value: "hail_region", label: "HAIL REGION" },
    { value: "tabuk_region", label: "TABUK REGION" },
    { value: "northern_borders", label: "NORTHERN BORDERS" },
    { value: "jazan_region", label: "JAZAN REGION" },
    { value: "najran_region", label: "NAJRAN REGION" },
    { value: "al_bahah_region", label: "AL BAHAH REGION" },
    { value: "al_jouf_region", label: "AL JOUF REGION" }
  ]
};

const customStyles = {
  control: (styles) => ({
    ...styles,
    minHeight: '42px',
    borderColor: '#e5e5e5'
  }),
};

const schema = yup.object().shape({
  region: yup.string().required('Region is a required field'),
  zipcode: yup.string().required('PostCode is required'),
  country: yup.string().required('Country is required')
});

const AddPostcodeModal = ({ show, onClose, onSuccess }) => {
  const [loading, setLoading] = useState(false);

  const formik = useFormik({
    initialValues: {
      zipcode: '',
      region: '',
      country: ''
    },
    validationSchema: schema,
    onSubmit: (values, actions) => {
      setLoading(true);
      let payload = {
        zipcode: values.zipcode,
        region: values.region,
        country: values.country
      };
      
      CreatePostCodesAction(payload, (response, err) => {
        if (response) {
          setLoading(false);
          actions.resetForm({
            zipcode: '',
            region: '',
            country: ''
          });
          onSuccess && onSuccess();
          onClose();
        } else {
          setLoading(false);
          console.log(err);
        }
      });
    }
  });

  // Get available regions based on selected country
  const availableRegions = useMemo(() => {
    if (!formik?.values?.country) {
      return [];
    }
    return countryRegionMapping[formik.values.country] || [];
  }, [formik?.values?.country]);

  // Handle country change - select first region of the country
  const handleCountryChange = (selectedCountry) => {
    if (selectedCountry) {
      formik.setFieldValue('country', selectedCountry.value);
      // Auto-select first region of the selected country
      const countryRegions = countryRegionMapping[selectedCountry.value];
      if (countryRegions && countryRegions.length > 0) {
        formik.setFieldValue('region', countryRegions[0].value);
      } else {
        formik.setFieldValue('region', ''); // Reset region if no regions available
      }
    } else {
      formik.setFieldValue('country', ''); // Handle when country is cleared
      formik.setFieldValue('region', ''); // Clear region when country is cleared
    }
  };

  const handleClose = () => {
    formik.resetForm();
    onClose();
  };

  return (
    <>
      {show && (
        <div
          className="modal-backdrop fade show"
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100vw',
            height: '100vh',
            zIndex: 1040
          }}
        ></div>
      )}
      <div className={`modal fade ${show ? 'show' : ''}`}
        style={{
          display: show ? 'block' : 'none',
          zIndex: 9999999
        }}
        id="addPostcodeModal"
        tabIndex="-1"
        aria-labelledby="addPostcodeModalLabel"
        onClick={(e) => {
          if (e.target === e.currentTarget) {
            handleClose();
          }
        }}>
        <div className="modal-dialog modal-md modal-dialog-centered" onClick={(e) => e.stopPropagation()}>
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title" id="addPostcodeModalLabel">Add New Postcode</h5>
              <button 
                type="button" 
                className="btn-close" 
                onClick={handleClose}
                aria-label="Close"
              ></button>
            </div>
            <div className="modal-body p-4">
              <form onSubmit={formik.handleSubmit}>
                <div className="mb-3">
                  <label htmlFor="country" className="form-label">Country</label>
                  <Select
                    styles={customStyles}
                    name="country"
                    className={`${formik.errors.country && formik.touched.country && "error"}`}
                    id="country"
                    placeholder="Select country"
                    value={CountryOptions.find(option => option.value === formik.values.country)}
                    onChange={handleCountryChange}
                    options={CountryOptions}
                  />
                  {formik.errors.country && formik.touched.country && (
                    <div className="text-danger mt-1">{formik.errors.country}</div>
                  )}
                </div>

                <div className="mb-3">
                  <label htmlFor="region" className="form-label">Region</label>
                  <Select
                    styles={customStyles}
                    name="region"
                    className={`${formik.errors.region && formik.touched.region && "error"}`}
                    id="region"
                    placeholder={formik.values.country ? "Select region" : "Please select a country first"}
                    value={availableRegions.find(option => option.value === formik.values.region)}
                    onChange={(e) => {
                      formik.setFieldValue('region', e.value)
                    }}
                    options={availableRegions}
                    isDisabled={!formik.values.country}
                  />
                  {formik.errors.region && formik.touched.region && (
                    <div className="text-danger mt-1">{formik.errors.region}</div>
                  )}
                  {!formik.values.country && (
                    <div className="text-muted mt-1 small">Please select a country first to see available regions</div>
                  )}
                </div>

                <div className="mb-3">
                  <label htmlFor="zipcode" className="form-label">Postcode</label>
                  <input 
                    type="text" 
                    name="zipcode" 
                    value={formik.values.zipcode} 
                    id="zipcode" 
                    className={`form-control ${formik.errors.zipcode && formik.touched.zipcode ? 'is-invalid' : ''}`}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    placeholder="Enter postcode"
                  />
                  {formik.errors.zipcode && formik.touched.zipcode && (
                    <div className="invalid-feedback">{formik.errors.zipcode}</div>
                  )}
                </div>

                <div className="d-flex gap-2 justify-content-end">
                  <button
                    type="button"
                    className="btn btn-light"
                    onClick={handleClose}
                    disabled={loading}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={loading || !formik.isValid}
                  >
                    {loading ? "Saving..." : "Save"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default AddPostcodeModal;
