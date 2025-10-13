/**
 * Name: Valeria Heredia
 * Date: October 12, 2025
 * Course: IT302 – 451
 * Assignment: Unit 5 Express.js POST & DELETE
 * Email: vvh@njit.edu
 */
const express = require('express');
const { MongoClient } = require('mongodb');

const app = express();
const port = 3000;

// Allow JSON request bodies for POST/DELETE
app.use(express.json());

// MongoDB connection URL (replace with your MongoDB connection string)
const mongoUrl = 'mongodb+srv://vvh_db_user:Wh5QyzWlVOP4ORfA@cluster0.ikfolb7.mongodb.net/';

// Define a function to connect to MongoDB and return the database object
async function connectToMongo() {

    const client = new MongoClient(mongoUrl, { useUnifiedTopology: true });

    try {
        await client.connect();
        return client.db('it302');
    } catch (error) {
        console.error('Error connecting to MongoDB:', error);
        throw error;
    }

}

// Route to get films from MongoDB and return them as JSON
app.get('/films_vvh', async (req, res) => {

    try {
        const db = await connectToMongo();

        // Remove the filter query
        const query = {};

        // Use the query object to find all films
        const films_vvh = await db.collection('films_vvh').find(query).toArray();

        res.json(films_vvh);

    } catch (error) {
        res.status(500).json({ error: 'Error fetching films from the database' });
    }

});

// Route to get films from MongDB and handle filtering based on the "title" field
app.get('/films_title_vvh', async (req, res) => {

    try {
        const db = await connectToMongo();

        // Get the "title" filter from the query parameters
        const propertyTypeFilter = req.query.title;

        // Define a query object based on the filter, or an empty query if no filter is provided
        const query = propertyTypeFilter ? { title: propertyTypeFilter } : {};

        // Use the query object to find films that match the filter
        const films_vvh = await db.collection('films_vvh').find(query).toArray();

        res.json(films_vvh);

    } catch (error) {
        res.status(500).json({ error: 'Error fetching filtered films from the database' });
    }

});

// Route to get films from MongoDB and handle filtering based on the "genre" field
app.get('/films_genre_vvh', async (req, res) => {
    try {
        const db = await connectToMongo();
        const genreFilter = req.query.genre;
        const query = genreFilter ? { genre: genreFilter } : {};
        const films = await db.collection('films_vvh').find(query).toArray();
        res.json(films);
    } catch (error) {
        res.status(500).json({ error: 'Error fetching filtered films by genre from the database' });
    }
});

/*
Unit 6 Express.js Part 2 Exercise (POST/DELETE)

*/

// POST: create a new film (title, year, genre[array], actors[array], optional rating)
app.post('/films_vvh', async (req, res) => {

    try {
        // Step 1: Initialize DB connection
        const db = await connectToMongo();

        // Step 2: initialize 4 (or more) variables to extract the title, year, genre and actors from the req.body JSON (the request body)
        const { title, year, genre, actors, rating } = req.body;

        // (Light validation to avoid empty inserts)
        if (!title || !year || !Array.isArray(genre) || !Array.isArray(actors)) {
            return res.status(400).json({
                error: 'Missing required fields: title (string), year (number), genre (array), actors (array).'
            });
        }

        // Step 3: Call the "insertOne" function with these parameters to the films collection
        const newFilm = { title, year, genre, actors };
        if (rating !== undefined) newFilm.rating = rating;

        const result = await db.collection('films_vvh').insertOne(newFilm);

        // Step 4: If the "acknowledged" field from the results is true, respond with status 201 and an appropriate "message" field and value, otherwise status 500 with an appropriate "error" field and value
        if (result.acknowledged) {
            return res.status(201).json({ message: 'Film created successfully.' });
        } else {
            return res.status(500).json({ error: 'Insert failed (not acknowledged).' });
        }

    } catch (error) {
        // Step 5: include a try-catch block inside the entire function that returns a status 500 with an appropriate "error" field and value
        return res.status(500).json({ error: 'Error creating film.' });
    }

});

// DELETE: remove a film by title (expects { "title": "..." } in JSON body)
app.delete('/films_vvh', async (req, res) => {

    try {
        // Step 1: Initialize a variable for the MongoClient using the connectToMongo function
        const db = await connectToMongo();

        // Step 2: extract the film title from the req.body JSON (the request body)
        const { title } = req.body;

        if (!title) {
            return res.status(400).json({ error: 'Missing "title" in request body.' });
        }

        // Step 3: Call the "deleteOne" function with these parameters to the films collection
        const result = await db.collection('films_vvh').deleteOne({ title });

        // Step 4: If the "deletedCount" field from the results is 1, respond with status 200 and an appropriate "message" field and value, otherwise status 500 with an appropriate "error" field and value
        if (result.deletedCount === 1) {
            return res.status(200).json({ message: `Film "${title}" deleted successfully.` });
        } else {
            return res.status(500).json({ error: `No film found with title "${title}".` });
        }

    } catch (error) {
        // Step 5: include a try-catch block inside the entire function that returns a status 500 with an appropriate "error" field
        return res.status(500).json({ error: 'Error deleting film.' });
    }

});

// Start the server
app.listen(port, () => {
    console.log(`Server is running on http://localhost:${port}`);
});