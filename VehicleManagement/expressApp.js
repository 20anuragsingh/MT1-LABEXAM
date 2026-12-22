import express from "express";

const PORT = 4000;
const app = express();

app.use(express.json());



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

function validateVehicle(vehicle, requireId) {
  if (vehicle === null || typeof vehicle !== "object" || Array.isArray(vehicle)) {
    return "Request body must be a JSON object";
  }

  const requiredFields = requireId
    ? ["id", "vehicleName", "vehicleNumber", "type", "price"]
    : ["vehicleName", "vehicleNumber", "type", "price"];
  if (requiredFields.some((field) => !(field in vehicle))) {
    return `Required fields: ${requiredFields.join(", ")}`;
  }
  if (requireId && (!Number.isInteger(vehicle.id) || vehicle.id < 1)) {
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

function parseVehicleId(value) {
  if (!/^[1-9]\d*$/.test(value)) {
    return null;
  }
  const id = Number(value);
  return Number.isSafeInteger(id) ? id : null;
}

app.get("/vehicles", (request, response) => {
  response.json(vehicles);
});

app.get("/vehicles/:id", (request, response) => {
  const id = parseVehicleId(request.params.id);
  if (id === null) {
    response.status(400).json({ error: "Vehicle id must be a positive integer" });
    return;
  }

  const vehicle = vehicles.find((entry) => entry.id === id);
  if (!vehicle) {
    response.status(404).json({ error: "Vehicle not found" });
    return;
  }
  response.json(vehicle);
});

app.post("/vehicles", (request, response) => {
  const validationError = validateVehicle(request.body, true);
  if (validationError) {
    response.status(400).json({ error: validationError });
    return;
  }
  if (vehicles.some((vehicle) => vehicle.id === request.body.id)) {
    response.status(400).json({ error: "A vehicle with this id already exists" });
    return;
  }

  const vehicle = {
    id: request.body.id,
    vehicleName: request.body.vehicleName.trim(),
    vehicleNumber: request.body.vehicleNumber.trim(),
    type: request.body.type.trim(),
    price: request.body.price,
  };
  vehicles.push(vehicle);
  response.status(201).json({ message: "Vehicle added successfully", vehicle });
});

app.put("/vehicles/:id", (request, response) => {
  const id = parseVehicleId(request.params.id);
  if (id === null) {
    response.status(400).json({ error: "Vehicle id must be a positive integer" });
    return;
  }

  const index = vehicles.findIndex((vehicle) => vehicle.id === id);
  if (index === -1) {
    response.status(404).json({ error: "Vehicle not found" });
    return;
  }

  const validationError = validateVehicle(request.body, false);
  if (validationError) {
    response.status(400).json({ error: validationError });
    return;
  }
  if (request.body.id !== undefined && request.body.id !== id) {
    response.status(400).json({ error: "Vehicle id in the body must match the URL id" });
    return;
  }

  const vehicle = {
    id,
    vehicleName: request.body.vehicleName.trim(),
    vehicleNumber: request.body.vehicleNumber.trim(),
    type: request.body.type.trim(),
    price: request.body.price,
  };
  vehicles[index] = vehicle;
  response.json({ message: "Vehicle updated successfully", vehicle });
});

app.delete("/vehicles/:id", (request, response) => {
  const id = parseVehicleId(request.params.id);
  if (id === null) {
    response.status(400).json({ error: "Vehicle id must be a positive integer" });
    return;
  }

  const index = vehicles.findIndex((vehicle) => vehicle.id === id);
  if (index === -1) {
    response.status(404).json({ error: "Vehicle not found" });
    return;
  }

  const [vehicle] = vehicles.splice(index, 1);
  response.json({ message: "Vehicle deleted successfully", vehicle });
});

app.use((request, response) => {
  response.status(404).json({ error: "Route not found" });
});

app.use((error, request, response, next) => {
  if (error instanceof SyntaxError && error.status === 400 && "body" in error) {
    response.status(400).json({ error: "Request body must contain valid JSON" });
    return;
  }
  next(error);
});

app.listen(PORT, () => {
  console.log(`Express Server running at http://localhost:${PORT}`);
});
