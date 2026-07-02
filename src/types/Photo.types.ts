import { Photo } from "@prisma/client"; 

export type PhotoId = Pick<Photo, "id">;

export type CreatePhotoData = Omit<Photo, "id">;

export type UpdatePhotoData = Partial<CreatePhotoData>;
