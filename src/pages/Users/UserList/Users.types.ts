export type UserRoles = {
  id: number;
  name: string;
};

export type UserStatus = {
  key: string;
  name: string;
};

export type UserRow = {
  id: string;
  name: string;
  role: UserRoles;
  status: UserStatus;
  email: string;
  branch: string;
};
