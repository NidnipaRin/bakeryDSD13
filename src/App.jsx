import { useEffect, useState } from 'react';
import HomePage from './components/HomePage';
import RecipeDetailPage from './components/RecipeDetailPage';
import { RECIPES } from './data/recipes';

function getRecipeIdFromHash() {
  const match = window.location.hash.match(/^#recipe-(\d+)$/);
  if (!match) return null;
  const id = Number(match[1]);
  return RECIPES.some((r) => r.id === id) ? id : null;
}

export default function App() {
  const [selectedRecipeId, setSelectedRecipeId] = useState(getRecipeIdFromHash);

  useEffect(() => {
    const handleHashChange = () => {
      setSelectedRecipeId(getRecipeIdFromHash());
      window.scrollTo({ top: 0, behavior: 'instant' });
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const handleSelectRecipe = (id) => {
    setSelectedRecipeId(id);
    window.location.hash = `recipe-${id}`;
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const handleBackHome = () => {
    setSelectedRecipeId(null);
    if (window.location.hash) {
      window.history.pushState('', document.title, window.location.pathname + window.location.search);
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const selectedRecipe = RECIPES.find((r) => r.id === selectedRecipeId);

  if (selectedRecipe) {
    return (
      <RecipeDetailPage
        key={selectedRecipe.id}
        recipe={selectedRecipe}
        totalRecipes={RECIPES.length}
        onBack={handleBackHome}
        onSelectRecipe={handleSelectRecipe}
      />
    );
  }

  return <HomePage recipes={RECIPES} onSelectRecipe={handleSelectRecipe} />;
}
