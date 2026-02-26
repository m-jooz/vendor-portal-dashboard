import React, { Suspense, useEffect, useState } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import { ConfigProvider, theme } from "antd";
import { useTranslation } from "react-i18next";

import "@/assets/styles/global.scss";
import groupedRoutes from "@/routes";
import Login from "@/pages/Login";

import { useLocalStorage } from "@/hooks/use-storage";
import { COLORS, LOCAL_STORAGE_COLOR, LOCAL_STORAGE_NAME } from "@/configs/constants";
import setStyle from "@/function/setStyle";

import AppShell from "@/components/layout/AppShell";
import SettingsDrawer from "@/components/setting/SettingsDrawer";

type ThemeStorage = {
  color?: string;
  darkMode?: boolean;
};

type Permission = Record<string, boolean>;

type MenuRoute = {
  key: string;
  label: string;
  path: string;
  icon?: React.ReactNode;
  permission?: string;
  children?: MenuRoute[];
  component?: React.ComponentType<any>;
};

const App: React.FC = () => {
  const { i18n, t } = useTranslation();
  let { pathname } = useLocation();
  pathname = pathname.replace("/", "");

  const { defaultAlgorithm, darkAlgorithm } = theme;

  const [colorLocalStorage, setColorLocalStorage] =
    useLocalStorage<ThemeStorage>(LOCAL_STORAGE_COLOR);

  const [permissionLocalStorage] = useLocalStorage<{
    permissions: Permission | null;
  }>(LOCAL_STORAGE_NAME);

  const [menuRoutes, setMenuRoutes] = useState<MenuRoute[]>([]);

  const [collapsed, setCollapsed] = useState(false);
  const [showSettingDrawer, setShowSettingDrawer] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(colorLocalStorage?.darkMode ? true : false);

  const [color, setColor] = useState(
    colorLocalStorage?.color ? colorLocalStorage?.color : COLORS[0]
  );

  const {
    token: { colorBgContainer },
  } = theme.useToken();

  function handleChangeLang(lang: string) {
    i18n.changeLanguage(lang);
    document.documentElement.lang = lang;
  }

  useEffect(() => {
    setStyle("--system-color", colorLocalStorage?.color ? colorLocalStorage?.color : COLORS[0]);

    /**
     * while cloning remove
     * 1- if (true || permissionLocalStorage?.permissions) -> the true
     * 2- "dashboard" || -> remove
     */
    if (true || permissionLocalStorage?.permissions) {
      const filtered = groupedRoutes
        .filter(
          (item) =>
            !item.permission ||
            "dashboard" ||
            permissionLocalStorage?.permissions?.[item.permission]
        )
        .map((item) => {
          if (item.children) {
            const filteredChildren = item.children.filter(
              (child) =>
                !child.permission || permissionLocalStorage?.permissions?.[child.permission]
            );
            return { ...item, children: filteredChildren };
          }
          return item;
        })
        .filter((item) => !item.children || item.children.length > 0);

      setMenuRoutes(filtered);
    }
  }, []);

  // if (pathname == "login") return <Login />;

  return (
    <ConfigProvider
      theme={{
        algorithm: isDarkMode ? darkAlgorithm : defaultAlgorithm,
        token: isDarkMode
          ? { colorPrimary: color, colorBgBase: "#0e0e0e" }
          : { colorPrimary: color },
      }}
      direction={i18n.language == "en" ? "ltr" : "rtl"}
    >
      <AppShell
        i18nLang={i18n.language}
        collapsed={collapsed}
        setCollapsed={setCollapsed}
        color={color}
        isDarkMode={isDarkMode}
        colorBgContainer={colorBgContainer}
        menuRoutes={menuRoutes}
        onOpenSettings={() => setShowSettingDrawer(true)}
      >
        <Routes>
          {groupedRoutes?.map((route) =>
            route.children && route.children.length > 0 ? (
              <React.Fragment key={route.key}>
                <Route
                  path={route.path}
                  element={
                    <Suspense fallback={<>...</>}>
                      <route.component />
                    </Suspense>
                  }
                />
                {route.children.map((child) => (
                  <Route
                    key={child.key}
                    path={child.path}
                    element={
                      <Suspense fallback={<>...</>}>
                        <child.component />
                      </Suspense>
                    }
                  />
                ))}
              </React.Fragment>
            ) : (
              <Route
                key={route.key}
                path={route.path}
                element={
                  <Suspense fallback={<>...</>}>
                    <route.component />
                  </Suspense>
                }
              />
            )
          )}
        </Routes>
      </AppShell>

      {showSettingDrawer ? (
        <SettingsDrawer
          open={showSettingDrawer}
          onClose={() => setShowSettingDrawer(false)}
          i18nLang={i18n.language}
          t={t}
          isDarkMode={isDarkMode}
          setIsDarkMode={setIsDarkMode}
          color={color}
          setColor={setColor}
          COLORS={COLORS}
          colorLocalStorage={colorLocalStorage}
          setColorLocalStorage={setColorLocalStorage}
          handleChangeLang={handleChangeLang}
        />
      ) : null}
    </ConfigProvider>
  );
};

export default App;
