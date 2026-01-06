export interface Soup {
  id: number;
  name: string;
  ingredients: string[];
  price: number;
  hot: boolean;
  description: string;
  imgUrl: string;
  origin: {
    country?: string;
    region?: string;
  };
  category: string;
  nullValue: null;
}

export type SoupCategory = 'all' | 'vegetarian';

