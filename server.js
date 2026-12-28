import { app } from "./app.js";
const serverPort = Number(process.env.PORT || 3000);
app.listen(serverPort, "127.0.0.1", () =>
  console.log(`YAMS is running at http://localhost:${serverPort}`),
);
