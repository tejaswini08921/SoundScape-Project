const express = require('express');
const router = express.Router();
const axios = require('axios');

const DEEZER_BASE_URL = 'https://api.deezer.com';

// Mood to genre mapping for Deezer
const moodToGenre = {
  'happy': 'pop',
  'chill': 'chill',
  'focus': 'classical',
  'party': 'dance',
  'sad': 'acoustic',
  'cozy': 'jazz'
};

router.get('/recommendations', async (req, res) => {
  try {
    const { mood } = req.query;
    
    if (!mood) {
      return res.status(400).json({ error: 'Mood parameter required' });
    }

    const genre = moodToGenre[mood] || 'pop';
    
    // Search for tracks by genre
    const response = await axios.get(`${DEEZER_BASE_URL}/search`, {
      params: {
        q: `genre:"${genre}"`,
        limit: 15,
        order: 'RANKING'
      }
    });

    const tracks = response.data.data.map(track => ({
      id: track.id,
      title: track.title,
      artist: track.artist.name,
      album: track.album.title,
      cover: track.album.cover_medium,
      preview: track.preview,
      duration: track.duration,
      link: track.link
    }));

    res.json({
      mood,
      genre,
      tracks
    });
  } catch (error) {
    console.error('Deezer API error:', error.response?.data || error.message);
    res.status(500).json({ error: 'Failed to fetch music recommendations' });
  }
});

module.exports = router;