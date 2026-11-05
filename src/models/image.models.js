const imageSchema = new mongoose.Schema({
    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    title: {
        type: String,
        required: true
    },
    imageUrl: {
        type: String,
        required: true,
    },
    description: {
        type: String,
        required: true
    },
    tags: [
        {
            type: String,
            required: true,
            trim: true
        }
    ],
    likeCount: {
        type: Number,
        default: 0
    },

}, { timestamps: true });

export const Image = mongoose.model("Image", imageSchema);