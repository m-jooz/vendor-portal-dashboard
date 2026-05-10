# This template using for dashboard and anything need ReactJS.

<div style="display: flex">
<img src="https://img.icons8.com/color/144/null/react-native.png"/>
<img src="https://img.icons8.com/color/144/null/redux.png"/>
</div>

## Features

- Have multi language if you need.
- Have custom hooks like remote select for searching in list, Image for uploading and filter.
- Using Axios custom hook for requesting.
- Initialized Redux.

## Prerequisites

**⚠️ Node.js Version Requirement: >= 24.0.0**

This project requires Node.js version 24.0.0 or higher. The project will automatically check your Node.js version before:

- Installing dependencies (`npm install`)
- Committing code (pre-commit hook)
- Pushing code (pre-push hook)

### Setting Up Node.js Version

If you're using **nvm** (Node Version Manager):

```bash
# Install Node.js 24
nvm install 24

# Use Node.js 24
nvm use 24

# Or set it as default
nvm alias default 24
```

The project includes `.nvmrc` and `.node-version` files for automatic version switching.

### Verify Your Node.js Version

```bash
node --version
# Should output: v23.x.x or higher
```

### Environment Setup

To configure the template for different environments, follow these steps:

1. Inside your project root, create the following files:

- `.env.development`
- `.env.staging`
- `.env.production`

Each of these files should contain environment-specific variables. Example:

```bash
# .env.*
# If your backend uses `/api` prefix, include it in the base URL.
# Local dev example (UI on :3001, API on :3000):
VITE_API_URL=http://localhost:3000/api
```

Tip: you can copy `.env.example` to the env file you need and adjust the URL.

### Running

- `npm run dev`
- `npm run stg`
- `npm run prod`

## Using local storage for saving token

```javascript
export const LOCAL_STORAGE_NAME = "name-website-auth";
```

## For Update package.json

```bash
    npx npm-check-updates -u
    npm install || npm install -f
```

# Login Page

Enable login functionality by updating the following files:

### 1. `App` File

Render the login page when the path is `/login`:

```ts
Uncomment thie line in the APP.tsx
if (pathname === 'login') return <Login />;
```

```ts
Also Uncomment this in the /config/axios.ts
if (!auth && window.location.pathname !== '/login') {
   window.location.href = '/login';
}
```

# Development Rules (Must Follow)

## Extensions

1- Spell Checker
2- Prettier

NOTE -> Auto format while saving must be enabled in VS Code Settings.

---

## Naming Convention

### 1) Folder Naming

- Pages / Subpages: use **PascalCase** <br>
  Example: `UserSettingsPanel`
- Normal folders: use **camelCase** <br>
  Example: `userSettingsPanel`

### 2) Variables Naming

- Must be **camelCase** <br>
  Example: `userCreation`

### 3) Hook file name

- Must be use-**name** <br>
  Example: `use-storage`

### 4) Components Structure

- If more than one component belongs to the same feature, create a folder for them.

✅ Example: <br>
userSettingsPanel/ <br>
UserSettingsPanel.tsx <br>
components/ <br>
hooks/ <br>
index.ts

---

## Styling

- ❌ **Do not create or use plain CSS files**
- ✅ **Use Sass (SCSS) only** for custom styling
- 🎨 Prefer **Ant Design (antd) components** for layout and UI
- 🧩 If customization is needed, override styles using **Sass**, not CSS files

---

## State Management

Avoid using many `useState`.

✅ If a feature has more than 2 components => use `useReducer`

Example:

```ts
interface StateType {
  openModalFilter: boolean;
  singleData: string;
  openBlockModal: boolean;
}

const initialState: StateType = {
  openModalFilter: false,
  singleData: "",
  openBlockModal: false,
};

const [states, changeStates] = useReducer(
  (currentVal: StateType, newVal: Partial<StateType>): StateType => ({
    ...currentVal,
    ...newVal,
  }),
  initialState
);

// Update states
changeStates({ openModalFilter: true });

// Using states
states.openModalFilter;
```

## TypeScript Typing Rules

### 1) Component Types

Every React component must have its props explicitly typed. We prioritize localizing these definitions to keep components self-contained and easy to refactor.

Location: Define props inline within the component file.

Definition: Use type or interface (preference: type).

Scope: Keep types small. If a type needs to be shared across more than two distinct components, consider moving it to a shared utility file.

Example

```ts
// Inline in component file: UserCard.tsx
type UserCardProps = {
  user_id: number;
  first_name: string;
  is_active: boolean;
  onClick?: () => void;
}


export function UserCard({ user_id, first_name, is_active, onClick }: UserCardProps) {
  return (
    <div onClick={onClick}>
      {first_name} {is_active ? '(Active)' : '(Inactive)'}
    </div>
  );
}
```

### 2) API & Backend Types

All types representing data structures from the backend or external APIs are centralized by feature or entity.

Location: Store in the src/types/api/ directory.

Organization: One file per feature/entity (e.g., user-type.ts, shipment-type.ts).

Naming: Use descriptive suffixes like API, Response, or Request to distinguish them from UI-only state.

Separation of Concerns: Type files should describe data shapes only. Do not include API endpoint URLs or logic in these files.

Folder Structure
Plaintext

```ts
src/
  types/
    api/
      user-type.ts       ← User-related API types
      shipment-type.ts   ← Shipment-related API types
      auth-type.ts       ← Auth-related API types
```

Example: types/api/user-type.ts

```ts
// Base shape of user data returned by API
export type UserTypeAPI = {
  user_id: number;
  first_name: string;
  last_name: string;
  is_active: boolean;
};

// Endpoint-specific definitions
export type GetUserResponse = UserTypeAPI;

export type CreateUserRequest = {
  first_name: string;
  last_name: string;
  email: string;
};
Usage in Hooks / Services;
TypeScript;
import { GetUserResponse } from "@/types/api/user-type";

// The 'data' variable becomes strongly typed automatically
const { data, error } = useGet<GetUserResponse>("/users/1");
```
