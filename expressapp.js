
import express from 'express';

const app = express();
const PORT = 3000;

// Middleware
app.use(express.json());

// Initial movie records
let movies = [
    {
        id: 1,
        title: "Space Voyager",
        language: "English",
        genre: "Sci-Fi",
        ticketPrice: 250,
        seatsAvailable: 40
    },
    {
        id: 2,
        title: "Dil Ka Safar",
        language: "Hindi",
        genre: "Romance",
        ticketPrice: 200,
        seatsAvailable: 0
    },
    {
        id: 3,
        title: "Laugh Riot",
        language: "Hindi",
        genre: "Comedy",
        ticketPrice: 180,
        seatsAvailable: 25
    }
];

// Q1. GET /
app.get('/', (req, res) => {
    res.status(200).send(`
        <html>
            <head><title>Cinema Home</title></head>
            <body>
                <h1>Welcome to City Cinema!</h1>
                <p>Book your favourite movie tickets here.</p>
            </body>
        </html>
    `);
});

// Q1. GET /contact
app.get('/contact', (req, res) => {
    res.status(200).send(`
        <html>
            <head><title>Contact Cinema</title></head>
            <body>
                <h1>City Cinema</h1>
                <p>Address: Sector 18, Noida, Uttar Pradesh</p>
                <h3>Show Timings</h3>
                <p>Morning: 10:00 AM</p>
                <p>Afternoon: 2:00 PM</p>
                <p>Evening: 6:00 PM</p>
                <p>Night: 9:00 PM</p>
            </body>
        </html>
    `);
});

// Q2. GET /movies
app.get('/movies', (req, res) => {
    res.status(200).json(movies);
});

// Q2. GET /movies/available
// Keep this route before /movies/:id
app.get('/movies/available', (req, res) => {
    const availableMovies = movies.filter(
        movie => movie.seatsAvailable > 0
    );

    res.status(200).json(availableMovies);
});

// Q2. GET /movies/:id
app.get('/movies/:id', (req, res) => {
    const id = Number(req.params.id);

    const movie = movies.find(movie => movie.id === id);

    if (!movie) {
        return res.status(404).json({
            message: "Movie not found"
        });
    }

    res.status(200).json(movie);
});

// Q3. POST /movies
app.post('/movies', (req, res) => {
    const {
        id,
        title,
        language,
        genre,
        ticketPrice,
        seatsAvailable
    } = req.body;

    // Check missing fields
    if (
        id === undefined ||
        title === undefined ||
        language === undefined ||
        genre === undefined ||
        ticketPrice === undefined ||
        seatsAvailable === undefined ||
        title === "" ||
        language === "" ||
        genre === ""
    ) {
        return res.status(400).json({
            message: "All fields are required"
        });
    }

    // Validate price and numeric fields
    if (
        !Number.isInteger(Number(id)) ||
        !Number.isFinite(ticketPrice) ||
        ticketPrice <= 0 ||
        !Number.isFinite(seatsAvailable) ||
        seatsAvailable < 0
    ) {
        return res.status(400).json({
            message: "Invalid movie details"
        });
    }

    // Check duplicate ID
    if (movies.some(movie => movie.id === Number(id))) {
        return res.status(409).json({
            message: "Movie ID already exists"
        });
    }

    const newMovie = {
        id: Number(id),
        title,
        language,
        genre,
        ticketPrice,
        seatsAvailable
    };

    movies.push(newMovie);

    res.status(201).json({
        message: "Movie added successfully",
        movie: newMovie
    });
});

// Q3. PUT /movies/:id
app.put('/movies/:id', (req, res) => {
    const id = Number(req.params.id);

    const movie = movies.find(movie => movie.id === id);

    if (!movie) {
        return res.status(404).json({
            message: "Movie not found"
        });
    }

    const {
        title,
        language,
        genre,
        ticketPrice,
        seatsAvailable
    } = req.body;

    if (
        (title !== undefined &&
            (typeof title !== 'string' || !title.trim())) ||
        (language !== undefined &&
            (typeof language !== 'string' || !language.trim())) ||
        (genre !== undefined &&
            (typeof genre !== 'string' || !genre.trim())) ||
        (ticketPrice !== undefined &&
            (typeof ticketPrice !== 'number' ||
             !Number.isFinite(ticketPrice) || ticketPrice <= 0)) ||
        (seatsAvailable !== undefined &&
            (typeof seatsAvailable !== 'number' ||
             !Number.isFinite(seatsAvailable) || seatsAvailable < 0))
    ) {
        return res.status(400).json({
            message: "Invalid movie details"
        });
    }

    // Update fields without changing ID
    if (title !== undefined) movie.title = title;
    if (language !== undefined) movie.language = language;
    if (genre !== undefined) movie.genre = genre;
    if (ticketPrice !== undefined) movie.ticketPrice = ticketPrice;
    if (seatsAvailable !== undefined) {
        movie.seatsAvailable = seatsAvailable;
    }

    res.status(200).json({
        message: "Movie updated successfully",
        movie
    });
});

// Q3. DELETE /movies/:id
app.delete('/movies/:id', (req, res) => {
    const id = Number(req.params.id);

    const index = movies.findIndex(movie => movie.id === id);

    if (index === -1) {
        return res.status(404).json({
            message: "Movie not found"
        });
    }

    const deletedMovie = movies.splice(index, 1)[0];

    res.status(200).json({
        message: "Movie deleted successfully",
        movie: deletedMovie
    });
});

// Q4. Unknown route handling
app.use((req, res) => {
    res.status(404).json({
        message: "Route not found"
    });
});

// Q4. Error handling middleware
app.use((err, req, res, next) => {
    if (err.type === 'entity.parse.failed') {
        return res.status(400).json({
            message: "Invalid JSON format"
        });
    }

    console.error(err);

    res.status(500).json({
        message: "Internal Server Error"
    });
});

// Start server
app.listen(PORT, () => {
    console.log(
        `Express Server running at http://localhost:${PORT}`
    );
});
