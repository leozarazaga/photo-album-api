import { User } from "@prisma/client" 

export type CreateUserdata = Omit<User, "id">

export type UpdateUserData = Partial<CreateUserdata>
