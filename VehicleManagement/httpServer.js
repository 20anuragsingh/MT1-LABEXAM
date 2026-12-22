import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const PORT = 3000;
const currentDirectory = path.dirname(fileURLToPath(import.meta.url));
const infoFilePath = path.join(currentDirectory, "public", "info.html");

const vehicles = [
  {
    id: 1,
    vehicleName: "Hyundai Creta",
    vehicleNumber: "HR26AB1234",
    type: "SUV",
    price: 1500000,
  },
  {
    id: 2,
    vehicleName: "Honda City",
    vehicleNumber: "DL8CAB5678",
    type: "Sedan",
    price: 1200000,
  },
  {
    id: 3,
    vehicleName: "Tata Nexon",
    vehicleNumber: "MH12CD9012",
    type: "SUV",
    price: 1100000,
  },
];

function sendJson(response, statusCode, data) {
  response.writeHead(statusCode, { "Content-Type": "application/json; charset=utf-8" });
  response.end(JSON.stringify(data));
}

function readJsonBody(request) {
  return new Promise((resolve, reject) => {
    let body = "";
    let bodyTooLarge = false;

    request.on("data", (chunk) => {
      if (bodyTooLarge) {
        return;
      }
      body += chunk;
      if (body.length > 1024 * 1024) {
        bodyTooLarge = true;
        reject(new Error("Request body is too large"));
      }
    });
    request.on("end", () => {
      if (bodyTooLarge) {
        return;
      }
      try {
        resolve(JSON.parse(body));
      } catch {
        reject(new SyntaxError("Request body must contain valid JSON"));
      }
    });
    request.on("error", reject);
  });
}

function validateNewVehicle(vehicle) {
  const requiredFields = ["id", "vehicleName", "vehicleNumber", "type", "price"];
  if (
    vehicle === null ||
    typeof vehicle !== "object" ||
    Array.isArray(vehicle) ||
    requiredFields.some((field) => !(field in vehicle))
  ) {
    return "Vehicle must include id, vehicleName, vehicleNumber, type, and price";
  }
  if (!Number.isInteger(vehicle.id) || vehicle.id < 1) {
    return "id must be a positive integer";
  }
  if (
    ["vehicleName", "vehicleNumber", "type"].some(
      (field) => typeof vehicle[field] !== "string" || vehicle[field].trim() === "",
    )
  ) {
    return "vehicleName, vehicleNumber, and type must be non-empty strings";
  }
  if (typeof vehicle.price !== "number" || !Number.isFinite(vehicle.price) || vehicle.price <= 0) {
    return "price must be a positive number";
  }
  return null;
}

const server = http.createServer(async (request, response) => {
  const requestUrl = new URL(request.url, "http://localhost");
  const pathname = requestUrl.pathname;

  if (request.method === "GET" && (pathname === "/" || pathname === "/Welcome")) {
    response.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    response.end(
      "<!doctype html><html lang=\"en\"><head><meta charset=\"utf-8\"><title>Vehicle Management</title></head><body><h1>Welcome to Vehicle Management</h1><p>Manage vehicle records with the Node.js HTTP server.</p></body></html>",
    );
    return;
  }

  if (request.method === "GET" && (pathname === "/vehicles" || pathname === "/vehiclesList")) {
    sendJson(response, 200, vehicles);
    return;
  }

  if (request.method === "POST" && pathname === "/add-vehicle") {
    if (!/^application\/json(?:\s*;|$)/i.test(request.headers["content-type"] ?? "")) {
      sendJson(response, 400, { error: "Content-Type must be application/json" });
      return;
    }

    let vehicle;
    try {
      vehicle = await readJsonBody(request);
    } catch (error) {
      if (!response.destroyed) {
        sendJson(response, 400, { error: error.message });
      }
      return;
    }

    const validationError = validateNewVehicle(vehicle);
    if (validationError) {
      sendJson(response, 400, { error: validationError });
      return;
    }
    if (vehicles.some((existingVehicle) => existingVehicle.id === vehicle.id)) {
      sendJson(response, 400, { error: "A vehicle with this id already exists" });
      return;
    }

    vehicles.push(vehicle);
    sendJson(response, 201, { message: "Vehicle added successfully", vehicle });
    return;
  }

  if (request.method === "GET" && (pathname === "/about" || pathname === "/aboutApplication")) {
    response.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    response.end(
      "<!doctype html><html lang=\"en\"><head><meta charset=\"utf-8\"><title>About</title></head><body><h1>About this application</h1><p>A vehicle management example built with the Node.js HTTP and filesystem modules.</p></body></html>",
    );
    return;
  }

  if (request.method === "GET" && (pathname === "/info" || pathname === "/infoStatic")) {
    fs.readFile(infoFilePath, "utf8", (error, contents) => {
      if (error) {
        sendJson(response, 500, { error: "Unable to read the application information file" });
        return;
      }
      response.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      response.end(contents);
    });
    return;
  }

  sendJson(response, 404, { error: "Route not found" });
});

server.listen(PORT, () => {
  console.log(`HTTP Server running at http://localhost:${PORT}`);
});
