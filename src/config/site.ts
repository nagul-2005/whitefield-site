import { DisplayCategory } from '../types';

export const CONTACT_SETTINGS = {
  companyName: 'Whitefield Trading Co. L.L.C.',
  companyNameArabic: 'وهتفيلد للتجارة ذ.م.م',
  email: 'shemeer@whitefieldtrading.com',
  whatsappNumber: '971500000000', // placeholder
  phoneDisplay: '+971 50 000 0000',
  location: 'Dubai, United Arab Emirates',
  locationDetail: 'Al Tannak Building 185, Shop No. 1, Freej Al Murar, Deira, Dubai, UAE',
  mapsEmbedUrl: 'https://www.google.com/maps?q=Dubai%2C%20United%20Arab%20Emirates&output=embed',
  mapsDirectUrl: 'https://maps.google.com/?q=Dubai,+United+Arab+Emirates',
  social: {
    instagram: 'https://instagram.com/whitefieldtrading',
    linkedin: 'https://linkedin.com/company/whitefieldtrading',
  },
  getGeneralWhatsAppUrl: () => {
    const text = encodeURIComponent("Hello, I would like to enquire about Whitefield Trading's product range.");
    return `https://wa.me/${CONTACT_SETTINGS.whatsappNumber}?text=${text}`;
  },
  getProductWhatsAppUrl: (name: string, sku: string) => {
    const text = encodeURIComponent(`Hello, I would like to enquire about ${name} (SKU: ${sku}).`);
    return `https://wa.me/${CONTACT_SETTINGS.whatsappNumber}?text=${text}`;
  }
};

export const DISPLAY_CATEGORIES: DisplayCategory[] = [
  'Audio',
  'Cameras & Imaging',
  'Computing',
  'Gaming',
  'Mobile',
  'Mobile Accessories',
  'Home & Personal Care',
  'Storage',
  'Wearables'
];

export const CATEGORY_IMAGE_MAP: Record<DisplayCategory, string> = {
  'Audio': '/assets/audio.webp',
  'Cameras & Imaging': '/assets/camera.webp',
  'Computing': '/assets/laptop.webp',
  'Gaming': '/assets/gaming.webp',
  'Mobile': '/assets/mobile.webp',
  'Mobile Accessories': '/assets/mobile.webp',
  'Home & Personal Care': '/assets/watch.webp',
  'Storage': '/assets/laptop.webp',
  'Wearables': '/assets/watch.webp',
};

export const SOURCE_TO_DISPLAY_CATEGORY: Record<string, DisplayCategory> = {
  'Audio Devices': 'Audio',
  'Headphones': 'Audio',
  'Speaker': 'Audio',
  'Cameras': 'Cameras & Imaging',
  'Camera Accessories': 'Cameras & Imaging',
  'Laptops': 'Computing',
  'Laptops Accessories': 'Computing',
  'Software': 'Computing',
  'Office Electronics': 'Computing',
  'Keyboard': 'Computing',
  'Gaming': 'Gaming',
  'Mobiles': 'Mobile',
  'Tablets': 'Mobile',
  'Mobile Accessories': 'Mobile Accessories',
  'Small Appliances': 'Home & Personal Care',
  'Personal Care': 'Home & Personal Care',
  'Capsule': 'Home & Personal Care',
  'Electronics': 'Home & Personal Care',
  'Storage': 'Storage',
  'Wearables': 'Wearables',
};

export const TRANSLATIONS = {
  en: {
    home: 'Home',
    products: 'Products',
    about: 'About us',
    contact: 'Contact',
    whatsapp: 'WhatsApp',
    browseCatalogue: 'Browse catalogue',
    requestQuote: 'Request a quote',
    priceOnRequest: 'Price on request',
    allProducts: 'All products',
    toggleLabel: 'العربية',
    tradeEnquiriesWelcome: 'Dubai-based supply · Trade enquiries welcome',
    whatsappTradeDesk: 'WhatsApp trade desk',
    searchPlaceholderHeader: 'Search by product, model or SKU',
    searchPlaceholderMobile: 'Search name, model or SKU',
    taglineFooter: 'A Dubai-based trading and distribution partner for consumer electronics and accessories.',
    explore: 'Explore',
    categories: 'Categories',
    tradeEnquiries: 'Trade enquiries',
    allRightsReserved: 'Whitefield Trading Co. L.L.C.',
  },
  ar: {
    home: 'الرئيسية',
    products: 'المنتجات',
    about: 'من نحن',
    contact: 'اتصل بنا',
    whatsapp: 'واتساب',
    browseCatalogue: 'تصفح المنتجات',
    requestQuote: 'اطلب عرض سعر',
    priceOnRequest: 'السعر عند الطلب',
    allProducts: 'جميع المنتجات',
    toggleLabel: 'English',
    tradeEnquiriesWelcome: 'توريد من دبي · نرحب باستفسارات التجارة والجملة',
    whatsappTradeDesk: 'مكتب تواصل واتساب',
    searchPlaceholderHeader: 'ابحث بالمنتج، الطراز أو رمز SKU',
    searchPlaceholderMobile: 'ابحث بالاسم، الطراز أو الرمز',
    taglineFooter: 'شريكك في دبي لتجارة وتوزيع الأجهزة الإلكترونية الاستهلاكية وملحقاتها.',
    explore: 'استكشف',
    categories: 'الفئات',
    tradeEnquiries: 'استفسارات التجارة',
    allRightsReserved: 'وهتفيلد للتجارة ذ.م.م',
  }
};
