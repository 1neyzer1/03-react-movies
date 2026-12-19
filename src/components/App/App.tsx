import { useCallback, useEffect, useRef, useState } from 'react';
import { Toaster, toast } from 'react-hot-toast';
import { fetchMovies } from '../../services/movieService';
import type { Movie } from '../../types/movie';
import SearchBar from '../SearchBar/SearchBar';
import MovieGrid from '../MovieGrid/MovieGrid';
import Loader from '../Loader/Loader';
import ErrorMessage from '../ErrorMessage/ErrorMessage';
import MovieModal from '../MovieModal/MovieModal';
import css from './App.module.css';

export default function App() {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);
  const request = useRef<AbortController | null>(null);

  useEffect(() => () => request.current?.abort(), []);

  async function handleSearch(query: string): Promise<void> {
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    setMovies([]);
    setSelectedMovie(null);
    setError(false);
    setLoading(true);

    try {
      const results = await fetchMovies(query, controller.signal);
      if (controller.signal.aborted) return;
      setMovies(results);
      if (results.length === 0) {
        toast.error('No movies found for your request.');
      }
    } catch {
      if (!controller.signal.aborted) setError(true);
    } finally {
      if (!controller.signal.aborted) setLoading(false);
    }
  }

  const closeModal = useCallback(() => setSelectedMovie(null), []);

  return (
    <div className={css.app}>
      <SearchBar onSubmit={handleSearch} />
      <main>
        {loading ? (
          <Loader />
        ) : error ? (
          <ErrorMessage />
        ) : (
          <MovieGrid movies={movies} onSelect={setSelectedMovie} />
        )}
      </main>
      {selectedMovie && (
        <MovieModal movie={selectedMovie} onClose={closeModal} />
      )}
      <Toaster position="top-center" />
    </div>
  );
}
