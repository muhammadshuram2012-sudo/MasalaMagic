import React from 'react';
import { Recipe, Review } from '../types';
import { Clock, ChefHat, Star } from 'lucide-react';

interface RecipeCardProps {
  recipe: Partial<Recipe>;
  onClick: () => void;
}

export const RecipeCard: React.FC<RecipeCardProps> = ({ recipe, onClick }) => {
  // Calculate average rating from localStorage
  const getAverageRating = () => {
    if (!recipe.title) return 0;
    try {
      const stored = localStorage.getItem('masalaMagic_reviews');
      if (!stored) return 0;
      const allReviews: Record<string, Review[]> = JSON.parse(stored);
      const recipeReviews = allReviews[recipe.title.toLowerCase().trim()] || [];
      if (recipeReviews.length === 0) return 0;
      
      const sum = recipeReviews.reduce((acc, r) => acc + r.rating, 0);
      return (sum / recipeReviews.length).toFixed(1);
    } catch (e) {
      return 0;
    }
  };

  const rating = getAverageRating();

  return (
    <div 
      onClick={onClick}
      className="group bg-white rounded-xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden cursor-pointer border border-stone-100 flex flex-col h-full"
    >
      <div className="relative h-48 overflow-hidden">
        <img 
          src={recipe.imageUrl} 
          alt={recipe.title} 
          className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-700"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-4">
          <span className="text-white font-semibold text-sm">View Recipe &rarr;</span>
        </div>
        <div className="absolute top-3 right-3 flex flex-col gap-1 items-end">
            {recipe.cuisine && (
            <span className="bg-white/90 backdrop-blur-sm text-saffron-900 text-xs font-bold px-3 py-1 rounded-full shadow-sm">
                {recipe.cuisine}
            </span>
            )}
             {recipe.category && (
            <span className="bg-teal-900/90 backdrop-blur-sm text-white text-[10px] uppercase tracking-wide font-bold px-2 py-0.5 rounded-sm shadow-sm">
                {recipe.category}
            </span>
            )}
        </div>
      </div>
      
      <div className="p-5 flex-1 flex flex-col">
        <div className="flex justify-between items-start mb-2">
            <h3 className="text-xl font-serif font-bold text-stone-800 group-hover:text-saffron-600 transition-colors leading-tight">
            {recipe.title}
            </h3>
            {Number(rating) > 0 && (
                <div className="flex items-center gap-1 bg-yellow-50 px-1.5 py-0.5 rounded border border-yellow-100 shrink-0">
                    <Star size={12} className="text-yellow-500 fill-current" />
                    <span className="text-xs font-bold text-yellow-700">{rating}</span>
                </div>
            )}
        </div>
        
        <p className="text-stone-600 text-sm line-clamp-2 mb-4 flex-1">
          {recipe.description}
        </p>
        
        <div className="flex items-center justify-between text-xs text-stone-500 pt-4 border-t border-stone-100">
           {recipe.cookTime && (
            <div className="flex items-center gap-1">
                <Clock size={14} />
                <span>{recipe.cookTime}</span>
            </div>
           )}
           {recipe.difficulty && (
            <div className="flex items-center gap-1">
                <ChefHat size={14} />
                <span>{recipe.difficulty}</span>
            </div>
           )}
        </div>
      </div>
    </div>
  );
};