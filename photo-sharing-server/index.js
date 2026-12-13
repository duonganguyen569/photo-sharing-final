const express = require("express");
const cors = require("cors");
const session = require("express-session");
const path = require("path");

const dbConnect = require("./db/dbConnect");
const UserRouter = require("./routes/UserRouter");
const PhotoRouter = require("./routes/PhotoRouter");
const AdminRouter = require("./routes/AdminRouter");
const CommentRouter = require("./routes/CommentRouter");
const PhotoUploadRouter = require("./routes/PhotoUploadRouter");
const DeletePhotoRouter = require("./routes/DeletePhotoRouter");
const app = express();
const PORT = 8081;


dbConnect();


app.use(
  cors({
    origin: "http://localhost:3000",
    credentials: true,
  })
);


app.use(express.json());


app.use(
  "/images",
  express.static(path.join(__dirname, "images"))
);


app.use(
  session({
    secret: "photo-sharing-final-secret",
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: false,
      httpOnly: true,
      maxAge: 1000 * 60 * 60,
    },
  })
);


app.use((request, response, next) => {
  const isPublicRequest =
    request.path === "/" ||
    request.path.startsWith("/images/") ||
    (request.method === "POST" &&
      (
        request.path === "/admin/login" ||
        request.path === "/admin/logout" ||
        request.path === "/user"
      ));

  if (isPublicRequest) {
    next();
    return;
  }

  if (!request.session.user_id) {
    response.status(401).send("User is not logged in");
    return;
  }

  next();
});


app.use("/admin", AdminRouter);
app.use("/user", UserRouter);
app.use("/photosOfUser", PhotoRouter);
app.use("/commentsOfPhoto", CommentRouter);
app.use("/photos/new", PhotoUploadRouter);
app.use("/photos", DeletePhotoRouter);

app.get("/", (request, response) => {
  response.json({
    message: "Hello from photo-sharing app API!",
  });
});


app.listen(PORT, () => {
  console.log(`server listening on port ${PORT}`);
});