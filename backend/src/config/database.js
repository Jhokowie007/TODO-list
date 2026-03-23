import { Pool } from "pg";
import "dotenv/config";

const mainDB = new Pool();

export default mainDB;
