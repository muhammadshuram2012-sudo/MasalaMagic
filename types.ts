export type Category = 'Appetizer' | 'Main Course' | 'Dessert' | 'Beverage' | 'Street Food';

export interface Review {
  id: string;
  recipeTitle: string;
  rating: number; // 1-5
  comment: string;
  user: string;
  date: string;
}

export interface Recipe {
  id: string;
  title: string;
  description: string;
  prepTime: string;
  cookTime: string;
  servings: number;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  cuisine: string; // e.g., Punjabi, South Indian, Bengali
  category: Category;
  calories: number;
  ingredients: string[];
  instructions: string[];
  tips: string[];
  imageUrl?: string; // Generated or placeholder
  isGenerated?: boolean;
}

export interface SearchFilters {
  query: string;
  dietary: 'All' | 'Vegetarian' | 'Non-Vegetarian' | 'Vegan';
  difficulty: 'All' | 'Easy' | 'Medium' | 'Hard';
}

export type ViewState = 'HOME' | 'SEARCH' | 'FAVORITES' | 'DETAIL';