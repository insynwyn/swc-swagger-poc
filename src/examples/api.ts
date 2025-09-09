
const express = () => ({
  get: (path: string, handler: (req: any, res: any) => void) => {},
  post: (path: string, handler: (req: any, res: any) => void) => {},
  put: (path: string, handler: (req: any, res: any) => void) => {},
  delete: (path: string, handler: (req: any, res: any) => void) => {},
});

interface User {
  id: number;
  name: string;
  email: string;
  createdAt: Date;
}

interface CreateUserRequest {
  name: string;
  email: string;
}

interface UpdateUserRequest {
  name?: string;
  email?: string;
}

interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

const app = express();

app.get('/users', (req, res) => {
  res.json({ users: [] });
});

app.get('/users/:id', (req, res) => {
  const userId = req.params.id;
  res.json({ user: null });
});

app.post('/users', (req, res) => {
  const userData: CreateUserRequest = req.body;
  res.json({ user: null });
});

app.put('/users/:id', (req, res) => {
  const userId = req.params.id;
  const updateData: UpdateUserRequest = req.body;
  res.json({ user: null });
});

app.delete('/users/:id', (req, res) => {
  const userId = req.params.id;
  res.json({ success: true });
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date() });
});

export { User, CreateUserRequest, UpdateUserRequest, ApiResponse };
