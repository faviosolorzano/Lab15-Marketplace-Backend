require('dotenv').config({ quiet: true });
const app = require('./app');
const initialize = require('./initialize');
const { sequelize } = require('./models');
const PORT = process.env.PORT || 3001;

initialize().then(() => {
  console.log('Conexión a la base de datos establecida');
  console.log('Modelos, roles y categorías sincronizados');
  const server = app.listen(PORT, '0.0.0.0', () => console.log(`Servidor corriendo en http://localhost:${PORT}`));
  const shutdown = () => server.close(() => sequelize.close().finally(() => process.exit(0)));
  process.once('SIGTERM', shutdown);
  process.once('SIGINT', shutdown);
}).catch(error => {
  console.error('No se pudo iniciar el servidor:', error.name, error.original?.code || error.message);
  process.exit(1);
});
