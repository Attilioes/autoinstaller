export interface Software {
  id: string;
  name: string;
  wingetId: string;
  categoryId: string;
  isUserScope?: boolean;
  isStoreApp?: boolean;
}

export interface Category {
  id: string;
  name: string;
}
