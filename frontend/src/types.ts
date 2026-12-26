export interface BrandSettings {
  id: number;
  brand_name: string;
  brand_tagline: string;
  logo_url: string;
  accent_color: string;
  announcement_enabled: boolean;
  announcement_text: string;
  announcement_link_label: string;
  announcement_link_url: string;
  support_email: string;
  support_phone: string;
  support_hours: string;
  whatsapp_number: string;
  currency_symbol: string;
  meta_description: string;
  instagram_url: string;
  facebook_url: string;
  youtube_url: string;
  updated_at?: string;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  description: string;
  image_url: string;
  nav_group: string;
  show_on_homepage: boolean;
  is_active: boolean;
  sort_order: number;
  product_count: number;
}

export interface Collection {
  id: number;
  name: string;
  slug: string;
  subtitle: string;
  description: string;
  image_url: string;
  is_featured: boolean;
  is_active: boolean;
  sort_order: number;
  product_count: number;
}

export interface ProductMedia {
  id?: number;
  url: string;
  public_id?: string;
  media_type: 'image' | 'video';
  alt_text?: string;
  is_primary?: boolean;
  sort_order?: number;
}

export interface ProductVariant {
  id?: number;
  size_label: string;
  stock_quantity: number;
  price_override?: string | number | null;
  is_available: boolean;
}

export interface ProductListItem {
  id: number;
  sku: string;
  name: string;
  slug: string;
  category: number;
  category_name: string;
  category_slug: string;
  collection: number | null;
  collection_name: string;
  collection_slug: string;
  short_description: string;
  price: string;
  compare_at_price: string | null;
  metal_type: string;
  stone_type: string;
  diamond_carat: string | null;
  country_of_origin: string;
  gender: string;
  is_featured: boolean;
  is_new_arrival: boolean;
  is_bestseller: boolean;
  is_inquiry_only: boolean;
  is_active: boolean;
  stock_quantity: number;
  primary_image: string;
  has_video: boolean;
  is_wishlisted: boolean;
  view_count: number;
  created_at: string;
}

export interface ProductDetail extends ProductListItem {
  description: string;
  metal_weight_grams: string | null;
  bis_hallmark: string;
  package_contents: string;
  delivery_info: string;
  media: ProductMedia[];
  variants: ProductVariant[];
  updated_at: string;
}

export interface CampaignBanner {
  id: number;
  title: string;
  subtitle: string;
  placement:
    | 'hero'
    | 'editorial_pair'
    | 'split_story'
    | 'split_appointment'
    | 'experience_card'
    | 'promo_pill';
  media_url: string;
  media_public_id?: string;
  media_type: 'image' | 'video';
  poster_url: string;
  cta_label: string;
  cta_url: string;
  is_active: boolean;
  sort_order: number;
}

export interface BoutiqueStore {
  id: number;
  name: string;
  city: string;
  address: string;
  phone: string;
  email: string;
  hours: string;
  map_url: string;
  is_active: boolean;
}

export interface InquiryRecord {
  id: number;
  full_name: string;
  email: string;
  phone: string;
  inquiry_type: string;
  inquiry_type_label: string;
  preferred_contact: string;
  product: number | null;
  product_name: string;
  product_sku: string;
  product_slug: string;
  subject: string;
  message: string;
  status: 'new' | 'in_progress' | 'contacted' | 'resolved' | 'archived';
  status_label: string;
  admin_notes: string;
  is_read: boolean;
  source_page: string;
  created_at: string;
  updated_at: string;
}

export interface AppointmentRecord {
  id: number;
  title: string;
  first_name: string;
  last_name: string;
  full_name: string;
  email: string;
  phone: string;
  preferred_contact: string;
  preferred_date: string | null;
  preferred_slot: string;
  category: string;
  collection: string;
  store: number | null;
  store_name: string;
  store_city: string;
  consultation_type: 'in_store' | 'virtual';
  message: string;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  status_label: string;
  admin_notes: string;
  is_read: boolean;
  created_at: string;
}

export interface OrderItem {
  id: number;
  product: number | null;
  product_name: string;
  product_sku: string;
  image_url: string;
  size_label: string;
  unit_price: string;
  quantity: number;
  line_total: string;
}

export interface OrderRecord {
  id: number;
  order_number: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  address_line: string;
  city: string;
  state: string;
  postal_code: string;
  gift_message: string;
  gift_wrap: boolean;
  payment_mode: string;
  payment_mode_label: string;
  payment_status: string;
  subtotal_amount: string;
  tax_amount: string;
  total_amount: string;
  status: string;
  status_label: string;
  admin_notes: string;
  is_read: boolean;
  items: OrderItem[];
  created_at: string;
}

export interface User {
  id: number;
  email: string;
  username: string;
  first_name: string;
  last_name: string;
  full_name: string;
  is_staff: boolean;
  date_joined: string;
}

export interface CartItem {
  productId: number;
  slug: string;
  sku: string;
  name: string;
  collectionName: string;
  price: number;
  imageUrl: string;
  sizeLabel: string;
  availableSizes: string[];
  quantity: number;
}

export interface HomePayload {
  brand: BrandSettings;
  banners: {
    hero: CampaignBanner[];
    editorial_pair: CampaignBanner[];
    split_story: CampaignBanner[];
    split_appointment: CampaignBanner[];
    experience_card: CampaignBanner[];
    promo_pill: CampaignBanner[];
  };
  featured_products: ProductListItem[];
  new_arrivals: ProductListItem[];
  categories: Category[];
  collections: Collection[];
}
