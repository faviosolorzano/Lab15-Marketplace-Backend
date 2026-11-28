const { setTimeout: delay } = require('node:timers/promises');

const transientCodes = new Set([
  'PROTOCOL_CONNECTION_LOST', 'ECONNRESET', 'ECONNREFUSED',
  'ETIMEDOUT', 'EAI_AGAIN', 'EPIPE'
]);

module.exports = async function connect(sequelize, wait = delay, log = console.warn) {
  const attempts = 6;
  for (let attempt = 1; attempt <= attempts; attempt++) {
    try {
      await sequelize.authenticate();
      return;
    } catch (error) {
      const code = error.original?.code || error.parent?.code || error.code;
      if (!transientCodes.has(code) || attempt === attempts) throw error;
      log(`Conexión MySQL temporalmente no disponible (${code}). Reintento ${attempt}/${attempts - 1} en 5 segundos.`);
      await wait(5000);
    }
  }
};
