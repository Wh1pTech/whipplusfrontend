
import React, { 
    useEffect, 
    useState, 
    // useMemo 
} from "react";
// import UploadCsvModal from "@/components/modals/UploadCsvModal";
// import AddPostcodeModal from "@/components/modals/AddPostcodeModal";
import { viewAvailablePincodesAction } from "@/components/actions/DocumentActions";
import ReactPaginate from 'react-paginate';
import ZipCodeForm from "./zipcode-form-postCode";
// import { locationsOption, CountryOptions } from "@/components/constants/AppConstant";
import UserRolePermission from "@/components/commons/UserRolePermission";
import { useSelector } from "react-redux";
import Select from "react-select";

// Mapping of countries to their available regions based on seeder data
// const countryRegionMapping = {
//   "MY": [ // Malaysia
//     { value: "west_malaysia", label: "WEST MALAYSIA" },
//     { value: "east_malaysia", label: "EAST MALAYSIA" }
//   ],
//   "SG": [ // Singapore
//     { value: "singapore", label: "SINGAPORE" }
//   ],
//   "PH": [ // Philippines
//     { value: "philippines", label: "PHILIPPINES" }
//   ],
//   "ID": [ // Indonesia
//     { value: "indonesia", label: "INDONESIA" }
//   ],
//   "TH": [ // Thailand
//     { value: "thailand", label: "THAILAND" }
//   ],
//   "VN": [ // Vietnam
//     { value: "vietnam", label: "VIETNAM" }
//   ],
//   "MM": [ // Myanmar (China in the list)
//     { value: "myanmar", label: "MYANMAR" }
//   ],
//   "CL": [ // Chile - Based on seeder regions
//     { value: "northern_region", label: "NORTHERN REGION" },
//     { value: "central_region", label: "CENTRAL REGION" },
//     { value: "southern_region", label: "SOUTHERN REGION" },
//     { value: "austral_region", label: "AUSTRAL REGION" }
//   ],
//   "CO": [ // Colombia - Based on seeder regions
//     { value: "caribbean_region", label: "CARIBBEAN REGION" },
//     { value: "pacific_region", label: "PACIFIC REGION" },
//     { value: "andean_region", label: "ANDEAN REGION" },
//     { value: "orinoquia_region", label: "ORINOQUIA REGION" },
//     { value: "amazon_region", label: "AMAZON REGION" }
//   ],
//   "JP": [ // Japan - Based on seeder regions
//     { value: "hokkaido_region", label: "HOKKAIDO REGION" },
//     { value: "tohoku_region", label: "TOHOKU REGION" },
//     { value: "kanto_region", label: "KANTO REGION" },
//     { value: "chubu_region", label: "CHUBU REGION" },
//     { value: "kansai_region", label: "KANSAI REGION" },
//     { value: "chugoku_region", label: "CHUGOKU REGION" },
//     { value: "shikoku_region", label: "SHIKOKU REGION" },
//     { value: "kyushu_region", label: "KYUSHU REGION" },
//     { value: "okinawa_region", label: "OKINAWA REGION" },
//     { value: "izu_islands", label: "IZU ISLANDS" },
//     { value: "ogasawara_islands", label: "OGAWARA ISLANDS" },
//   ],
//   "MO": [ // Macau
//     { value: "macau", label: "MACAU" }
//   ],
//   "MX": [ // Mexico
//     { value: "mexico", label: "MEXICO" }
//   ],
//   "AE": [ // United Arab Emirates
//     { value: "uae", label: "UNITED ARAB EMIRATES" }
//   ],
//   "AU": [ // Australia - Based on seeder regions
//     { value: "new_south_wales", label: "NEW SOUTH WALES" },
//     { value: "victoria", label: "VICTORIA" },
//     { value: "queensland", label: "QUEENSLAND" },
//     { value: "south_australia", label: "SOUTH AUSTRALIA" },
//     { value: "western_australia", label: "WESTERN AUSTRALIA" },
//     { value: "tasmania", label: "TASMANIA" }
//   ],
//   "HK": [ // Hong Kong
//     { value: "hong_kong", label: "HONG KONG" }
//   ],
//   "NZ": [ // New Zealand
//     { value: "new_zealand", label: "NEW ZEALAND" }
//   ],
//   "US": [ // United States - Based on seeder regions
//     { value: "northeast_region", label: "NORTHEAST REGION" },
//     { value: "southeast_region", label: "SOUTHEAST REGION" },
//     { value: "midwest_region", label: "MIDWEST REGION" },
//     { value: "southwest_region", label: "SOUTHWEST REGION" },
//     { value: "west_region", label: "WEST REGION" },
//     { value: "pacific_region", label: "PACIFIC REGION" }
//   ],
//   "GB": [ // United Kingdom
//     { value: "united_kingdom", label: "UNITED KINGDOM" }
//   ],
//   "SA": [ // Saudi Arabia - Based on seeder regions
//     { value: "riyadh_region", label: "RIYADH REGION" },
//     { value: "makkah_region", label: "MAKKAH REGION" },
//     { value: "eastern_province", label: "EASTERN PROVINCE" },
//     { value: "asir_region", label: "ASIR REGION" },
//     { value: "qassim_region", label: "QASSIM REGION" },
//     { value: "hail_region", label: "HAIL REGION" },
//     { value: "tabuk_region", label: "TABUK REGION" },
//     { value: "northern_borders", label: "NORTHERN BORDERS" },
//     { value: "jazan_region", label: "JAZAN REGION" },
//     { value: "najran_region", label: "NAJRAN REGION" },
//     { value: "al_bahah_region", label: "AL BAHAH REGION" },
//     { value: "al_jouf_region", label: "AL JOUF REGION" }
//   ]
// };

const customStyles = {
  control: (styles) => ({
    ...styles,
    minHeight: '42px',
    borderColor: '#e5e5e5'
  }),
};


function PostCodeColdChainTab() {
  const [postCodeData, setPostCodeData] = useState({});
  const token = localStorage.getItem('auth_token');
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [pageSize, setPageSize] = useState(1);
  const [perPageSize, setPerPageSize] = useState(20);
  const [totalItems, setTotalItems] = useState(0);
  const [region, setRegion] = useState("");
  const [selectedCountry, setSelectedCountry] = useState("MY");
  const [selectedRegion, setSelectedRegion] = useState("west_malaysia");
  const user = useSelector(state => state.data.user);
  const pageCount = Math.ceil(totalItems / perPageSize);

  // Get available regions based on selected country
//   const availableRegions = useMemo(() => {
//     if (!selectedCountry) {
//       return [];
//     }
//     return countryRegionMapping[selectedCountry] || [];
//   }, [selectedCountry]);

  const getShippingCodes = () => {
    setLoading(true);
    let payload = {
      page: pageSize,
      per_page: perPageSize,
      region: selectedRegion || region, // Use selectedRegion if available, otherwise fallback to region
    };
    
    // Add country filter if selected
    if (selectedCountry) {
      payload.country = selectedCountry;
    }
    
    viewAvailablePincodesAction(payload, (response, err) => {
      if (response) {
        // Always replace data for proper pagination
        setPostCodeData(response.data);
        setLoading(false);
        setTotalItems(response.pagination.total);
      } else {
        setLoading(false);
        console.log(err);
      }
    });
  }
  // Handle country change - select first region of the country
//   const handleCountryChange = (selectedCountry) => {
//     if (selectedCountry) {
//       setSelectedCountry(selectedCountry.value);
//       // Auto-select first region of the selected country
//       const countryRegions = countryRegionMapping[selectedCountry.value];
//       if (countryRegions && countryRegions.length > 0) {
//         setSelectedRegion(countryRegions[0].value);
//       } else {
//         setSelectedRegion("");
//       }
//     } else {
//       setSelectedCountry(""); // Handle when country is cleared
//       setSelectedRegion(""); // Clear region when country is cleared
//     }
//     setPageSize(1); // Reset to first page
//   };

  // Handle region change
//   const handleRegionChange = (selectedRegion) => {
//     if (selectedRegion) {
//       setSelectedRegion(selectedRegion.value);
//     } else {
//       setSelectedRegion(""); // Handle when region is cleared
//     }
//     setPageSize(1); // Reset to first page
//   };

  // Handle pill navigation (legacy support)
//   const handlePillRegionChange = (regionValue) => {
//     setRegion(regionValue);
//     setSelectedRegion(""); // Clear dropdown selection
//     setSelectedCountry(""); // Clear country selection
//     setPageSize(1);
//   };

  useEffect(() => {
    setPageSize(1);
    getShippingCodes();
  }, [region, selectedCountry, selectedRegion, perPageSize]);
  
  useEffect(() => {
    if (token) {
      getShippingCodes();
    }
  }, [pageSize, token]);

  const handlePageClick = (event) => {
    setPageSize(Number(event.selected + 1));
  };

  return (
    <div>
      <div className="d-flex flex-row align-items-center">
        <div>
          <h3 className="fs-18">Postcode Cold Chain</h3>
        </div>
        {/* {UserRolePermission(user) && <div className="ms-auto d-flex">
          <div className=" fs-4 my-auto">
            <i className="bi bi-upload me-3 cursor-pointer" data-bs-toggle="modal" data-bs-target="#uploadCsvModal"></i>
          </div>
          <button className="btn btn- border bg-white p-2 px-3 fs-14 fw-semibold" onClick={() => setShowAddModal(true)}><i className="bi bi-plus-lg me-2"></i>Add</button>
        </div>} */}
      </div>
      <hr className="py-2" />

      {/* Filter Dropdowns */}
      <div className="mb-4">
        {/* <div className="row">
          <div className="col-md-4 mb-3">
            <label className="form-label fw-semibold">Filter by Country</label>
            <Select
              styles={customStyles}
              placeholder="Select country"
              value={CountryOptions.find(option => option.value === selectedCountry)}
              onChange={handleCountryChange}
              options={CountryOptions}
              isClearable
            />
          </div>
          <div className="col-md-4 mb-3">
            <label className="form-label fw-semibold">Filter by Region</label>
            <Select
              styles={customStyles}
              placeholder={selectedCountry ? "Select region" : "Please select a country first"}
              value={availableRegions.find(option => option.value === selectedRegion)}
              onChange={handleRegionChange}
              options={availableRegions}
              isDisabled={!selectedCountry}
              isClearable
            />
          </div>
          <div className="col-md-4 mb-3 d-flex align-items-end">
            <button 
              className="btn btn-outline-secondary"
              onClick={() => {
                setSelectedCountry("");
                setSelectedRegion("");
                setRegion("west_malaysia");
              }}
            >
              Clear Filters
            </button>
          </div>
        </div> */}
        
        {/* Page Size Selector */}
        <div className="row mb-3">
          <div className="col-md-3">
            <label className="form-label fw-semibold">Items per page</label>
            <Select
              styles={customStyles}
              placeholder="Select page size"
              value={{ value: perPageSize, label: `${perPageSize} items` }}
              onChange={(option) => {
                setPerPageSize(option.value);
                setPageSize(1); // Reset to first page when changing page size
              }}
              options={[
                { value: 10, label: "10 items" },
                { value: 20, label: "20 items" },
                { value: 50, label: "50 items" },
                { value: 100, label: "100 items" }
              ]}
            />
          </div>
          <div className="col-md-9 d-flex align-items-end">
            {totalItems > 0 && (
              <div className="text-muted">
                Showing {((pageSize - 1) * perPageSize) + 1} to {Math.min(pageSize * perPageSize, totalItems)} of {totalItems} postcodes
              </div>
            )}
          </div>
        </div>
        
      </div>

      <div className="mb-3 row row-gap-2">
        {loading ?
          <div className="text-center p-5"><div className="spinner-border text-primary mx-auto" role="status">
            <span className="visually-hidden">Loading...</span>
          </div></div> : <div className="">
            {/* <ul className="nav nav-pills  nav-fill mb-4">
              {locationsOption.map((area) => {
                if (area.value === "west_malaysia") {
                  return <li key={area.value} className="nav-item"
                    onClick={() => { handlePillRegionChange(area.value); }}>
                    <div className={`setting-pills nav-link  p-4 mx-auto w-75  cursor-pointer ${region === "west_malaysia" && "active"}`}>West Malaysia</div>
                  </li>
                } else if (area.value === "east_malaysia") {
                  return <li key={area.value} className="nav-item"
                    onClick={() => { handlePillRegionChange(area.value); }}>
                    <div className={`setting-pills nav-link  p-4 mx-auto w-75  cursor-pointer ${region === "east_malaysia" && "active"}`}>East Malaysia</div>
                  </li>
                } else if (area.value === "singapore") {
                  return <li key={area.value} className="nav-item"
                    onClick={() => { handlePillRegionChange(area.value); }}>
                    <div className={`setting-pills nav-link  p-4 mx-auto w-75  cursor-pointer ${region === "singapore" && "active"}`}>Singapore</div>
                  </li>
                } else {
                  return <li key={area.value} className="nav-item"
                    onClick={() => { handlePillRegionChange(area.value); }}>
                    <div className={`setting-pills nav-link  p-4 mx-auto w-75  cursor-pointer ${region === "philippines" && "active"}`}>Philippines</div>
                  </li>
                }
              })}
            </ul> */}
            <div className="row">
              {postCodeData && postCodeData.length > 0 && postCodeData.map((code, index) => {
                return <div key={code.id || index} className="col-md-6 col-lg-4 mb-3"> 
                  <ZipCodeForm updatePostCode={() => getShippingCodes()} code={code} />
                </div>
              })}
            </div>



          </div>}
        {pageCount > 1 && (
          <div className="d-flex flex-column align-items-center mt-4">
            <div className="mb-2 text-muted">
              Page {pageSize} of {pageCount}
            </div>
            <ReactPaginate
              breakLabel="..."
              onPageChange={handlePageClick}
              pageRangeDisplayed={3}
              marginPagesDisplayed={2}
              pageCount={pageCount}
              renderOnZeroPageCount={null}
              containerClassName={"pagination"}
              pageClassName={"page-item"}
              pageLinkClassName={"page-link"}
              previousClassName={"page-item"}
              previousLinkClassName={"page-link"}
              nextClassName={"page-item"}
              nextLinkClassName={"page-link"}
              breakClassName={"page-item"}
              breakLinkClassName={"page-link"}
              activeClassName={"active"}
              previousLabel={<i className="bi bi-caret-left"></i>}
              nextLabel={<i className="bi bi-caret-right"></i>}
              disabledClassName={"disabled"}
            />
          </div>
        )}
      </div>


      {/* <UploadCsvModal updatePostCode={() => getShippingCodes()} sizes={Number(perPageSize)} /> */}
      {/* <AddPostcodeModal 
        show={showAddModal} 
        onClose={() => setShowAddModal(false)} 
        onSuccess={() => getShippingCodes()} 
      /> */}
    </div >
  );
}

export default PostCodeColdChainTab;