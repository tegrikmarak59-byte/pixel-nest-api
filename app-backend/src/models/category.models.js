import mongoose from 'mongoose'

const ALLOWED_CATEGORIES = [
    "Nature",
    "Anime",
    "Wallpaper",
    "Art",
    "Gaming",
    "Aesthetic",
    "Animals",
    "Fashion",
    "Food",
    "Travel",
    "Cars",
    "Interior Design",
    "Other"
];



const categorySchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true,
        enum: ALLOWED_CATEGORIES,
        unique: true
    }
}, { timestamps: true });

const Category = mongoose.model('Category', categorySchema);

export { ALLOWED_CATEGORIES, Category };

