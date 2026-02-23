export const usStateMap = {
    "Alabama": "AL", "Alaska": "AK", "Arizona": "AZ", "Arkansas": "AR", "California": "CA",
    "Colorado": "CO", "Connecticut": "CT", "Delaware": "DE", "Florida": "FL", "Georgia": "GA",
    "Hawaii": "HI", "Idaho": "ID", "Illinois": "IL", "Indiana": "IN", "Iowa": "IA",
    "Kansas": "KS", "Kentucky": "KY", "Louisiana": "LA", "Maine": "ME", "Maryland": "MD",
    "Massachusetts": "MA", "Michigan": "MI", "Minnesota": "MN", "Mississippi": "MS", "Missouri": "MO",
    "Montana": "MT", "Nebraska": "NE", "Nevada": "NV", "New Hampshire": "NH", "New Jersey": "NJ",
    "New Mexico": "NM", "New York": "NY", "North Carolina": "NC", "North Dakota": "ND", "Ohio": "OH",
    "Oklahoma": "OK", "Oregon": "OR", "Pennsylvania": "PA", "Rhode Island": "RI", "South Carolina": "SC",
    "South Dakota": "SD", "Tennessee": "TN", "Texas": "TX", "Utah": "UT", "Vermont": "VT",
    "Virginia": "VA", "Washington": "WA", "West Virginia": "WV", "Wisconsin": "WI", "Wyoming": "WY",
    "District of Columbia": "DC"
};

/**
 * Helper function to get the ISO code for a US state.
 * @param {string} stateName - The full name of the state (e.g., "New York").
 * @returns {string|null} - The 2-letter ISO code (e.g., "NY") or null if not found.
 */
export const getUSStateISOCode = (stateName) => {
    return usStateMap[stateName] || null;
};

// Insurance country options with percentage values
export const insuranceCountryOptions = [
    { value: "ID", label: "Indonesia", percentage: 1.5 },
    { value: "MY", label: "Malaysia", percentage: 1.5 },
    { value: "PH", label: "Philippines", percentage: 1.5 },
    { value: "SG", label: "Singapore", percentage: 1.2 },
    { value: "TH", label: "Thailand", percentage: 1.5 },
    { value: "VN", label: "Vietnam", percentage: 1.5 },
    { value: "MM", label: "China", percentage: 1.5 },
    { value: "CL", label: "Chile", percentage: 1.5 },
    { value: "CO", label: "Colombia", percentage: 1.5 },
    { value: "JP", label: "Japan", percentage: 1.2 },
    { value: "MO", label: "Macau", percentage: 1.2 },
    { value: "MX", label: "Mexico", percentage: 1.5 },
    { value: "AE", label: "United Arab Emirates", percentage: 1.5 },
    { value: "AU", label: "Australia", percentage: 1.5 },
    { value: "HK", label: "Hong Kong", percentage: 1.2 },
    { value: "NZ", label: "New Zealand", percentage: 1.5 },
    { value: "US", label: "United States", percentage: 1.5 },
    { value: "GB", label: "United Kingdom", percentage: 1.5 },
    { value: "SA", label: "Saudi Arabia", percentage: 1.5 }
];

/**
 * Helper function to get the insurance percentage for a country.
 * @param {string} countryCode - The country code (e.g., "US").
 * @returns {number|null} - The percentage or null if not found.
 */
export const getInsurancePercentage = (countryCode) => {
    const selectedCountry = insuranceCountryOptions.find(option => option.value === countryCode);
    return selectedCountry ? selectedCountry.percentage : null;
};

// East Malaysia states that should show declaration form
export const eastMalasiyaStates = [
    'Sabah',
    'Sarawak',
    'Labuan'
];

/**
 * Helper function to check if a state is in East Malaysia.
 * @param {string} state - The state name.
 * @returns {boolean} - True if the state is in East Malaysia, false otherwise.
 */
export const isEastMalaysiaState = (state) => {
    return eastMalasiyaStates.includes(state);
};

export const temperatureOptions = [
    { value: 'Chilled', label: 'Chilled' },
    { value: 'Frozen', label: 'Frozen' },
    { value: 'Cool', label: 'Cool' }
];

export const serviceProviderOptions = [
    { value: 'Ninjavan', label: 'Ninjavan' },
    { value: 'UPS', label: 'UPS' }
];

export const japanRegions = [
    { value: "hokkaido_region", label: "HOKKAIDO REGION", isoCode: "JP-01" },
    { value: "tohoku_region", label: "TOHOKU REGION", isoCode: "JP-02" },
    { value: "kanto_region", label: "KANTO REGION", isoCode: "JP-03" },
    { value: "chubu_region", label: "CHUBU REGION", isoCode: "JP-04" },
    { value: "kansai_region", label: "KANSAI REGION", isoCode: "JP-05" },
    { value: "chugoku_region", label: "CHUGOKU REGION", isoCode: "JP-06" },
    { value: "shikoku_region", label: "SHIKOKU REGION", isoCode: "JP-07" },
    { value: "kyushu_region", label: "KYUSHU REGION", isoCode: "JP-08" },
    { value: "okinawa_region", label: "OKINAWA REGION", isoCode: "JP-09" },
    { value: "izu_islands", label: "IZU ISLANDS", isoCode: "JP-10" },
    { value: "ogasawara_islands", label: "OGAWARA ISLANDS", isoCode: "JP-11" },
];

export const macauRegions = [
    { value: "macau", label: "MACAU", isoCode: "MO" }
];

export const codSupportedCountries = ['MY', 'SG', 'PH'];
