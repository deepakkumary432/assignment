const express = require('express')
const app = express()
const helmet = require('helmet');
const cors = require('cors');
const dotenv = require('dotenv');
dotenv.config();
const port = process.env.PORT || 4400;
const auth = require('./controller/authController')


app.get('/', (req, res) => {
  res.send('Hello World!wfq')
});


app.use(helmet());
app.use(cors());
app.use(express.json());
app.use('/api/auth', auth);

process.on('uncaughtException', (err) => { console.error('Uncaught Exception:', err); });
process.on('unhandledRejection', (reason, promise) => { console.error('Unhandled Rejection:', reason); })

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`)
});
