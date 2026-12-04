import app from './app.js'
import { connectToDb } from './db/mongo.js'

const PORT = process.env.PORT || 43187

await connectToDb()

app.listen(PORT, () => {
  console.log(`[server] listening on http://localhost:${PORT}`)
})
