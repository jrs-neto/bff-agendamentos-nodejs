const express = require('express');
const cors = require('cors');
const config = require('./config');
const routes = require('./routes');

const app = express();

const { swaggerUi, specs } = require('./swagger');

app.use(cors());
app.use(express.json());

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(specs));
app.use('/', routes);

app.listen(config.port, () => {
    console.log(`Server running on port ${config.port}`);
});
