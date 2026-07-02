import { Album } from "@prisma/client"; 

export type AlbumId = Pick<Album, "id">;

export type CreateAlbumData = Omit<Album, "id">;

export type UpdateAlbumData = Partial<CreateAlbumData>;
