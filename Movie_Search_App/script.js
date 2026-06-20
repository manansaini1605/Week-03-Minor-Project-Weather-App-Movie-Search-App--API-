const API_KEY = '6d847fbc';
const BASE_URL = 'https://www.omdbapi.com/';

const $ = (id) => document.getElementById(id);
const searchInput = $('searchInput');
const searchBtn = $('searchBtn');
const results = $('results');
const details = $('details');
const message = $('message');
const loader = $('loader');

const setMessage = (text, isError = false) => {
  message.textContent = text;
  message.className = `message ${isError ? 'error' : ''}`;
};

const showLoader = (show) => loader.classList.toggle('hidden', !show);

const fetchJSON = async (url) => {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Network error: ${res.status}`);
  return res.json();
};

const searchMovies = async (title) => {
  const data = await fetchJSON(`${BASE_URL}?s=${encodeURIComponent(title)}&apikey=${API_KEY}`);
  if (data.Response === 'False') throw new Error(data.Error || 'No movies found');
  return data.Search;
};

const getMovieDetails = async (imdbID) => {
  const data = await fetchJSON(`${BASE_URL}?i=${imdbID}&plot=full&apikey=${API_KEY}`);
  if (data.Response === 'False') throw new Error(data.Error || 'Movie not found');
  return data;
};

const renderCards = (movies) => {
  results.innerHTML = movies.map(({ imdbID, Title, Year, Poster }) => `
    <article class="card" data-id="${imdbID}">
      <img src="${Poster !== 'N/A' ? Poster : 'https://via.placeholder.com/300x450?text=No+Image'}" alt="${Title}" loading="lazy" />
      <div class="card-info">
        <h3>${Title}</h3>
        <span>${Year}</span>
      </div>
    </article>
  `).join('');
};

const renderDetails = (movie) => {
  const { Title, Year, Genre, Runtime, Director, Actors, Language, Plot, Poster, imdbRating } = movie;
  details.innerHTML = `
    <img src="${Poster !== 'N/A' ? Poster : 'https://via.placeholder.com/300x450?text=No+Image'}" alt="${Title}" />
    <div>
      <h2>${Title} <span class="meta">(${Year})</span></h2>
      <div class="meta">
        <span class="rating">⭐ ${imdbRating}</span>
        <span>${Runtime} • ${Genre}</span>
      </div>
      <p><strong>Director:</strong> ${Director}</p>
      <p><strong>Actors:</strong> ${Actors}</p>
      <p><strong>Language:</strong> ${Language}</p>
      <p style="margin-top:1rem"><strong>Plot:</strong> ${Plot}</p>
      <button class="close-btn" id="closeDetails">Close</button>
    </div>
  `;
  details.classList.remove('hidden');
  details.scrollIntoView({ behavior: 'smooth', block: 'start' });
  $('closeDetails').addEventListener('click', () => details.classList.add('hidden'));
};

const handleSearch = async () => {
  const query = searchInput.value.trim();
  details.classList.add('hidden');
  if (!query) {
    setMessage('Please enter a movie title.', true);
    return;
  }
  results.innerHTML = '';
  setMessage('');
  showLoader(true);
  try {
    const movies = await searchMovies(query);
    setMessage(`Found ${movies.length} result(s) for "${query}"`);
    renderCards(movies);
  } catch (err) {
    setMessage(err.message, true);
  } finally {
    showLoader(false);
  }
};

const handleCardClick = async (e) => {
  const card = e.target.closest('.card');
  if (!card) return;
  const id = card.dataset.id;
  showLoader(true);
  try {
    const movie = await getMovieDetails(id);
    renderDetails(movie);
  } catch (err) {
    setMessage(err.message, true);
  } finally {
    showLoader(false);
  }
};

searchBtn.addEventListener('click', handleSearch);
searchInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') handleSearch(); });
results.addEventListener('click', handleCardClick);

// Initial demo search
searchInput.value = 'Inception';
handleSearch();
