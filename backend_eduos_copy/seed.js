const { MongoClient } = require("mongodb");
const fs = require("fs");

require('dotenv').config();
const uri = process.env.MONGODB_URI;
if (!uri) throw new Error('Set MONGODB_URI before seeding');

async function seedDatabase() {

    const client = new MongoClient(uri);

    try {

        await client.connect();

        console.log("Connected to MongoDB");

        const db = client.db("eduos");

        const roles = JSON.parse(fs.readFileSync("./eduOS-dataset/roles.json"));
        const roleSkills = JSON.parse(fs.readFileSync("./eduOS-dataset/role_skills.json"));
        const questions = JSON.parse(fs.readFileSync("./eduOS-dataset/questions.json"));

        await db.collection("roles").insertMany(roles);
        console.log("Roles inserted");

        await db.collection("role_skills").insertMany(roleSkills);
        console.log("Role skills inserted");

        await db.collection("questions").insertMany(questions);
        console.log("Questions inserted");

        console.log("Database seeding completed");

    } catch (error) {

        console.error(error);

    } finally {

        await client.close();

    }
}

seedDatabase();