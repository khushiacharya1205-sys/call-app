const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const path = require("path");

const app = express();
const server = http.createServer(app);

const io = new Server(server);

const PORT = process.env.PORT || 3000;

app.use(express.static(path.join(__dirname, "public")));

io.on("connection", (socket) => {

  console.log("User connected:", socket.id);

  socket.on("join-room", (roomId) => {

    const room = io.sockets.adapter.rooms.get(roomId);
    const users = room ? room.size : 0;

    if (users >= 2) {
      socket.emit("room-full");
      return;
    }

    socket.join(roomId);
    socket.roomId = roomId;

    if (users === 0) {

      socket.emit("room-created");

    } else {

      socket.emit("room-joined");

      socket.to(roomId).emit("user-joined");

    }
  });


  socket.on("offer", (data) => {

    socket.to(data.roomId).emit(
      "offer",
      data.offer
    );

  });


  socket.on("answer", (data) => {

    socket.to(data.roomId).emit(
      "answer",
      data.answer
    );

  });


  socket.on("ice-candidate", (data) => {

    socket.to(data.roomId).emit(
      "ice-candidate",
      data.candidate
    );

  });


  socket.on("leave-room", () => {

    if (socket.roomId) {

      socket
        .to(socket.roomId)
        .emit("user-left");

      socket.leave(socket.roomId);

    }

  });


  socket.on("disconnect", () => {

    if (socket.roomId) {

      socket
        .to(socket.roomId)
        .emit("user-left");

    }

    console.log(
      "User disconnected:",
      socket.id
    );

  });

});


server.listen(PORT, () => {

  console.log(
    `Server running on port ${PORT}`
  );

});
