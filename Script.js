const API_URL = 'http://localhost:3000/movies';   // MAKE SURE SERVER IS RUNNING ON PORT 3000

const movieListDiv = document.getElementById('movie-list');
const searchInput = document.getElementById('search-input');
const form = document.getElementById('add-movie-form');

let allMovies = [];

// EVENT DELEGATION FOR EDIT + DELETE
movieListDiv.addEventListener('click', function(event) {
    const target = event.target;

    if (target.classList.contains('delete-btn')) {
        deleteMovie(target.dataset.id);
    }

    if (target.classList.contains('edit-btn')) {
        const movieId = target.dataset.id;
        const movie = allMovies.find(m => m.id == movieId);
        if (movie) {
            editMoviePrompt(movie);
        }
    }
});

// RENDER MOVIES
function renderMovies(movies) {
    movieListDiv.innerHTML = "";

    if (movies.length === 0) {
        movieListDiv.innerHTML = `<p>No movies found.</p>`;
        return;
    }

    movies.forEach(movie => {
        const movieDiv = document.createElement('div');
        movieDiv.classList.add('movie-item');

        movieDiv.innerHTML = `
            <p><strong>${movie.title}</strong> (${movie.year}) - ${movie.genre}</p>
            <button class="edit-btn" data-id="${movie.id}">Edit</button>
            <button class="delete-btn" data-id="${movie.id}">Delete</button>
        `;
        movieListDiv.appendChild(movieDiv);
    });
}

// FETCH MOVIES
function fetchMovies() {
    fetch(API_URL)
        .then(res => res.json())
        .then(movies => {
            allMovies = movies;
            renderMovies(allMovies);
        })
        .catch(err => console.error("Error fetching movies:", err));
}

// SEARCH FUNCTION
searchInput.addEventListener('input', function () {
    const term = searchInput.value.toLowerCase();
    const filtered = allMovies.filter(
        m =>
            m.title.toLowerCase().includes(term) ||
            m.genre.toLowerCase().includes(term)
    );
    renderMovies(filtered);
});

// ADD MOVIE
form.addEventListener('submit', function (e) {
    e.preventDefault();

    const newMovie = {
        title: document.getElementById('title').value,
        genre: document.getElementById('genre').value,
        year: parseInt(document.getElementById('year').value, 10)
    };

    fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newMovie)
    })
    .then(res => res.json())
    .then(() => {
        form.reset();
        fetchMovies();
    })
    .catch(err => console.error("Error adding movie:", err));
});

// PROMPT EDIT MOVIE
function editMoviePrompt(movie) {
    const title = prompt("New title:", movie.title);
    const year = prompt("New year:", movie.year);
    const genre = prompt("New genre:", movie.genre);

    if (!title || !year || !genre) return;

    updateMovie(movie.id, { title, year: parseInt(year), genre });
}

// UPDATE MOVIE
function updateMovie(id, updatedData) {
    fetch(`${API_URL}/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedData)
    })
    .then(res => res.json())
    .then(() => fetchMovies())
    .catch(err => console.error("Error updating movie:", err));
}

// DELETE MOVIE
function deleteMovie(id) {
    if (!confirm("Are you sure you want to delete this movie?")) return;

    fetch(`${API_URL}/${id}`, { method: "DELETE" })
        .then(() => fetchMovies())
        .catch(err => console.error("Error deleting movie:", err));
}

// LOAD MOVIES
fetchMovies();
