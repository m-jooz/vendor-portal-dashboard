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

**⚠️ Node.js Version Requirement: >= 23.0.0**

This project requires Node.js version 23.0.0 or higher. The project will automatically check your Node.js version before:

- Installing dependencies (`npm install`)
- Committing code (pre-commit hook)
- Pushing code (pre-push hook)

### Setting Up Node.js Version

If you're using **nvm** (Node Version Manager):

```bash
# Install Node.js 23
nvm install 23

# Use Node.js 23
nvm use 23

# Or set it as default
nvm alias default 23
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
VITE_API_URL=https://api.example.com
```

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
