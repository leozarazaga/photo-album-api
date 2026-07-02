## API Reference

All requests to **Profile**, **Album**, and **Photo** endpoints require a valid JWT Access Token passed inside the request header:
`Authorization: Bearer <YOUR_JWT_TOKEN>`

*(Note: The `/register`, `/login`, and `/refresh` endpoints are public and do not require this header).*

### Authentication

| Method | Endpoint    | Description                              |
| :----- | :---------- | :--------------------------------------- |
| `POST` | `/register` | Register a new user account              |
| `POST` | `/login`    | Log in and receive access/refresh tokens |
| `POST` | `/refresh`  | Refresh an expired access token          |

### Profile

| Method  | Endpoint   | Description                           |
| :------ | :--------- | :------------------------------------ |
| `GET`   | `/profile` | Get authenticated user's profile info |
| `PATCH` | `/profile` | Update user profile details           |

### Albums

| Method   | Endpoint                           | Description                            |
| :------- | :--------------------------------- | :------------------------------------- |
| `GET`    | `/albums`                          | Get all albums owned by the user       |
| `GET`    | `/albums/:albumId`                 | Get a specific album by ID             |
| `POST`   | `/albums`                          | Create a new album                     |
| `PATCH`  | `/albums/:albumId`                 | Update an existing album's details     |
| `DELETE` | `/albums/:albumId`                 | Delete an album                        |
| `POST`   | `/albums/:albumId/photos`          | Link a photo (or multiple) to an album |
| `DELETE` | `/albums/:albumId/photos/:photoId` | Unlink a photo from an album           |

### Photos

| Method   | Endpoint           | Description                            |
| :------- | :----------------- | :------------------------------------- |
| `GET`    | `/photos`          | Get all photos uploaded by the user    |
| `GET`    | `/photos/:photoId` | Get a specific photo by ID             |
| `POST`   | `/photos`          | Create and upload a new photo resource |
| `PATCH`  | `/photos/:photoId` | Update an existing photo's metadata    |
| `DELETE` | `/photos/:photoId` | Delete a photo                         |

---

## Postman Testing

You can instantly test all endpoints mapped out above using the provided Postman collection file in the root directory:

1. Open Postman.
2. In the top menu bar, go to **File** and click **Import**
3. Select the `photo-album-api.postman_collection.json` file from the `docs/` directory.
4. Set up your environment variables in Postman to handle the JWT access token automatically for protected routes.
