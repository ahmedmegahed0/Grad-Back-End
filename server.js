require('dotenv').config();
const app = require('./src/app');

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Sadat University API running on port ${PORT} [${process.env.NODE_ENV}]`);
  console.log(`Swagger Docs available at: http://localhost:${PORT}/api-docs`);
});
