import mongoose from "mongoose";
import { ALLOWED_CATEGORIES, Category } from '../models/category.models.js'

const connectDb = async() => {
    try {
        const connectionInstance = await mongoose.connect(process.env.MONGODB_URI);
        console.log(`MONGODB CONNECTED! DB HOST: ${connectionInstance.connection.host}`);

    } catch(error) {

        console.log("ERROR: ", error);
        process.exit(1);
    }
}

const seedCategories = async() => {

    const categories = ALLOWED_CATEGORIES.map((category) => {
        return {
            name: category
        }
    });

    try {
        const result = await Category.bulkWrite(
            categories.map((category) => {
                return {
                    updateOne: {
                        filter: { name: category.name },
                        update: { $setOnInsert: category },
                        upsert: true
                    }
                }
            })
        );

        console.log("Categories seeded successfully!");
        console.log(`Inserted: ${result.upsertedCount}`);

    } catch (error) {
        console.log(`Error occured while seeding categories: ${error.message}`);
    }

}

export { connectDb, seedCategories };