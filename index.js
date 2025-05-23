require('dotenv').config()
const express = require('express')
const cors = require('cors');
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');

const app = express();
const port = process.env.PORT || 3000;

// Middleware 
app.use(cors());
app.use(express.json());

const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.ict2m8x.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
    serverApi: {
        version: ServerApiVersion.v1,
        strict: true,
        deprecationErrors: true,
    }
});

async function run() {
    try {
        // Connect the client to the server	(optional starting in v4.7)
        // await client.connect();

        const groupsCollection = client.db('groupDB').collection('groups');

        // get all groups
        app.get('/groups', async (req, res) => {
            const result = await groupsCollection.find().toArray();
            res.send(result);
        });

        // get groups by id
        app.get('/groups/:id', async (req, res) => {
            const id = req.params.id;
            const query = { _id: new ObjectId(id) }
            const result = await groupsCollection.findOne(query);
            res.send(result);
        })


        // create groups
        app.post('/groups', async (req, res) => {
            const newGroup = req.body;
            const result = await groupsCollection.insertOne(newGroup);
            res.send(result);
        })

        // update groups
        app.put('/groups/:id', async (req, res) => {
            const id = req.params.id;
            const filter = { _id: new ObjectId(id) }
            const options = { upsert: true };
            const updatedGroup = req.body;
            const updatedDoc = {
                $set: updatedGroup
            }
            const result = await groupsCollection.updateOne(filter, updatedDoc, options);

            res.send(result);
        })

        // delete groups
        app.delete('/groups/:id', async (req, res) => {
            const id = req.params.id;
            const query = { _id: new ObjectId(id) }
            const result = await groupsCollection.deleteOne(query);
            res.send(result);

        })

        // Send a ping to confirm a successful connection
        // await client.db("admin").command({ ping: 1 });
        console.log("Pinged your deployment. You successfully connected to MongoDB!");
    } finally {
        // Ensures that the client will close when you finish/error
        // await client.close();
    }
}
run().catch(console.dir);

// api method 
app.get('/', (req, res) => {
    res.send('Hello World!')
})

app.listen(port, () => {
    console.log(`Example app listening on port http://localhost:${port}/`)
})
