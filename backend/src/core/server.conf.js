import express, { urlencoded } from "express";
import mainroute from "../routes/index.routes";

const app = express();

app.disable("x-powered-by");

app.use(express.json());
app.use(urlencoded());

app.use(helmet());
app.use(cors());

ap.use(mainroute);

export default app;
