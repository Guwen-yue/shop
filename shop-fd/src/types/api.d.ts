export interface ApiResponse<T = any> {
  status: number;
  message: string;
  data: T;
}

export interface PaginatedData<T> {
  list: {
    data: T[];
    current_page: number;
    last_page: number;
    total: number;
  };
}

export interface GoodsItem {
  goods_id: string;
  goods_name: string;
  goods_image: string;
  goods_price_min: number;
  goods_price_max: number;
  goods_sales: number;
  goods_num?: number;
  goods_sku_id?: string;
  isChecked?: boolean;
  goods?: {
    goods_name: string;
    goods_image: string;
    goods_price_min: number;
  };
  id?: string;
}

export interface UserInfo {
  token: string;
  userId: string;
  mobile?: string;
  avatar?: string;
  nickname?: string;
}

export interface CartItem {
  id: string;
  goods_id: string;
  goods_sku_id: string;
  goods_num: number;
  isChecked: boolean;
  goods: {
    goods_name: string;
    goods_image: string;
    goods_price_min: number;
  };
}

export interface OrderInfo {
  order_id: string;
  order_status: number;
  total_num: number;
  total_price: number;
  goods: GoodsItem[];
  create_time: string;
}

export interface AddressItem {
  address_id: string;
  name: string;
  phone: string;
  detail: string;
  region: {
    province: string;
    city: string;
    region: string;
  };
}
