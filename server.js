const express = require('express');
const path = require('node:path');
const app = express();

app.disable('x-powered-by');
app.use(express.static(path.join(__dirname, 'express')));

if (require.main === module) {
  const port = Number(process.env.PORT || 3000);
  app.listen(port, 'localhost', () => {
    console.log('LVR Flote guide running at http://localhost:' + port);
  });
}

module.exports = app;
