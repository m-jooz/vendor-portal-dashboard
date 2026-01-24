import { lazy } from "react";
const Home = lazy(() => import("@/pages/Home"));
const UserList = lazy(() => import("@/pages/Users/UserList"));
const UserRoles = lazy(() => import("@/pages/Users/UserRoles"));
const HooksTest = lazy(() => import("@/pages/HookPlayground"));

import Icon, { MenuUnfoldOutlined, UserOutlined, ApiOutlined } from "@ant-design/icons";

const groupedRoutes = [
  {
    key: "dashboard",
    label: "dashboard",
    component: Home,
    icon: <MenuUnfoldOutlined />,
    permission: "dashboard",
    path: "/dashboard",
  },
  {
    key: "users",
    label: "users",
    component: Home,
    icon: <UserOutlined />,
    permission: "users",
    path: "/users",
    children: [
      {
        key: "user-list",
        label: "userList",
        component: UserList,
        permission: "users",
        path: "/users/list",
      },
      {
        key: "user-roles",
        label: "userRoles",
        component: UserRoles,
        permission: "users",
        path: "/users/roles",
      },
    ],
  },

  {
    key: "hook-test",
    label: "Hook Test",
    component: HooksTest,
    icon: <ApiOutlined />,
    permission: "hookTest",
    path: "/hook-test",
  },
];
export default groupedRoutes;
