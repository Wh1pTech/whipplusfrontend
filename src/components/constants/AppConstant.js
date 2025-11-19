export const ROLE = {
    "SUPERADMIN": "super-admin",
    "ADMIN": "Admin",
    "CLIENT": "Client",
    "RETAILER": "retailer",
    "LOGISTICS": "logistics"
};
export const CountryOptions = [
    { label: "Indonesia", value: "ID", id: '102' },
    { label: "Malaysia", value: "MY", id: '132' },
    { label: "Philippines", value: "PH", id: '174' },
    { label: "Singapore", value: "SG", id: '199' },
    { label: "Thailand", value: "TH", id: '219' },
    { label: "Vietnam", value: "VN", id: '240' },
    { label: "China", value: "MM", id: '45' },
    { label: "Chile", value: "CL", id: '44' },
    { label: "Colombia", value: "CO", id: '48' },
    { label: "Japan", value: "JP", id: '110' },
    { label: "Macau", value: "MO", id: '130' },
    { label: "Mexico", value: "MX", id: '142' },
    { label: "United Arab Emirates", value: "AE", id: '784' },
    { label: "Australia", value: "AU", id: '36' },
    { label: "Hong Kong", value: "HK", id: '344' },
    { label: "New Zealand", value: "NZ", id: '554' },
    { label: "United States", value: "US", id: '840' },
    { label: "United Kingdom", value: "UK", id: '826' },
    { label: "Saudi Arabia", value: "SA", id: '682' }
];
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
    { value: "west_malaysia", label: "WEST MALAYSIA" },
    { value: "east_malaysia", label: "EAST MALAYSIA" },
    { value: "singapore", label: "SINGAPORE" },
    { value: "philippines", label: "PHILIPPINES" },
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
