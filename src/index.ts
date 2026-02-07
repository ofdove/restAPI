import express, { Request, Response, NextFunction } from "express";

const app = express();
app.use(express.json());

// In-memory user store
interface User {
  user_id: string;
  password: string;
  nickname: string;
  comment: string;
}

const users = new Map<string, User>();

// Pre-seed test user
users.set("TaroYamada", {
  user_id: "TaroYamada",
  password: "PaSSwd4TY",
  nickname: "TaroYamada",
  comment: "",
});

// Basic Auth helper — returns user_id if valid, null otherwise
function authenticate(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Basic ")) return null;

  const decoded = Buffer.from(header.slice(6), "base64").toString();
  const [user_id, password] = decoded.split(":");
  const user = users.get(user_id);
  if (!user || user.password !== password) return null;
  return user_id;
}

// POST /signup
app.post("/signup", (req: Request, res: Response) => {
  const { user_id, password } = req.body;

  if (!user_id || !password) {
    return res.status(400).json({
      message: "Account creation failed",
      cause: "Required user_id and password",
    });
  }

  if (users.has(user_id)) {
    return res.status(400).json({
      message: "Account creation failed",
      cause: "Already same user_id is used",
    });
  }

  users.set(user_id, {
    user_id,
    password,
    nickname: user_id,
    comment: "",
  });

  return res.status(200).json({
    message: "Account successfully created",
    user: { user_id, nickname: user_id },
  });
});

// GET /users/:user_id
app.get("/users/:user_id", (req: Request, res: Response) => {
  const authUser = authenticate(req);
  if (!authUser) {
    return res.status(401).json({ message: "Authentication failed" });
  }

  const user = users.get(req.params.user_id);
  if (!user) {
    return res.status(404).json({ message: "No user found" });
  }

  return res.status(200).json({
    message: "User details by user_id",
    user: {
      user_id: user.user_id,
      nickname: user.nickname,
      comment: user.comment,
    },
  });
});

// PATCH /users/:user_id
app.patch("/users/:user_id", (req: Request, res: Response) => {
  const authUser = authenticate(req);
  if (!authUser) {
    return res.status(401).json({ message: "Authentication failed" });
  }

  if (authUser !== req.params.user_id) {
    return res.status(403).json({ message: "No permission for update" });
  }

  const user = users.get(req.params.user_id);
  if (!user) {
    return res.status(404).json({ message: "No user found" });
  }

  if (req.body.nickname !== undefined) user.nickname = req.body.nickname;
  if (req.body.comment !== undefined) user.comment = req.body.comment;

  return res.status(200).json({
    message: "User successfully updated",
    recipe: [
      {
        nickname: user.nickname,
        comment: user.comment,
      },
    ],
  });
});

// POST /close
app.post("/close", (req: Request, res: Response) => {
  const authUser = authenticate(req);
  if (!authUser) {
    return res.status(401).json({ message: "Authentication failed" });
  }

  users.delete(authUser);
  return res.status(200).json({
    message: "Account and user successfully removed",
  });
});

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
