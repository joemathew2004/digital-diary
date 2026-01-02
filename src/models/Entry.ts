import mongoose from 'mongoose'

const EntrySchema = new mongoose.Schema({
  userId: { type: String, required: true },
  date: { type: Date, required: true },
  content: { type: String, required: true },
})

EntrySchema.index({ userId: 1, date: 1 }, { unique: true })

export default mongoose.models.Entry || mongoose.model('Entry', EntrySchema)