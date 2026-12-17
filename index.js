require('dotenv').config();
const express = require('express');
const axios = require('axios');
const app = express();
const objectUrl = 'https://api.hubapi.com/crm/v3/objects/2-75063504';
const properties = ['name', 'species', 'bio'];
app.set('view engine', 'pug');
app.use(express.static('public'));
app.use(express.urlencoded({ extended: false }));
function headers() {
  if (!process.env.HUBSPOT_ACCESS_TOKEN) throw new Error('Missing HUBSPOT_ACCESS_TOKEN in .env');
  return { Authorization: `Bearer ${process.env.HUBSPOT_ACCESS_TOKEN}` };
}
app.get('/', async (req, res) => {
  try {
    const records = [];
    let after;
    do {
      const response = await axios.get(objectUrl, { headers: headers(), params: { properties: properties.join(','), limit: 100, after } });
      records.push(...response.data.results);
      after = response.data.paging?.next?.after;
    } while (after);
    res.render('homepage', { title: 'Pets | Integrating With HubSpot I Practicum', records });
  } catch (error) {
    console.error('HubSpot GET error:', error.response?.status || error.message);
    res.status(500).send('Could not load pets. Check your connection and configuration.');
  }
});
app.get('/update-cobj', (req, res) => {
  res.render('updates', { title: 'Update Custom Object Form | Integrating With HubSpot I Practicum' });
});
app.post('/update-cobj', async (req, res) => {
  const values = Object.fromEntries(properties.map(key => [key, String(req.body[key] || '').trim()]));
  if (properties.some(key => !values[key])) return res.status(400).send('Please complete every field.');
  try {
    await axios.post(objectUrl, { properties: values }, { headers: headers() });
    res.redirect('/');
  } catch (error) {
    console.error('HubSpot POST error:', error.response?.status || error.message);
    res.status(500).send('Could not create the pet. Check your connection and configuration.');
  }
});
if (require.main === module) app.listen(3000, () => console.log('Listening on http://localhost:3000'));
module.exports = app;
