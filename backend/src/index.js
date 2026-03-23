import "dotenv/config";
import cluster from "cluster";
import { createServer } from "node:http";

import app from "./core/server.conf";

const server = createServer(app);

server.listen(3000, () => {});
