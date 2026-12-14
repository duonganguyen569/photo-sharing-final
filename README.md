# Photo Sharing App — Final Project

Full-stack photo sharing application built with React, Express, and MongoDB.

## Features

- User login / logout with session authentication
- New user registration with password confirmation
- View user list, user details, and user photos
- View comments on photos (with author links)
- Add comments to photos (logged-in users only)
- Upload new photos (stored via Multer)
- Delete own photos (owner check on server)

## Tech Stack

| Layer     | Technology                                    |
|-----------|-----------------------------------------------|
| Frontend  | React 18, Material-UI v5, React Router v6     |
| Backend   | Node.js, Express 5, express-session           |
| Database  | MongoDB Atlas, Mongoose                       |
| Uploads   | Multer (files stored in server `images/`)     |

## Project Structure

```
photo-sharing-final/
├── photo-sharing-v1/        # React frontend (port 3000)
│   └── src/
│       ├── components/      # TopBar, LoginRegister, UserList,
│       │                    # UserDetail, UserPhotos
│       └── lib/             # fetchModelData.js
└── photo-sharing-server/    # Express backend (port 8081)
    ├── db/                  # Mongoose schemas + dbLoad.js
    ├── routes/              # UserRouter, PhotoRouter, AdminRouter,
    │                        # CommentRouter, PhotoUploadRouter,
    │                        # DeletePhotoRouter
    ├── modelData/           # Sample data for dbLoad
    └── images/              # Uploaded photos
```

## API Overview

| Method | URL                        | Description                       | Auth     |
|--------|----------------------------|-----------------------------------|----------|
| POST   | /admin/login               | Login (login_name, password)      | Public   |
| POST   | /admin/logout              | Logout current session            | Logged in|
| POST   | /user                      | Register a new user               | Public   |
| GET    | /user/list                 | List users (id, names)            | Logged in|
| GET    | /user/:id                  | User details                      | Logged in|
| GET    | /photosOfUser/:id          | Photos + comments of a user       | Logged in|
| POST   | /commentsOfPhoto/:photo_id | Add comment to a photo            | Logged in|
| POST   | /photos/new                | Upload a photo (multipart)        | Logged in|
| DELETE | /photos/:photo_id          | Delete own photo                  | Logged in|

All non-public endpoints return `401 Unauthorized` when no session is active.

## Setup

### 1. Install dependencies

```bash
cd photo-sharing-server
npm install

cd ../photo-sharing-v1
npm install
```

### 2. Configure environment

Create `photo-sharing-server/.env` with your MongoDB Atlas connection string:

```env
DB_URL=mongodb+srv://USERNAME:PASSWORD@CLUSTER.mongodb.net/photo-sharing?retryWrites=true&w=majority
```

> Never commit the real `.env` file. It is excluded via `.gitignore`.

### 3. Load sample data (optional, erases existing data)

```bash
cd photo-sharing-server
node db/dbLoad.js
```

### 4. Run the backend

```bash
cd photo-sharing-server
npm start
# server listening on port 8081
```

### 5. Run the frontend (separate terminal)

```bash
cd photo-sharing-v1
npm start
# opens http://localhost:3000
```

The frontend uses `"proxy": "http://localhost:8081"` in its
`package.json` so all `/...` API requests are forwarded to the backend.

## Demo Accounts

After running `dbLoad.js`, you can log in with:

| Login name | Password |
|------------|----------|
| ian        | 123456   |
| ellen      | 123456   |
| peregrin   | 123456   |
| rey        | 123456   |
| april      | 123456   |
| john       | 123456   |

## Running on GitHub Codespaces

1. Create a codespace from this repository.
2. Create `photo-sharing-server/.env` and paste your Atlas connection string.
3. Run steps 3–5 from Setup above.
4. Set ports `8081` and `3000` to **Public** in the Ports panel.
5. Open the forwarded port-3000 URL to use the app.

## Security Notes

- `.env` is never committed; passwords stay out of the repository.
- Sessions expire after 1 hour.
- Users can only delete photos they uploaded (403 otherwise).
- Empty comments and invalid IDs are rejected with 400.
