import React, { useState, useEffect } from 'react';
import { Recipe, Review } from '../types';
import { X, Clock, Users, Flame, ChefHat, Sparkles, Heart, Star, Send, User } from 'lucide-react';
import { generateRecipeImage } from '../services/geminiService';
import { ThinkingLoader } from './ThinkingLoader';

interface RecipeDetailProps {
  recipe: Recipe;
  onClose: () => void;
  onSave: (recipe: Recipe) => void;
  isSaved: boolean;
}

const ReviewSection: React.FC<{ recipeTitle: string }> = ({ recipeTitle }) => {
    const [reviews, setReviews] = useState<Review[]>([]);
    const [rating, setRating] = useState(0);
    const [comment, setComment] = useState('');
    const [userName, setUserName] = useState('');

    const normalizedTitle = recipeTitle.toLowerCase().trim();

    useEffect(() => {
        const stored = localStorage.getItem('masalaMagic_reviews');
        if (stored) {
            const allReviews = JSON.parse(stored);
            setReviews(allReviews[normalizedTitle] || []);
        }
    }, [normalizedTitle]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (rating === 0) return alert("Please select a rating");
        if (!userName.trim()) return alert("Please enter your name");

        const newReview: Review = {
            id: crypto.randomUUID(),
            recipeTitle: normalizedTitle,
            rating,
            comment,
            user: userName,
            date: new Date().toLocaleDateString()
        };

        const stored = localStorage.getItem('masalaMagic_reviews');
        const allReviews = stored ? JSON.parse(stored) : {};
        const recipeReviews = allReviews[normalizedTitle] || [];
        
        const updatedReviews = [newReview, ...recipeReviews];
        allReviews[normalizedTitle] = updatedReviews;
        
        localStorage.setItem('masalaMagic_reviews', JSON.stringify(allReviews));
        setReviews(updatedReviews);
        setComment('');
        setRating(0);
        // keep username for convenience
    };

    const averageRating = reviews.length 
        ? (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1)
        : 'New';

    return (
        <div className="mt-12 border-t border-stone-200 pt-8">
            <h3 className="text-2xl font-serif font-bold text-stone-800 mb-6 flex items-center justify-between">
                <span>Reviews & Ratings</span>
                <span className="text-lg bg-saffron-50 text-saffron-800 px-3 py-1 rounded-full border border-saffron-100 flex items-center gap-1">
                    <Star size={16} className="fill-current text-saffron-500" />
                    {averageRating} <span className="text-stone-400 text-sm font-sans font-normal">({reviews.length})</span>
                </span>
            </h3>

            {/* Review Form */}
            <form onSubmit={handleSubmit} className="bg-stone-50 p-6 rounded-xl mb-8 border border-stone-200">
                <h4 className="font-bold text-stone-700 mb-4">Tried this recipe? Leave a review!</h4>
                <div className="flex flex-col gap-4">
                    <div className="flex items-center gap-2 mb-2">
                        {[1, 2, 3, 4, 5].map((star) => (
                            <button
                                key={star}
                                type="button"
                                onClick={() => setRating(star)}
                                className={`transition-all hover:scale-110 ${rating >= star ? 'text-yellow-500 fill-current' : 'text-stone-300'}`}
                            >
                                <Star size={28} fill={rating >= star ? "currentColor" : "none"} />
                            </button>
                        ))}
                    </div>
                    <div className="flex gap-4 flex-col sm:flex-row">
                        <input 
                            type="text" 
                            placeholder="Your Name" 
                            className="flex-1 px-4 py-2 rounded-lg border border-stone-300 focus:outline-none focus:ring-2 focus:ring-saffron-500"
                            value={userName}
                            onChange={(e) => setUserName(e.target.value)}
                        />
                         <input 
                            type="text" 
                            placeholder="Share your thoughts... (optional)" 
                            className="flex-[2] px-4 py-2 rounded-lg border border-stone-300 focus:outline-none focus:ring-2 focus:ring-saffron-500"
                            value={comment}
                            onChange={(e) => setComment(e.target.value)}
                        />
                        <button 
                            type="submit" 
                            className="bg-saffron-500 hover:bg-saffron-600 text-white px-6 py-2 rounded-lg font-bold transition-colors flex items-center justify-center gap-2"
                        >
                            <Send size={16} /> Post
                        </button>
                    </div>
                </div>
            </form>

            {/* Reviews List */}
            <div className="space-y-4">
                {reviews.length === 0 ? (
                    <p className="text-stone-500 italic text-center py-4">No reviews yet. Be the first to taste and tell!</p>
                ) : (
                    reviews.map((review) => (
                        <div key={review.id} className="bg-white p-4 rounded-lg border border-stone-100 shadow-sm">
                            <div className="flex justify-between items-start mb-2">
                                <div className="flex items-center gap-2">
                                    <div className="w-8 h-8 bg-stone-200 rounded-full flex items-center justify-center text-stone-500">
                                        <User size={16} />
                                    </div>
                                    <span className="font-bold text-stone-800">{review.user}</span>
                                </div>
                                <div className="flex text-yellow-500">
                                    {[...Array(5)].map((_, i) => (
                                        <Star key={i} size={14} fill={i < review.rating ? "currentColor" : "none"} className={i >= review.rating ? "text-stone-200" : ""} />
                                    ))}
                                </div>
                            </div>
                            <p className="text-stone-600 text-sm">{review.comment}</p>
                            <span className="text-xs text-stone-400 mt-2 block">{review.date}</span>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}

export const RecipeDetail: React.FC<RecipeDetailProps> = ({ recipe, onClose, onSave, isSaved }) => {
  const [currentImage, setCurrentImage] = useState(recipe.imageUrl);
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);

  const handleGenerateImage = async () => {
    setIsGeneratingImage(true);
    try {
      const base64Image = await generateRecipeImage(recipe.title, recipe.description);
      setCurrentImage(base64Image);
      // Update the recipe object in parent state would be ideal, but for now local state handles visual
    } catch (e) {
      alert("Could not generate image at this time.");
    } finally {
      setIsGeneratingImage(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
      <div className="bg-white rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto shadow-2xl flex flex-col md:flex-row relative animate-in fade-in zoom-in duration-300">
        
        {/* Close Button Mobile */}
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 z-10 md:hidden bg-white/80 p-2 rounded-full shadow-lg"
        >
          <X size={24} className="text-stone-800" />
        </button>

        {/* Left Side: Image & Key Info */}
        <div className="w-full md:w-2/5 relative bg-stone-100 flex flex-col">
          <div className="relative h-64 md:h-full min-h-[300px]">
            {isGeneratingImage ? (
                <div className="absolute inset-0 flex items-center justify-center bg-stone-200">
                    <ThinkingLoader text="Plating your dish..." />
                </div>
            ) : (
                <img 
                src={currentImage} 
                alt={recipe.title} 
                className="w-full h-full object-cover"
                />
            )}
            
            <div className="absolute bottom-4 left-0 right-0 px-4 flex justify-center">
                <button 
                  onClick={handleGenerateImage}
                  className="bg-white/90 hover:bg-white text-saffron-600 px-4 py-2 rounded-full shadow-lg text-sm font-bold flex items-center gap-2 transition-all hover:scale-105 backdrop-blur-sm"
                >
                  <Sparkles size={16} />
                  Visualise with AI
                </button>
            </div>
          </div>
        </div>

        {/* Right Side: Content */}
        <div className="w-full md:w-3/5 p-6 md:p-8 overflow-y-auto">
          <div className="flex justify-between items-start mb-4">
             <div>
                <div className="flex gap-2 mb-2">
                    <span className="text-saffron-600 font-bold tracking-wider text-xs uppercase">{recipe.cuisine}</span>
                    <span className="text-stone-400 font-bold text-xs uppercase">•</span>
                    <span className="text-teal-700 font-bold tracking-wider text-xs uppercase">{recipe.category}</span>
                </div>
                <h2 className="text-3xl md:text-4xl font-serif font-bold text-stone-900 leading-tight mb-2">{recipe.title}</h2>
             </div>
             <div className="hidden md:flex gap-2">
                <button onClick={() => onSave(recipe)} className={`p-2 rounded-full border transition-colors ${isSaved ? 'bg-red-50 border-red-200 text-red-500' : 'border-stone-200 text-stone-400 hover:text-red-500'}`}>
                    <Heart size={20} fill={isSaved ? "currentColor" : "none"} />
                </button>
                <button onClick={onClose} className="p-2 rounded-full border border-stone-200 text-stone-400 hover:bg-stone-100 hover:text-stone-800 transition-colors">
                    <X size={20} />
                </button>
             </div>
          </div>

          <p className="text-stone-600 italic mb-6 border-l-4 border-saffron-300 pl-4">
            {recipe.description}
          </p>

          {/* Quick Stats */}
          <div className="grid grid-cols-4 gap-2 mb-8 bg-stone-50 p-4 rounded-xl">
             <div className="text-center">
                <Clock className="mx-auto text-saffron-500 mb-1" size={20} />
                <span className="block text-xs text-stone-500">Prep</span>
                <span className="font-bold text-stone-800 text-sm">{recipe.prepTime}</span>
             </div>
             <div className="text-center border-l border-stone-200">
                <Flame className="mx-auto text-saffron-500 mb-1" size={20} />
                <span className="block text-xs text-stone-500">Cook</span>
                <span className="font-bold text-stone-800 text-sm">{recipe.cookTime}</span>
             </div>
             <div className="text-center border-l border-stone-200">
                <Users className="mx-auto text-saffron-500 mb-1" size={20} />
                <span className="block text-xs text-stone-500">Serves</span>
                <span className="font-bold text-stone-800 text-sm">{recipe.servings}</span>
             </div>
             <div className="text-center border-l border-stone-200">
                <ChefHat className="mx-auto text-saffron-500 mb-1" size={20} />
                <span className="block text-xs text-stone-500">Level</span>
                <span className="font-bold text-stone-800 text-sm">{recipe.difficulty}</span>
             </div>
          </div>

          {/* Ingredients & Instructions */}
          <div className="space-y-8">
            <div>
                <h3 className="text-xl font-serif font-bold text-stone-800 mb-4 flex items-center gap-2">
                    <span className="w-8 h-1 bg-saffron-500 rounded-full"></span>
                    Ingredients
                </h3>
                <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {recipe.ingredients.map((ing, i) => (
                        <li key={i} className="flex items-start gap-2 text-stone-700">
                            <span className="w-1.5 h-1.5 mt-2 bg-saffron-400 rounded-full shrink-0"></span>
                            <span>{ing}</span>
                        </li>
                    ))}
                </ul>
            </div>

            <div>
                <h3 className="text-xl font-serif font-bold text-stone-800 mb-4 flex items-center gap-2">
                    <span className="w-8 h-1 bg-saffron-500 rounded-full"></span>
                    Instructions
                </h3>
                <ol className="space-y-4">
                    {recipe.instructions.map((step, i) => (
                        <li key={i} className="flex gap-4">
                            <span className="flex-shrink-0 w-8 h-8 bg-stone-100 text-saffron-600 font-bold rounded-full flex items-center justify-center text-sm border border-stone-200">
                                {i + 1}
                            </span>
                            <p className="text-stone-700 mt-1 leading-relaxed">{step}</p>
                        </li>
                    ))}
                </ol>
            </div>

            {recipe.tips && recipe.tips.length > 0 && (
                <div className="bg-yellow-50 p-5 rounded-lg border border-yellow-100">
                    <h4 className="text-yellow-800 font-bold mb-2 flex items-center gap-2">
                        <Sparkles size={16} /> Chef's Tips
                    </h4>
                    <ul className="space-y-1 text-yellow-900/80 text-sm">
                        {recipe.tips.map((tip, i) => (
                            <li key={i}>• {tip}</li>
                        ))}
                    </ul>
                </div>
            )}
          </div>
          
          <ReviewSection recipeTitle={recipe.title} />

          <div className="mt-8 pt-6 border-t border-stone-100 md:hidden">
            <button onClick={() => onSave(recipe)} className={`w-full py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-colors ${isSaved ? 'bg-red-50 text-red-600' : 'bg-stone-900 text-white'}`}>
                <Heart size={20} fill={isSaved ? "currentColor" : "none"} />
                {isSaved ? 'Saved to Favorites' : 'Save Recipe'}
            </button>
          </div>

        </div>
      </div>
    </div>
  );
};