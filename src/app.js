const express = require('express')
const path = require('path')

const app = express()
const routes = require('./routes')

app.use(express.json())

app.use('/api', routes)
app.use('/uploads', express.static(path.join(process.cwd(), 'public', 'uploads')))

module.exports = app