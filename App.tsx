import React, { useState, useEffect, useRef } from 'react';
import { Recipe, ViewState, SearchFilters, Category } from './types';
import { generateRecipe, suggestRecipes } from './services/geminiService';
import { RecipeCard } from './components/RecipeCard';
import { RecipeDetail } from './components/RecipeDetail';
import { ThinkingLoader } from './components/ThinkingLoader';
import { Search, ChefHat, Sparkles, Heart, Menu, X, ArrowRight, BookOpen, UtensilsCrossed, Coffee, IceCream, Pizza, Mail, Phone } from 'lucide-react';

const FEATURED_RECIPES: Partial<Recipe>[] = [
  { id: '1', title: 'Butter Chicken', description: 'Creamy tomato curry with tender chicken pieces.', cuisine: 'North Indian', category: 'Main Course', cookTime: '45m', difficulty: 'Medium', imageUrl: 'https://picsum.photos/seed/butterchicken/800/600' },
  { id: '2', title: 'Hyderabadi Biryani', description: 'Aromatic basmati rice cooked with spices and marinated meat.', cuisine: 'Hyderabadi', category: 'Main Course', cookTime: '90m', difficulty: 'Hard', imageUrl: 'https://picsum.photos/seed/biryani/800/600' },
  { id: '3', title: 'Masala Dosa', description: 'Crispy rice crepes filled with spiced potato masala.', cuisine: 'South Indian', category: 'Main Course', cookTime: '30m', difficulty: 'Medium', imageUrl: 'https://picsum.photos/seed/dosa/800/600' },
  { id: '4', title: 'Palak Paneer', description: 'Cottage cheese cubes in a smooth spinach gravy.', cuisine: 'North Indian', category: 'Main Course', cookTime: '40m', difficulty: 'Easy', imageUrl: 'https://picsum.photos/seed/palakpaneer/800/600' },
  { id: '5', title: 'Samosa', description: 'Crispy fried pastry with a savory filling.', cuisine: 'Indian', category: 'Appetizer', cookTime: '60m', difficulty: 'Medium', imageUrl: 'https://picsum.photos/seed/samosa/800/600' },
  { id: '6', title: 'Mango Lassi', description: 'Refreshing yogurt-based drink with mango pulp.', cuisine: 'Punjabi', category: 'Beverage', cookTime: '10m', difficulty: 'Easy', imageUrl: 'https://picsum.photos/seed/lassi/800/600' },
  { id: '7', title: 'Gulab Jamun', description: 'Sweet dough balls soaked in rose-scented syrup.', cuisine: 'Indian', category: 'Dessert', cookTime: '45m', difficulty: 'Medium', imageUrl: 'https://picsum.photos/seed/gulabjamun/800/600' },
  { id: '8', title: 'Pani Puri', description: 'Hollow crispy shells filled with spicy tamarind water.', cuisine: 'Street Food', category: 'Street Food', cookTime: '60m', difficulty: 'Hard', imageUrl: 'https://picsum.photos/seed/panipuri/800/600' }
];

const CATEGORIES: { id: Category; icon: React.ReactNode; color: string }[] = [
    { id: 'Appetizer', icon: <UtensilsCrossed size={20} />, color: 'bg-orange-100 text-orange-700' },
    { id: 'Main Course', icon: <ChefHat size={20} />, color: 'bg-red-100 text-red-700' },
    { id: 'Dessert', icon: <IceCream size={20} />, color: 'bg-pink-100 text-pink-700' },
    { id: 'Beverage', icon: <Coffee size={20} />, color: 'bg-blue-100 text-blue-700' },
    { id: 'Street Food', icon: <Pizza size={20} />, color: 'bg-yellow-100 text-yellow-700' }
];

const App: React.FC = () => {
  const [view, setView] = useState<ViewState>('HOME');
  const [searchQuery, setSearchQuery] = useState('');
  const [dietaryFilter, setDietaryFilter] = useState<'All' | 'Vegetarian' | 'Non-Vegetarian'>('All');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  
  const [currentRecipe, setCurrentRecipe] = useState<Recipe | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingText, setLoadingText] = useState('');
  
  const [recipesList, setRecipesList] = useState<Partial<Recipe>[]>(FEATURED_RECIPES);
  const [savedRecipes, setSavedRecipes] = useState<Recipe[]>([]);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Load favorites on mount
  useEffect(() => {
    const saved = localStorage.getItem('masalaMagic_favorites');
    if (saved) {
      setSavedRecipes(JSON.parse(saved));
    }
  }, []);

  // Save favorites when updated
  useEffect(() => {
    localStorage.setItem('masalaMagic_favorites', JSON.stringify(savedRecipes));
  }, [savedRecipes]);

  const handleSearch = async (e?: React.FormEvent, overrideQuery?: string, overrideCategory?: string) => {
    if (e) e.preventDefault();
    const query = overrideQuery ?? searchQuery;
    const category = overrideCategory ?? categoryFilter;
    
    // Allow empty query if a category is selected (browsing)
    if (!query.trim() && category === 'All') return;

    setIsLoading(true);
    setLoadingText(query.trim() 
        ? `Searching the spice archives for "${query}"...`
        : `Fetching delicious ${category} recipes...`
    );
    
    try {
      // First, get suggestions to populate the grid
      const suggestions = await suggestRecipes(query, category);
      setRecipesList(suggestions);
      setView('SEARCH');
      setSearchQuery(query); // update UI
      if(overrideCategory) setCategoryFilter(overrideCategory);
    } catch (error) {
      console.error(error);
      alert('Could not find recipes. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGenerateSpecific = async (title: string) => {
    setIsLoading(true);
    setLoadingText(`Chef is preparing the recipe for "${title}"...`);
    try {
      const fullRecipe = await generateRecipe(title, dietaryFilter);
      setCurrentRecipe(fullRecipe);
    } catch (error) {
      console.error(error);
      alert('Failed to generate full recipe details.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDirectGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    
    setIsLoading(true);
    setLoadingText(`Creating a unique recipe for "${searchQuery}"...`);
    try {
      const fullRecipe = await generateRecipe(searchQuery, dietaryFilter);
      setCurrentRecipe(fullRecipe);
    } catch (error) {
        console.error(error);
        alert('Failed to generate recipe.');
    } finally {
        setIsLoading(false);
    }
  }

  const toggleSave = (recipe: Recipe) => {
    const exists = savedRecipes.find(r => r.id === recipe.id || r.title === recipe.title);
    if (exists) {
      setSavedRecipes(savedRecipes.filter(r => r.id !== recipe.id && r.title !== recipe.title));
    } else {
      setSavedRecipes([...savedRecipes, recipe]);
    }
  };

  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="flex-1 flex flex-col items-center justify-center min-h-[60vh]">
          <ThinkingLoader text={loadingText} />
        </div>
      );
    }

    if (view === 'FAVORITES') {
        return (
            <div className="container mx-auto px-4 py-8">
                <h2 className="text-3xl font-serif font-bold text-stone-800 mb-8 flex items-center gap-3">
                    <Heart className="text-red-500 fill-current" /> 
                    My Cookbook
                </h2>
                {savedRecipes.length === 0 ? (
                    <div className="text-center py-20 bg-white rounded-xl shadow-sm border border-stone-100">
                        <BookOpen size={48} className="mx-auto text-stone-300 mb-4" />
                        <p className="text-stone-500 text-lg">No saved recipes yet. Start exploring!</p>
                        <button onClick={() => setView('HOME')} className="mt-4 text-saffron-600 font-bold hover:underline">
                            Browse Recipes
                        </button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {savedRecipes.map(r => (
                            <RecipeCard 
                                key={r.id} 
                                recipe={r} 
                                onClick={() => setCurrentRecipe(r)} 
                            />
                        ))}
                    </div>
                )}
            </div>
        )
    }

    return (
      <div className="container mx-auto px-4 py-8">
        {/* Category browsing on Home */}
        {view === 'HOME' && (
            <div className="mb-12">
                <h3 className="text-xl font-bold text-stone-800 mb-6 font-serif">Browse by Category</h3>
                <div className="flex flex-wrap gap-4">
                    {CATEGORIES.map((cat) => (
                        <button
                            key={cat.id}
                            onClick={() => handleSearch(undefined, '', cat.id)}
                            className={`${cat.color} px-6 py-4 rounded-xl flex items-center gap-3 transition-transform hover:scale-105 hover:shadow-md border border-black/5`}
                        >
                            <span className="p-2 bg-white/50 rounded-full">{cat.icon}</span>
                            <span className="font-bold">{cat.id}</span>
                        </button>
                    ))}
                </div>
            </div>
        )}

        <div className="flex justify-between items-end mb-8">
            <div>
                <h2 className="text-3xl font-serif font-bold text-stone-800">
                    {view === 'SEARCH' ? `Results` : "Trending from the Kitchen"}
                </h2>
                <p className="text-stone-500 mt-1">
                    {view === 'SEARCH' ? `Found ${recipesList.length} delicious ideas.` : "Authentic flavors handpicked for you."}
                </p>
            </div>
            {view === 'SEARCH' && (
                <button 
                    onClick={() => {
                        setView('HOME');
                        setRecipesList(FEATURED_RECIPES);
                        setSearchQuery('');
                        setCategoryFilter('All');
                    }}
                    className="text-saffron-600 font-bold hover:text-saffron-700 text-sm"
                >
                    Clear Search
                </button>
            )}
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {recipesList.map((recipe, idx) => (
            <RecipeCard 
              key={recipe.id || idx} 
              recipe={recipe} 
              onClick={() => handleGenerateSpecific(recipe.title!)} 
            />
          ))}
        </div>

        {view === 'HOME' && (
            <div className="mt-16 bg-teal-900 rounded-2xl p-8 md:p-12 relative overflow-hidden">
                <div className="relative z-10 text-center md:text-left max-w-2xl">
                    <h3 className="text-3xl md:text-4xl font-serif font-bold text-white mb-4">
                        Can't find what you're craving?
                    </h3>
                    <p className="text-teal-100 mb-8 text-lg">
                        Our AI Chef can generate any Desi recipe you can imagine, from grandmothers' secrets to modern fusion.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4">
                        <input 
                            type="text" 
                            placeholder="e.g. Vegan Mushroom Masala..." 
                            className="flex-1 px-6 py-3 rounded-full text-stone-800 focus:outline-none focus:ring-2 focus:ring-saffron-500"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                        <button 
                            onClick={handleDirectGenerate}
                            className="bg-saffron-500 hover:bg-saffron-600 text-white px-8 py-3 rounded-full font-bold transition-colors flex items-center justify-center gap-2"
                        >
                            <Sparkles size={18} /> Generate
                        </button>
                    </div>
                </div>
                {/* Decorative Pattern */}
                <div className="absolute right-0 top-0 h-full w-1/3 opacity-10 pointer-events-none">
                     <svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
                        <path d="M0 100 C 20 0 50 0 100 100 Z" fill="white" />
                     </svg>
                </div>
            </div>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-stone-50 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-stone-200 sticky top-0 z-40 shadow-sm">
        <div className="container mx-auto px-4 h-20 flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => { setView('HOME'); setRecipesList(FEATURED_RECIPES); setSearchQuery(''); }}>
            <div className="bg-saffron-500 p-2 rounded-lg text-white">
                <ChefHat size={24} />
            </div>
            <h1 className="text-2xl font-serif font-bold text-stone-900 tracking-tight">Masala<span className="text-saffron-600">Magic</span></h1>
          </div>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-8">
            <button 
                onClick={() => { setView('HOME'); setRecipesList(FEATURED_RECIPES); setSearchQuery(''); }}
                className={`font-bold transition-colors ${view === 'HOME' ? 'text-saffron-600' : 'text-stone-600 hover:text-stone-900'}`}
            >
                Discover
            </button>
            <button 
                onClick={() => setView('FAVORITES')}
                className={`font-bold transition-colors flex items-center gap-2 ${view === 'FAVORITES' ? 'text-saffron-600' : 'text-stone-600 hover:text-stone-900'}`}
            >
                Favorites
                {savedRecipes.length > 0 && <span className="bg-saffron-100 text-saffron-700 px-2 py-0.5 rounded-full text-xs">{savedRecipes.length}</span>}
            </button>
          </nav>

          {/* Mobile Menu Toggle */}
          <button className="md:hidden p-2" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
            {isMobileMenuOpen ? <X /> : <Menu />}
          </button>
        </div>

        {/* Mobile Nav */}
        {isMobileMenuOpen && (
            <div className="md:hidden bg-white border-t border-stone-100 p-4 flex flex-col gap-4 shadow-lg absolute w-full z-50">
                <button 
                    onClick={() => { setView('HOME'); setIsMobileMenuOpen(false); }}
                    className="text-left font-bold text-stone-700 py-2"
                >
                    Discover
                </button>
                <button 
                    onClick={() => { setView('FAVORITES'); setIsMobileMenuOpen(false); }}
                    className="text-left font-bold text-stone-700 py-2"
                >
                    Favorites ({savedRecipes.length})
                </button>
            </div>
        )}
      </header>

      {/* Hero Section (only on Home) */}
      {view === 'HOME' && !isLoading && (
        <div className="relative bg-stone-900 h-[50vh] flex items-center justify-center overflow-hidden">
            <img 
                src="https://images.unsplash.com/photo-1596797038530-2c107229654b?q=80&w=2535&auto=format&fit=crop" 
                alt="Spices" 
                className="absolute inset-0 w-full h-full object-cover opacity-40"
            />
            <div className="relative z-10 container mx-auto px-4 text-center">
                <h2 className="text-4xl md:text-6xl font-serif font-bold text-white mb-6 drop-shadow-lg">
                    The Soul of <span className="text-saffron-400">Desi</span> Flavors
                </h2>
                <p className="text-xl text-stone-200 mb-8 max-w-2xl mx-auto drop-shadow-md">
                    Explore authentic recipes or create new classics with our AI Chef.
                </p>
                
                <form onSubmit={(e) => handleSearch(e)} className="max-w-2xl mx-auto relative group">
                    <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
                        <Search className="text-stone-400 group-focus-within:text-saffron-500 transition-colors" />
                    </div>
                    <input 
                        type="text" 
                        placeholder="Search by dish, ingredient, or cuisine..." 
                        className="w-full pl-12 pr-[160px] sm:pr-[180px] py-4 rounded-full bg-white/95 backdrop-blur shadow-2xl text-stone-800 placeholder:text-stone-400 focus:outline-none focus:ring-4 focus:ring-saffron-500/30 transition-all text-lg"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                    <div className="absolute inset-y-1.5 right-1.5 flex gap-2">
                        {/* Category Dropdown for Search */}
                        <select 
                            value={categoryFilter}
                            onChange={(e) => setCategoryFilter(e.target.value)}
                            className="bg-stone-100 text-stone-600 text-xs font-bold px-2 sm:px-3 rounded-full hover:bg-stone-200 focus:outline-none border-none max-w-[80px] sm:max-w-none truncate"
                        >
                            <option value="All">All Categories</option>
                            <option value="Appetizer">Appetizers</option>
                            <option value="Main Course">Main Courses</option>
                            <option value="Dessert">Desserts</option>
                            <option value="Beverage">Beverages</option>
                            <option value="Street Food">Street Food</option>
                        </select>
                        <button 
                            type="submit" 
                            className="bg-saffron-500 hover:bg-saffron-600 text-white p-2.5 rounded-full transition-colors shrink-0"
                        >
                            <ArrowRight size={20} />
                        </button>
                    </div>
                </form>
            </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-grow">
        {renderContent()}
      </main>

      {/* Modal */}
      {currentRecipe && (
        <RecipeDetail 
            recipe={currentRecipe} 
            onClose={() => setCurrentRecipe(null)} 
            onSave={toggleSave}
            isSaved={!!savedRecipes.find(r => r.id === currentRecipe.id || r.title === currentRecipe.title)}
        />
      )}

      {/* Footer */}
      <footer className="bg-stone-900 text-stone-400 py-12 border-t border-stone-800">
        <div className="container mx-auto px-4 grid grid-cols-1 md:grid-cols-3 gap-8 text-center md:text-left">
            <div>
                <h4 className="text-2xl font-serif font-bold text-white mb-4">MasalaMagic</h4>
                <p className="text-sm leading-relaxed mb-6">
                    Connecting tradition with technology. Discover the rich heritage of Indian cuisine through the lens of modern AI.
                </p>
                <div className="flex items-center justify-center md:justify-start gap-2 text-white">
                    <Sparkles size={16} className="text-saffron-500" />
                    <span className="text-xs text-stone-500">Powered by Gemini 2.5</span>
                 </div>
            </div>
            
            <div>
                <h5 className="font-bold text-white mb-4 uppercase tracking-wider text-sm">About the Developer</h5>
                <p className="text-sm leading-relaxed mb-4">
                   Hi, I'm a passionate developer who loves building innovative web experiences. I strive to create clean, functional, and visually appealing applications that solve real-world problems.
                </p>
            </div>

            <div>
                 <h5 className="font-bold text-white mb-4 uppercase tracking-wider text-sm">Get in Touch</h5>
                 <ul className="space-y-4 text-sm">
                    <li className="flex items-center justify-center md:justify-start gap-3">
                        <Mail size={18} className="text-saffron-500 shrink-0" />
                        <a href="mailto:muhammadshuram2012@gmail.com" className="hover:text-white transition-colors break-all">muhammadshuram2012@gmail.com</a>
                    </li>
                    <li className="flex items-center justify-center md:justify-start gap-3">
                        <Phone size={18} className="text-saffron-500 shrink-0" />
                        <span className="hover:text-white transition-colors">+39 345 512 8819</span>
                    </li>
                 </ul>
            </div>
        </div>
        <div className="text-center mt-12 pt-8 border-t border-stone-800 text-xs">
            &copy; {new Date().getFullYear()} MasalaMagic. Designed & Developed with passion.
        </div>
      </footer>
    </div>
  );
};

export default App;