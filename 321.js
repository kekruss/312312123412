const express = require('express');
const axios = require('axios');
const path = require('path');

const app = express();
const PORT = 3000;

app.set('view engine', 'ejs');

app.get('/:count/news/for/:category', async (req, res) => {
    try {
        const { count, category } = req.params;
        
        const newsCount = parseInt(count);
        if (isNaN(newsCount) || newsCount <= 0) {
            return res.status(400).send('Invalid count parameter');
        }

        const rssUrl = `https://www.vedomosti.ru/rss/rubric/${category}`;
        const apiUrl = `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(rssUrl)}`;

        const response = await axios.get(apiUrl);
        const newsData = response.data;

        if (!newsData.items || !Array.isArray(newsData.items)) {
            return res.status(500).send('Invalid response from RSS service');
        }

        const limitedNews = newsData.items.slice(0, newsCount);

        const categoryNames = {
            'business': 'Бизнес',
            'economic': 'Экономика', 
            'finances': 'Финансы',
            'politics': 'Политика',
            'auto': 'Автомобили'
        };

        const html = `
            <h3>${newsCount} последних новостей в категории ${categoryNames[category] || category}</h3>
            <dl>
                ${limitedNews.map(item => `
                    <dt>${item.title}</dt>
                    <dd>${item.description || 'Описание отсутствует'}</dd>
                `).join('')}
            </dl>
        `;

        res.send(html);

    } catch (error) {
        console.error('Error:', error.message);
        res.status(500).send('Internal server error');
    }
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});