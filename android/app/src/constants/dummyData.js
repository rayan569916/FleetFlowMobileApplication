
export const SERVICES = [
  { id: 'request',   name: 'add-circle-outline', label: 'Request Cargo', screen: 'RequestCargo' },
  { id: 'myreqs',    name: 'list-outline',       label: 'My Requests',   screen: 'MyRequests' },
  { id: 'payment',   name: 'wallet-outline',       label: 'Payment',       screen: 'Payment' },
  { id: 'rates',     name: 'calculator-outline', label: 'Rates',         screen: 'RatesDetails' },
  // { id: 'warehouse', name: 'location-outline',   label: 'Warehouses',    screen: null },
  // { id: 'support',   name: 'headset-outline',    label: 'Support',       screen: 'Support' },
];

export const PROMO_BANNER = {
  text: 'Ship to India & UAE starting at $5/kg',
  icon: 'arrow-forward-circle',
};




// ─── Notification Screen ─────────────────────────────────────────────────────
// export const NOTIFICATIONS = [
//   {
//     id: '1',
//     title: 'Shipment Delivered',
//     message: 'Your cargo #CC-88291 has been delivered to Kochi Warehouse.',
//     time: '2 mins ago',
//     type: 'success',
//     isRead: false,
//   },
//   {
//     id: '2',
//     title: 'Payment Confirmed',
//     message: 'We have received your payment of $450.00 for shipment #CC-88291.',
//     time: '1 hour ago',
//     type: 'payment',
//     isRead: false,
//   },
//   {
//     id: '3',
//     title: 'Departure Alert',
//     message: 'Shipment #CC-88240 has departed from Jeddah Port.',
//     time: '5 hours ago',
//     type: 'update',
//     isRead: true,
//   },
//   {
//     id: '4',
//     title: 'New Promo Code',
//     message: 'Use code CARGO10 to get 10% off on your next booking!',
//     time: '1 day ago',
//     type: 'promo',
//     isRead: true,
//   },
// ];

// ─── Support Screen ──────────────────────────────────────────────────────────


export const FAQ_LIST = [
  {
    question: 'How do I track my shipment?',
    answer: "Enter your Tracking ID in the 'Tracking' tab to see real-time updates.",
  },
  {
    question: 'What are the prohibited items?',
    answer: 'Flammable liquids, explosives, and illegal substances are strictly prohibited.',
  },
  {
    question: 'How is the shipping rate calculated?',
    answer: 'Rates are based on the higher of actual weight or volumetric weight.',
  },
];

// ─── Profile Menu Items ──────────────────────────────────────────────────────
export const PROFILE_MENU_ITEMS = [
  { id: 'security', icon: 'shield-checkmark-outline', label: 'Account Security' },
  { id: 'settings', icon: 'settings-outline',         label: 'App Settings' },
];

// ─── Notification Type → Icon mapping ────────────────────────────────────────
export const NOTIFICATION_ICONS = {
  success: { name: 'checkmark-circle',      color: '#4CAF50' },
  payment: { name: 'card-outline',          color: '#f2d21b' },
  promo:   { name: 'gift-outline',          color: '#ff9800' },
  update:  { name: 'notifications-outline', color: '#3b0d49' },
};
