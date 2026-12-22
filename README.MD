# MT1-LABEXAM — Vehicle Management

A database-free vehicle management application demonstrating Node.js's built-in
HTTP and filesystem modules alongside an Express.js REST API. The two servers
run independently and keep their records in in-memory JavaScript arrays.

## Project structure

```text
MT1-LABEXAM/
├── VehicleManagement/
│   ├── package.json
│   ├── httpServer.js
│   ├── expressApp.js
│   ├── screenshots/
│   └── public/
│       └── info.html
└── README.MD
```

## Setup

```sh
cd VehicleManagement
npm install
```

Requires Node.js 18 or newer.

## Run the servers

Start each server in a separate terminal from `VehicleManagement/`:

```sh
node httpServer.js
```

The HTTP-module server listens at `http://localhost:3000`.

```sh
node expressApp.js
```

The Express REST API listens at `http://localhost:4000`.

## HTTP-module server (port 3000)

| Method | Path | Result |
| --- | --- | --- |
| GET | `/` or `/Welcome` | Welcome page |
| GET | `/vehicles` or `/vehiclesList` | Vehicle records as JSON |
| POST | `/add-vehicle` | Add a vehicle from a JSON body |
| GET | `/about` or `/aboutApplication` | Application information |
| GET | `/info` or `/infoStatic` | `public/info.html`, read with `fs.readFile()` |

`POST /add-vehicle` requires `id`, `vehicleName`, `vehicleNumber`, `type`, and
a positive numeric `price`. Invalid JSON or missing/invalid fields return
`400`; unknown routes return `404`.

## Express REST API (port 4000)

| Method | Path | Result |
| --- | --- | --- |
| GET | `/vehicles` | List all vehicles |
| GET | `/vehicles/:id` | Retrieve one vehicle |
| POST | `/vehicles` | Create a vehicle (`201 Created`) |
| PUT | `/vehicles/:id` | Replace a vehicle's details |
| DELETE | `/vehicles/:id` | Delete a vehicle |

Vehicle JSON fields are `id` (positive integer), `vehicleName`,
`vehicleNumber`, `type` (non-empty strings), and `price` (positive number).
Creation requires all fields; updates require the three text fields and price,
and keep the ID from the URL. Invalid input returns `400`, and unknown vehicle
IDs return `404`. The Express server starts with three sample vehicles.

Example create request:

```sh
curl -X POST http://localhost:4000/vehicles \
  -H 'Content-Type: application/json' \
  -d '{"id":4,"vehicleName":"Maruti Swift","vehicleNumber":"DL8CAF5030","type":"Hatchback","price":750000}'
```

Records are held in memory and reset to their initial sample values whenever
the corresponding server restarts.

## Screenshots

Save the requested server, static-file, and Postman screenshots in
`VehicleManagement/screenshots/` before submission. Screenshots are not included
because they must show a real run of the application.
