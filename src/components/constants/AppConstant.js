export const ROLE = {
    "SUPERADMIN": "super-admin",
    "ADMIN": "Admin",
    "CLIENT": "Client",
    "RETAILER": "retailer",
    "LOGISTICS": "logistics"
};
export const CountryOptions = [
    { label: "Indonesia", value: "ID", id: '102' },
    { label: "India", value: "IN", id: '101' },
    { label: "Malaysia", value: "MY", id: '132' },
    { label: "Philippines", value: "PH", id: '174' },
    { label: "Singapore", value: "SG", id: '199' },
    { label: "Thailand", value: "TH", id: '219' },
    { label: "Vietnam", value: "VN", id: '240' },
    { label: "China", value: "MM", id: '45' },
    { label: "Chile", value: "CL", id: '44' },
    { label: "Colombia", value: "CO", id: '48' },
    { label: "Japan", value: "JP", id: '110' },
    { label: "Macau", value: "MO", id: '128' },
    { label: "Mexico", value: "MX", id: '142' },
    { label: "United Arab Emirates", value: "AE", id: '231' },
    { label: "Australia", value: "AU", id: '14' },
    { label: "Hong Kong", value: "HK", id: '98' },
    { label: "New Zealand", value: "NZ", id: '158' },
    { label: "United States", value: "US", id: '233' },
    { label: "United Kingdom", value: "GB", id: '232' },
    { label: "Saudi Arabia", value: "SA", id: '194' }
];

// Phone number validation rules by country
export const phoneValidationRules = {
    'ID': { 
        min: 10, 
        max: 13, 
        pattern: /^(\+?62\d{9,12}|\d{10,13})$/,
        countryCode: '+62',
        description: 'Indonesian mobile numbers (10-13 digits)'
    },
    'MY': { 
        min: 10, 
        max: 11, 
        pattern: /^(\+?60\d{9,10}|0\d{9,10}|\d{10,11})$/,
        countryCode: '+60',
        description: 'Malaysian mobile numbers (10-11 digits)'
    },
    'PH': { 
        min: 10, 
        max: 10, 
        pattern: /^(\+?63\d{9}|\d{10})$/,
        countryCode: '+63',
        description: 'Philippine mobile numbers (10 digits)'
    },
    'SG': { 
        min: 8, 
        max: 8, 
        pattern: /^(\+?65\d{7}|\d{8})$/,
        countryCode: '+65',
        description: 'Singapore mobile numbers (8 digits)'
    },
    'TH': { 
        min: 9, 
        max: 9, 
        pattern: /^(\+?66\d{8}|\d{9})$/,
        countryCode: '+66',
        description: 'Thai mobile numbers (9 digits)'
    },
    'VN': { 
        min: 9, 
        max: 10, 
        pattern: /^(\+?84\d{8,9}|\d{9,10})$/,
        countryCode: '+84',
        description: 'Vietnamese mobile numbers (9-10 digits)'
    },
    'MM': { 
        min: 11, 
        max: 11, 
        pattern: /^(\+?86\d{10}|\d{11})$/,
        countryCode: '+86',
        description: 'Chinese mobile numbers (11 digits)'
    },
    'CL': { 
        min: 8, 
        max: 9, 
        pattern: /^(\+?56\d{7,8}|\d{8,9})$/,
        countryCode: '+56',
        description: 'Chilean mobile numbers (8-9 digits)'
    },
    'CO': { 
        min: 10, 
        max: 10, 
        pattern: /^(\+?57\d{9}|\d{10})$/,
        countryCode: '+57',
        description: 'Colombian mobile numbers (10 digits)'
    },
    'JP': { 
        min: 10, 
        max: 11, 
        pattern: /^(\+?81\d{9,10}|\d{10,11})$/,
        countryCode: '+81',
        description: 'Japanese mobile numbers (10-11 digits)'
    },
    'MO': { 
        min: 8, 
        max: 8, 
        pattern: /^(\+?853\d{7}|\d{8})$/,
        countryCode: '+853',
        description: 'Macau mobile numbers (8 digits)'
    },
    'MX': { 
        min: 10, 
        max: 10, 
        pattern: /^(\+?52\d{9}|\d{10})$/,
        countryCode: '+52',
        description: 'Mexican mobile numbers (10 digits)'
    },
    'AE': { 
        min: 9, 
        max: 9, 
        pattern: /^(\+?971\d{8}|\d{9})$/,
        countryCode: '+971',
        description: 'UAE mobile numbers (9 digits)'
    },
    'AU': { 
        min: 9, 
        max: 9, 
        pattern: /^(\+?61\d{8}|\d{9})$/,
        countryCode: '+61',
        description: 'Australian mobile numbers (9 digits)'
    },
    'HK': { 
        min: 8, 
        max: 8, 
        pattern: /^(\+?852\d{7}|\d{8})$/,
        countryCode: '+852',
        description: 'Hong Kong mobile numbers (8 digits)'
    },
    'NZ': { 
        min: 8, 
        max: 9, 
        pattern: /^(\+?64\d{7,8}|\d{8,9})$/,
        countryCode: '+64',
        description: 'New Zealand mobile numbers (8-9 digits)'
    },
    'US': { 
        min: 10, 
        max: 10, 
        pattern: /^(\+?1\d{10}|\d{10})$/,
        countryCode: '+1',
        description: 'US mobile numbers (10 digits)'
    },
    'GB': { 
        min: 10, 
        max: 11, 
        pattern: /^(\+?44\d{9,10}|\d{10,11})$/,
        countryCode: '+44',
        description: 'UK mobile numbers (10-11 digits)'
    },
    'SA': { 
        min: 9, 
        max: 9, 
        pattern: /^(\+?966\d{8}|\d{9})$/,
        countryCode: '+966',
        description: 'Saudi mobile numbers (9 digits)'
    }
};

// Helper function to get phone validation for a specific country
export const getPhoneValidation = (country) => {
    const rules = phoneValidationRules[country];
    if (!rules) {
        return {
            min: 9,
            max: 15,
            pattern: /^\+?\d{9,15}$/,
            countryCode: '',
            description: 'International mobile numbers (9-15 digits)'
        };
    }
    return rules;
};
export const StateOptions = [
    { label: "Johor", value: "1" },
    { label: "Kedah", value: "2" },
    { label: "Kelantan", value: "3" },
    { label: "Melaka", value: "4" },
    { label: "Negeri Sembilan", value: "5" },
    { label: "Pahang", value: "6" },
    { label: "Pulau Pinang", value: "7" },
    { label: "Perak", value: "8" },
    { label: "Perlis", value: "9" },
    { label: "Selangor", value: "10" },
    { label: "Terengganu", value: "11" },
    { label: "Sabah", value: "12" },
    { label: "Sarawak", value: "13" },
    { label: "Kuala Lumpur", value: "14" },
    { label: "Labuan", value: "15" },
    { label: "Putrajaya ", value: "16" },


];
export const partnerOptions = [
    { value: "1", label: "NSOS" },
    { value: "2", label: "ASN" },
    { value: "3", label: "BOTH" },
]
export const locationsOption = [
    // Malaysia
    { value: "west_malaysia", label: "WEST MALAYSIA" },
    { value: "east_malaysia", label: "EAST MALAYSIA" },
    
    // Singapore
    { value: "singapore", label: "SINGAPORE" },
    
    // Philippines
    { value: "philippines", label: "PHILIPPINES" },
    
    // Indonesia
    { value: "indonesia", label: "INDONESIA" },
    
    // Thailand
    { value: "thailand", label: "THAILAND" },
    
    // Vietnam
    { value: "vietnam", label: "VIETNAM" },
    
    // Myanmar
    { value: "myanmar", label: "MYANMAR" },
    
    // Chile
    { value: "northern_region", label: "NORTHERN REGION" },
    { value: "central_region", label: "CENTRAL REGION" },
    { value: "southern_region", label: "SOUTHERN REGION" },
    { value: "austral_region", label: "AUSTRAL REGION" },
    
    // Colombia
    { value: "caribbean_region", label: "CARIBBEAN REGION" },
    { value: "pacific_region", label: "PACIFIC REGION" },
    { value: "andean_region", label: "ANDEAN REGION" },
    { value: "orinoquia_region", label: "ORINOQUIA REGION" },
    { value: "amazon_region", label: "AMAZON REGION" },
    
    // Japan
    { value: "hokkaido_region", label: "HOKKAIDO REGION" },
    { value: "tohoku_region", label: "TOHOKU REGION" },
    { value: "kanto_region", label: "KANTO REGION" },
    { value: "chubu_region", label: "CHUBU REGION" },
    { value: "kansai_region", label: "KANSAI REGION" },
    { value: "chugoku_region", label: "CHUGOKU REGION" },
    { value: "shikoku_region", label: "SHIKOKU REGION" },
    { value: "kyushu_region", label: "KYUSHU REGION" },
    { value: "okinawa_region", label: "OKINAWA REGION" },
    
    // Macau
    { value: "macau", label: "MACAU" },
    
    // Mexico
    { value: "mexico", label: "MEXICO" },
    
    // United Arab Emirates
    { value: "uae", label: "UNITED ARAB EMIRATES" },
    
    // Australia
    { value: "new_south_wales", label: "NEW SOUTH WALES" },
    { value: "victoria", label: "VICTORIA" },
    { value: "queensland", label: "QUEENSLAND" },
    { value: "south_australia", label: "SOUTH AUSTRALIA" },
    { value: "western_australia", label: "WESTERN AUSTRALIA" },
    { value: "tasmania", label: "TASMANIA" },
    
    // Hong Kong
    { value: "hong_kong", label: "HONG KONG" },
    
    // New Zealand
    { value: "new_zealand", label: "NEW ZEALAND" },
    
    // United States
    { value: "northeast_region", label: "NORTHEAST REGION" },
    { value: "southeast_region", label: "SOUTHEAST REGION" },
    { value: "midwest_region", label: "MIDWEST REGION" },
    { value: "southwest_region", label: "SOUTHWEST REGION" },
    { value: "west_region", label: "WEST REGION" },
    { value: "pacific_region", label: "PACIFIC REGION" },
    
    // United Kingdom
    { value: "united_kingdom", label: "UNITED KINGDOM" },
    
    // Saudi Arabia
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
export const shippingTypeOptions = [
    { value: "normal", label: "NORMAL" },
    { value: "standard", label: "STANDARD" },
    { value: "homeless", label: "HOMELESS" },
]
export const paymentTypeOptions = [
    { value: "cash", label: "CASH" },
    { value: "card", label: "CARD" },
    { value: "cod", label: "CASH" },
    { value: "wallet", label: "E-WALLET" },
]
export const partnerTypeOptions = [
    { value: "1", label: "NSOS" },
    { value: "2", label: "ASN" },
];

export const userRole = [
    { value: "ADMIN", label: "ADMIN" },
    { value: "FINANCE", label: "FINANCE" },
    { value: "SUPERVISOR", label: "SUPERVISOR" },
    { value: "BRANCH", label: "BRANCH" },
];

export const switchBranchPermisson =  [
    // Orders
   'create orders',

    // Branches
    'view branches', 'manage branches', 'switch branches',

    // Transactions
    'view transactions', 'create transactions',

    // Customers
    'view customers',

    // Products
    'view products', 'create product', 'edit product', 'delete product',

];

export const AdminPermission = [
    // Orders
    'view orders', 'create orders', 'update orders', 'cancel orders',

    // Users
    'manage users', 'view users', 'create users', 'edit users', 'delete users', 'invite users',

    // Branches
    'view branches', 'manage branches', 'switch branches',

    // Transactions
    'view transactions', 'create transactions', 'refund transactions',

    // Reports
    'view sales report', 'export reports',

    // Customers
    'view customers', 'delete customers',

    // Products
    'view products', 'create product', 'edit product', 'delete product',

    // Categories
    'view categories', 'create category', 'edit category', 'delete category',

    // Discounts
    'view discount', 'create discount', 'edit discount', 'delete discount',

    // Settings
    'view settings',  'edit settings',
    'close your day',
    'open your day',

    // Attendance
    'access attendance',
    'switch attendance on off',
    'view branch attendance',
];


export const NewBranchPermission = [
    // Orders
    'view orders', 'create orders', 'update orders', 'cancel orders',

    // Users
    'manage users', 'view users', 'create users', 'edit users', 'delete users', 'invite users',

    // Branches
    'switch branches',

    // Transactions
    'view transactions', 'create transactions', 'refund transactions',

    // Reports
    'view sales report', 'export reports',

    // Customers
    'view customers', 'delete customers',

    // Products
    'view products', 'create product', 'edit product', 'delete product',

    // Categories
    'view categories', 'create category', 'edit category', 'delete category',

    // Discounts
    'view discount', 'create discount', 'edit discount', 'delete discount',

    // Settings
    'view settings', 'edit settings',
    'close your day',
    'open your day',
];

export const FinancePermission = [
    'view transactions',
    'view sales report',
    'export reports',
];

export const SupervisorPermission = [
    'view customers',
    'view transactions',
    'refund transactions',
    'view sales report',
    'export reports',
    'close your day',
    'open your day',
];

export const BranchPermission = [
    'open your day',
    'view settings',
    'update orders',
    'create transactions',
    'export reports',
    'switch branches',
    'view products',
    'create orders',
    'view transactions',
    'view sales report',
    'delete customers',
    'close your day',
    'access attendance',
    'edit settings',
    'view orders',
    'cancel orders',
    'refund transactions',
    'view users',
    'view customers',
    'view discount',
    'view branches',
    'manage branches',
    'access attendance',
];


export const cardTypeOptions = [
    { value: "debit_card", label: "Debit Card" },
    { value: "credit_card", label: "Credit Card" },
    { value: "prepaid_card", label: "Prepaid Card" },
]
export const processorTypeOptions = [
    { value: "visa", label: "Visa" },
    { value: "mastercard", label: "Master Card" },
    { value: "amex", label: "Amex" },
]

export const bankNameOptions = [
    { value: "Affin Bank", label: "Affin Bank" },
    { value: "Alliance Bank", label: "Alliance Bank" },
    { value: "Ambank", label: "Ambank" },
    { value: "Agrobank", label: "Agrobank" },
    { value: "Bank Islam", label: "Bank Islam" },
    { value: "Bank Muamalat", label: "Bank Muamalat" },
    { value: "Bank Rakyat", label: "Bank Rakyat" },
    { value: "CIMB Bank (CIMB Clicks)", label: "CIMB Bank (CIMB Clicks)" },
    { value: "Hong Leong Bank", label: "Hong Leong Bank" },
    { value: "HSBC Bank", label: "HSBC Bank" },
    { value: "Maybank (Maybank2u)", label: "Maybank (Maybank2u)" },
    { value: "OCBC Bank", label: "OCBC Bank" },
    { value: "Public Bank", label: "Public Bank" },
    { value: "RHB Bank", label: "RHB Bank" },
    { value: "Standard Chartered Bank", label: "Standard Chartered Bank" },
    { value: "United Overseas Bank (UOB)", label: "United Overseas Bank (UOB)" },
    { value: "Simpanan Nasional", label: "Simpanan Nasional"}
];
