import { Navigate, Route, Routes } from "react-router-dom";
import { MainLayout } from "./components/layout/MainLayout";
import HomePage from "./pages/home";
import LibraryPage from "./pages/library";
import FavoritesPage from "./pages/favorites";
import CollectionsPage from "./pages/collections";
import StatisticsPage from "./pages/statistics";
import SearchPage from "./pages/search";
import ImportPage from "./pages/import";
import SettingsPage from "./pages/settings";
import DetailsPage from "./pages/details";
import CollectionDetailPage from "./pages/collections/detail";

function App() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/" element={<Navigate to="/home" replace />} />
        <Route path="/home" element={<HomePage />} />
        <Route path="/library" element={<LibraryPage />} />
        <Route path="/favorites" element={<FavoritesPage />} />
        <Route path="/collections" element={<CollectionsPage />} />
        <Route path="/collections/:id" element={<CollectionDetailPage />} />
        <Route path="/statistics" element={<StatisticsPage />} />
        <Route path="/search" element={<SearchPage />} />
        <Route path="/import" element={<ImportPage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="/details/:id" element={<DetailsPage />} />
        <Route path="*" element={<Navigate to="/home" replace />} />
      </Route>
    </Routes>
  );
}

export default App;
