import express from 'express';

const app = express();

app.use(express.json());

const PORT = 4040;

app.get("/" , (req , res)=>{
    res.send("Hello ")
})

app.listen(PORT , ()=>{
    console.log(`App is live at http://localhost:${PORT}`)
})