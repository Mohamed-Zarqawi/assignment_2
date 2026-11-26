const http = require('node:http');
const fs = require('node:fs/promises');
const path = require('node:path');

const server = http.createServer(async (req, res) => {
  const { url, method } = req;
  const USERS_FILE = path.resolve('./users.json');

  res.on('error', (err) => {
    console.log('response error');
    console.log(err);
  });

  //------------- add user -------------
  if (url === '/user' && method === 'POST') {
    let body = '';

    req.on('data', (chunk) => {
      body += chunk;
    });

    req.on('end', async () => {
      try {
        const parsedBody = JSON.parse(body);

        if (!parsedBody.email?.trim() || !parsedBody.name?.trim() || parsedBody.age === undefined || parsedBody.age === null) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          return res.end(JSON.stringify({ message: 'you must fill all field.' }));
        }

        let users = await fs.readFile(USERS_FILE, { encoding: 'utf-8' });
        users = JSON.parse(users);

        const result = users.findIndex((user) => {
          return user.email === parsedBody.email;
        });

        if (result != -1) {
          res.writeHead(409, { 'content-type': 'application/json' });
          res.end('{"message":"Email already exist"}');
        } else {
          parsedBody.id = Date.now();
          users.push(parsedBody);

          await fs.writeFile(USERS_FILE, JSON.stringify(users));
          res.writeHead(201, { 'content-type': 'application/json' });
          res.end('{"message":"Done"}');
        }
      } catch (error) {
        res.writeHead(500, { 'content-type': 'text/plain' });
        res.end('Something went wrong');
        console.log(error);
      }
    });
  }

  //------------- get all users -------------
  else if (url === '/user' && method === 'GET') {
    try {
      let users = await fs.readFile(USERS_FILE, 'utf-8');
      let parsedUsers = JSON.parse(users) || [];

      res.writeHead(200, { 'Content-type': 'application/json' });
      res.end(JSON.stringify(parsedUsers));
    } catch (error) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ message: 'Failed to read users data.' }));
      console.log(error);
    }
  }

  //------------- get user by id -------------
  else if (url.includes('/user/') && method === 'GET') {
    const id = url.split('/user/')[1];

    try {
      let users = await fs.readFile(USERS_FILE, { encoding: 'utf-8' });
      parsedUsers = JSON.parse(users);

      const result = parsedUsers.find((user) => {
        return user.id === Number(id);
      });

      res.writeHead(200, { 'Content-type': 'application/json' });
      res.end(JSON.stringify(result));
    } catch (error) {
      res.writeHead(500, { 'content-type': 'text/plain' });
      res.end('Something went wrong');
      console.log(error);
    }
  }

  //------------- update user -------------
  else if (url.startsWith('/user/') && method === 'PATCH') {
    const userId = Number(url.split('/user/')[1]);
    let body = '';

    req.on('data', (chunk) => {
      body += chunk;
    });

    req.on('end', async () => {
      try {
        const parsedBody = JSON.parse(body);

        const raw = await fs.readFile(USERS_FILE, { encoding: 'utf-8' });
        const users = JSON.parse(raw) || [];

        const user = users.find((u) => Number(u.id) === userId);

        if (!user) {
          res.writeHead(404, { 'Content-Type': 'application/json' });
          return res.end(JSON.stringify({ message: 'User ID not found.' }));
        }
        if (parsedBody.name !== undefined) {
          user.name = parsedBody.name;
        }
        if (parsedBody.age !== undefined) {
          user.age = parsedBody.age;
        }
        if (parsedBody.email !== undefined) {
          user.email = parsedBody.email;
        }

        await fs.writeFile(USERS_FILE, JSON.stringify(users, null, 2), 'utf-8');

        const message = parsedBody.id !== undefined ? 'User updated successfully! , id was not updated' : 'User updated successfully';

        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ message }));
      } catch (err) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ message: 'Invalid JSON or request data.' }));
        console.log(err);
      }
    });
  }

  //------------- delete user -------------
  else if (url.startsWith('/user/') && method === 'DELETE') {
    try {
      const userId = Number(url.split('/user/')[1]);

      const raw = await fs.readFile(USERS_FILE, { encoding: 'utf-8' });
      const users = JSON.parse(raw) || [];

      const userIndex = users.findIndex((u) => Number(u.id) === userId);

      if (userIndex === -1) {
        res.writeHead(404, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ message: 'User ID not found.' }));
      }

      users.splice(userIndex, 1);

      await fs.writeFile(USERS_FILE, JSON.stringify(users, null, 2), 'utf-8');

      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ message: 'User deleted successfully.' }));
    } catch (error) {
      console.log(error);
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ message: 'Something went wrong' }));
    }
  }
});

const port = 3001;

server.listen(port, () => {
  console.log(`Server is running on port ${port} , open http://localhost:${port}`);
});

server.on('error', (err) => {
  if (err.code == 'EADDRINUSE') {
    server.listen(++port);
  }
});
