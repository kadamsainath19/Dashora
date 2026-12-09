export const categories = [
  { name: 'Fruits', emoji: '🍊', tone: 'peach' },
  { name: 'Vegetables', emoji: '🥑', tone: 'green' },
  { name: 'Dairy & Eggs', emoji: '🥛', tone: 'blue' },
  { name: 'Snacks', emoji: '🍿', tone: 'yellow' },
  { name: 'Beverages', emoji: '🧃', tone: 'pink' },
  { name: 'Bakery', emoji: '🥐', tone: 'cream' },
  { name: 'Personal Care', emoji: '🧴', tone: 'lilac' },
  { name: 'Household Essentials', emoji: '🧻', tone: 'mint' },
];

export const products = [
  { id: 'bananas', name: 'Fresh Bananas', detail: '6 pcs · farm fresh', category: 'Fruits', price: 42, originalPrice: 55, image: 'photo-1571771894821-ce9b6c11b08e' },
  { id: 'apples', name: 'Royal Gala Apples', detail: '4 pcs · approx. 500 g', category: 'Fruits', price: 129, originalPrice: 155, image: 'photo-1560806887-1e4cd0b6cbd6' },
  { id: 'oranges', name: 'Nagpur Oranges', detail: '4 pcs · juicy & sweet', category: 'Fruits', price: 69, image: 'photo-1547514701-42782101795e' },
  { id: 'avocado', name: 'Creamy Avocado', detail: '1 pc · ready to eat', category: 'Fruits', price: 89, image: 'photo-1523049673857-eb18f1d7b578' },
  { id: 'tomatoes', name: 'Farm Tomatoes', detail: '500 g · locally grown', category: 'Vegetables', price: 32, originalPrice: 40, image: 'photo-1546094096-0df4bcaaa337' },
  { id: 'potatoes', name: 'Potatoes', detail: '1 kg · everyday essential', category: 'Vegetables', price: 38, image: 'photo-1518977676601-b53f82aba655' },
  { id: 'onions', name: 'Red Onions', detail: '1 kg · hand-picked', category: 'Vegetables', price: 44, image: 'photo-1508747703725-719777637510' },
  { id: 'spinach', name: 'Baby Spinach', detail: '200 g · washed & fresh', category: 'Vegetables', price: 35, image: 'photo-1576045057995-568f588f82fb' },
  { id: 'milk', name: 'Amul Taaza Milk', detail: '1 L · toned milk', category: 'Dairy & Eggs', price: 68, image: 'photo-1563636619-e9143da7973b' },
  { id: 'curd', name: 'Mother Dairy Curd', detail: '400 g · creamy dahi', category: 'Dairy & Eggs', price: 45, image: 'photo-1488477181946-6428a0291777' },
  { id: 'eggs', name: 'Farm Fresh Eggs', detail: '6 pcs · protein rich', category: 'Dairy & Eggs', price: 54, image: 'photo-1518569656558-1f25e69d93d7' },
  { id: 'paneer', name: 'Fresh Paneer', detail: '200 g · malai paneer', category: 'Dairy & Eggs', price: 92, originalPrice: 110, image: 'photo-1631452180519-c014fe946bc7' },
  { id: 'butter', name: 'Amul Butter', detail: '100 g · salted', category: 'Dairy & Eggs', price: 58, image: 'photo-1589985270826-4b7bb135bc9d' },
  { id: 'chips', name: "Lay's Classic Chips", detail: '52 g · salted', category: 'Snacks', price: 20, image: 'photo-1566478989037-eec170784d0b' },
  { id: 'biscuits', name: 'Good Day Cookies', detail: '120 g · butter cookies', category: 'Snacks', price: 35, image: 'photo-1558961363-fa8fdf82db35' },
  { id: 'maggi', name: 'Maggi 2-Minute Noodles', detail: 'Pack of 2 · masala', category: 'Snacks', price: 28, image: 'photo-1569718212165-3a8278d5f624' },
  { id: 'coke', name: 'Coca-Cola', detail: '750 ml · chilled', category: 'Beverages', price: 40, image: 'photo-1554866585-cd94860890b7' },
  { id: 'juice', name: 'Real Orange Juice', detail: '1 L · no added colour', category: 'Beverages', price: 115, originalPrice: 130, image: 'photo-1600271886742-f049cd451bba' },
  { id: 'bread', name: 'Harvest Brown Bread', detail: '400 g · whole wheat', category: 'Bakery', price: 48, image: 'photo-1509440159596-0249088772ff' },
  { id: 'croissant', name: 'Butter Croissant', detail: '2 pcs · baked today', category: 'Bakery', price: 75, image: 'photo-1555507036-ab1f4038808a' },
  { id: 'shampoo', name: 'Daily Care Shampoo', detail: '180 ml · nourishing', category: 'Personal Care', price: 119, image: 'photo-1608248543803-ba4f8c70ae0b' },
  { id: 'tissue', name: 'Soft Touch Tissues', detail: '100 pulls · 2 ply', category: 'Household Essentials', price: 65, image: 'photo-1584556812952-905ffd0c611a' },
  { id: 'rice', name: 'Everyday Basmati Rice', detail: '1 kg · aged grains', category: 'Household Essentials', price: 105, image: 'photo-1586201375761-83865001e31c' },
  { id: 'atta', name: 'Whole Wheat Atta', detail: '1 kg · stone ground', category: 'Household Essentials', price: 58, image: 'photo-1627485937980-221c88ac04f9' },
];

export const productImage = (image) =>
  `https://images.unsplash.com/${image}?auto=format&fit=crop&w=640&q=82`;

export const fallbackImage = (label) => {
  const safeLabel = label.replace(/[&<>"']/g, '');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="440" viewBox="0 0 640 440"><rect width="640" height="440" fill="#e9efdc"/><circle cx="320" cy="205" r="118" fill="#d9e8bf"/><path d="M253 229c27-62 107-67 137-8-29 54-102 59-137 8Z" fill="#99ba64"/><path d="M318 225c-1-45 21-74 60-91-2 42-19 76-60 91Z" fill="#668944"/><text x="320" y="337" text-anchor="middle" fill="#17152b" font-family="Arial,sans-serif" font-size="21" font-weight="700">${safeLabel}</text><text x="320" y="370" text-anchor="middle" fill="#777584" font-family="Arial,sans-serif" font-size="13">DASHORA FRESH PICK</text></svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
};
