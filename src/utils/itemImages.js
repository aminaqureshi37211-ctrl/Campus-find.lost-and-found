import wallet from '../assets/items/wallet.svg';
import idCard from '../assets/items/id-card.svg';
import backpack from '../assets/items/backpack.svg';
import bottle from '../assets/items/bottle.svg';
import charger from '../assets/items/charger.svg';
import book from '../assets/items/book.svg';
import phone from '../assets/items/phone.svg';
import calculator from '../assets/items/calculator.svg';
import hoodie from '../assets/items/hoodie.svg';
import keys from '../assets/items/keys.svg';
import defaultImage from '../assets/items/default.svg';

export const ITEM_IMAGES = {
  wallet,
  'id-card': idCard,
  backpack,
  bottle,
  charger,
  book,
  phone,
  calculator,
  hoodie,
  keys,
  default: defaultImage,
};

// Used when a student reports an item without uploading a photo.
export const CATEGORY_IMAGE_KEY = {
  Electronics: 'phone',
  'Bags & Wallets': 'backpack',
  'ID Cards & Documents': 'id-card',
  'Books & Stationery': 'book',
  Accessories: 'wallet',
  Keys: 'keys',
  Bottles: 'bottle',
  Clothing: 'hoodie',
  Other: 'default',
};

export function getItemImage(item) {
  if (!item) return defaultImage;
  if (item.image && typeof item.image === 'string') return item.image;
  if (item.imageKey && ITEM_IMAGES[item.imageKey]) return ITEM_IMAGES[item.imageKey];
  return defaultImage;
}
