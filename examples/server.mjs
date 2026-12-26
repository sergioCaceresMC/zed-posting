// API local de demostración para examples/api. Solo escucha en este equipo.
import { createServer } from "node:http";

const port = Number(process.env.PORT ?? 3999);
const tasks = ["Instalar Zed", "Abrir un agente", "Probar la API"].map((title, i) => ({ id: i + 1, title }));

createServer(async (request, response) => {
  const reply = (status, data) => {
    response.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
    response.end(JSON.stringify(data));
  };
  const url = new URL(request.url, `http://127.0.0.1:${port}`);
  const route = `${request.method} ${url.pathname}`;
  let body = "";
  for await (const chunk of request) body += chunk;
  let data = {};
  try {
    if (body) data = JSON.parse(body);
  } catch {
    return reply(400, { error: "JSON no válido" });
  }

  if (route === "GET /tasks") return reply(200, tasks.slice(0, Number(url.searchParams.get("limit") ?? tasks.length)));
  if (route === "POST /tasks") {
    const task = { id: tasks.length + 1, title: data.title };
    tasks.push(task);
    return reply(201, task);
  }
  if (route === "POST /login") {
    return data.user === "demo" && data.password === "demo"
      ? reply(200, { token: "demo-token" })
      : reply(401, { error: "Credenciales incorrectas" });
  }
  if (route === "GET /me") {
    return request.headers.authorization === "Bearer demo-token"
      ? reply(200, { user: "demo" })
      : reply(401, { error: "Falta el token" });
  }
  return reply(404, { error: "No existe" });
}).listen(port, "127.0.0.1", () => console.log(`API de demostración en http://127.0.0.1:${port}`));
