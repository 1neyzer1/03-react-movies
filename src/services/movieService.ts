import axios from 'axios';
import type { Movie } from '../types/movie';

interface MovieSearchResponse {
  results: Movie[];
}

export async function fetchMovies(
  query: string,
  signal?: AbortSignal,
): Promise<Movie[]> {
  const token = import.meta.env.VITE_TMDB_TOKEN as string | undefined;
  if (!token?.trim()) {
    throw new Error('VITE_TMDB_TOKEN is not configured.');
  }

  const response = await axios.get<MovieSearchResponse>(
    'https://api.themoviedb.org/3/search/movie',
    {
      params: { query, include_adult: false },
      headers: { Authorization: `Bearer ${token}` },
      signal,
    },
  );

  return response.data.results;
}
