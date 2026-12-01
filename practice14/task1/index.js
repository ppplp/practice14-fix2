const form = document.querySelector('.movieForm');
const movieList = document.querySelector('.movieList');
const submitBtn = document.querySelector('.submitBtn');
const sortSelect = document.querySelector('.sortSelect');
const sortBtn = document.querySelector('.sortBtn');

const savedMovies = JSON.parse(localStorage.getItem('movies'));

const movies = savedMovies || [
    {
        name: 'Назад в будущее',
        genre: 'Приключение',
        year: 1985,
        watched: true
    },
    {
        name: 'Матрица',
        genre: 'Киберпанк',
        year: 1999,
        watched: false
    }
];

let editingMovie = null;
const movieRows = [];

const dict = {
    required: val => val.trim().length > 0,
    year: val => +val > 0 && +val % 1 === 0
};

const validators = [
    {
        field: 'name',
        checkers: ['required'],
        error: 'Заполните все поля!'
    },
    {
        field: 'genre',
        checkers: ['required'],
        error: 'Заполните все поля!'
    },
    {
        field: 'year',
        checkers: ['required', 'year'],
        error: 'Введите корректный год!'
    }
];

function saveMovies() {
    localStorage.setItem('movies', JSON.stringify(movies));
}

function createRow(movie) {
    const row = document.createElement('tr');

    const columns = {
        name: movie.name,
        genre: movie.genre,
        year: movie.year,
        watched: movie.watched ? 'Да' : 'Нет'
    };

    Object.entries(columns).forEach(([key, value]) => {
        const cell = document.createElement('td');
        cell.textContent = value;
        row.append(cell);
    });

    const actionCell = document.createElement('td');

    const editBtn = document.createElement('button');
    editBtn.textContent = 'Редактировать';

    const deleteBtn = document.createElement('button');
    deleteBtn.textContent = 'Удалить';

    editBtn.addEventListener('click', () => {
        Object.entries(movie).forEach(([key, value]) => {
            const input = form.querySelector(`[name="${key}"]`);
            if (!input) return;

            if (input.type === 'checkbox') {
                input.checked = value;
            } else {
                input.value = value;
            }
        });

        editingMovie = movie;
        submitBtn.textContent = 'Сохранить';
    });

    deleteBtn.addEventListener('click', () => {
        const index = movies.indexOf(movie);

        if (index === -1) return;

        movies.splice(index, 1);
        movieRows.splice(index, 1);
        row.remove();
        saveMovies();
    });

    actionCell.append(editBtn, deleteBtn);
    row.append(actionCell);

    movieRows.push(row);

    return row;
}

movies.forEach(movie => movieList.append(createRow(movie)));
saveMovies();

form.addEventListener('submit', event => {
    event.preventDefault();

    const formData = new FormData(form);
    const objData = Object.fromEntries(formData.entries());

    for (const rule of validators) {
        const value = objData[rule.field] ?? '';
        const isValid = rule.checkers.every(checkerName => dict[checkerName](value));

        if (!isValid) {
            alert(rule.error);
            return;
        }
    }

    const name = objData.name.trim();
    const genre = objData.genre.trim();
    const year = +objData.year;
    const watched = formData.has('watched');

    if (editingMovie) {
        editingMovie.name = name;
        editingMovie.genre = genre;
        editingMovie.year = year;
        editingMovie.watched = watched;

        const index = movies.indexOf(editingMovie);
        const row = movieRows[index];

        const values = [name, genre, year, watched ? 'Да' : 'Нет'];
        values.forEach((value, i) => {
            row.children[i].textContent = value;
        });

        editingMovie = null;
        submitBtn.textContent = 'Добавить';
    } else {
        const newMovie = {
            name,
            genre,
            year,
            watched
        };

        movies.push(newMovie);
        movieList.append(createRow(newMovie));
    }

    saveMovies();
    form.reset();
});

sortBtn.addEventListener('click', () => {
    const sortType = sortSelect.value;

    movies.sort((a, b) => {
        const valA = a[sortType];
        const valB = b[sortType];

        if (!isNaN(valA) && !isNaN(valB)) {
            return valA - valB;
        }

        return String(valA).localeCompare(String(valB), 'ru');
    });

    movieList.innerHTML = '';
    movieRows.length = 0;

    movies.forEach(movie => movieList.append(createRow(movie)));
});
