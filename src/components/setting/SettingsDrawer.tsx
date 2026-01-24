import React from "react";
import { Drawer, Space, Typography, Radio, Divider } from "antd";
import setStyle from "@/function/setStyle";

type ThemeStorage = {
  color?: string;
  darkMode?: boolean;
};

type Props = {
  open: boolean;
  onClose: () => void;
  i18nLang: string;
  t: any;

  isDarkMode: boolean;
  setIsDarkMode: (v: boolean) => void;

  color: string;
  setColor: (v: string) => void;

  COLORS: readonly string[];

  colorLocalStorage: ThemeStorage | undefined;
  setColorLocalStorage: (v: ThemeStorage) => void;

  handleChangeLang: (lang: string) => void;
};

const SettingsDrawer: React.FC<Props> = ({
  open,
  onClose,
  i18nLang,
  t,
  isDarkMode,
  setIsDarkMode,
  color,
  setColor,
  COLORS,
  colorLocalStorage,
  setColorLocalStorage,
  handleChangeLang,
}) => {
  return (
    <Drawer
      open={open}
      onClose={onClose}
      placement={["en", "fr"].includes(i18nLang) ? "right" : "left"}
    >
      <Space direction="vertical" style={{ width: "100%" }}>
        <Typography.Title level={4}>{t("language")}</Typography.Title>

        <Radio.Group
          options={[
            {
              value: "en",
              label: <span style={{ fontFamily: "regular-en" }}>English</span>,
            },
            {
              value: "ar",
              label: <span style={{ fontFamily: "regular-ar-kr" }}>عربی</span>,
            },
            {
              value: "ku",
              label: <span style={{ fontFamily: "regular-ar-kr" }}>کوردی</span>,
            },
            {
              value: "fr",
              label: <span style={{ fontFamily: "regular-ar-kr" }}>France</span>,
            },
          ]}
          onChange={(e) => {
            handleChangeLang(e.target.value);
          }}
          value={i18nLang}
          optionType="button"
          buttonStyle="solid"
        />

        <Divider />

        <Typography.Title level={4}>{t("mode")}</Typography.Title>
        <Radio.Group
          options={[
            { value: "dark", label: "Dark" },
            { value: "light", label: "Light" },
          ]}
          onChange={(e) => {
            if (e.target.value == "dark") {
              setIsDarkMode(true);
              setColorLocalStorage({
                ...colorLocalStorage,
                darkMode: true,
              });
            } else {
              setIsDarkMode(false);
              setColorLocalStorage({
                ...colorLocalStorage,
                darkMode: false,
              });
            }
          }}
          value={isDarkMode ? "dark" : "light"}
          optionType="button"
          buttonStyle="solid"
        />

        <Divider />

        <Typography.Title level={4}>{t("color")}</Typography.Title>

        <Radio.Group
          onChange={(e) => {
            setIsDarkMode(e.target.value == "dark" ? true : false);
          }}
          value={isDarkMode ? "dark" : "light"}
          optionType="button"
          buttonStyle="solid"
        >
          <Space className="container-circle-color">
            {COLORS.map((col, i) => (
              <button
                key={i}
                className={color == col ? "active-circle" : ""}
                style={{
                  background: col,
                  borderColor: isDarkMode ? "white" : "black",
                }}
                onClick={() => {
                  setStyle("--system-color", col);
                  setColor(col);
                  setColorLocalStorage({
                    color: col,
                    darkMode: isDarkMode,
                  });
                }}
              />
            ))}
          </Space>
        </Radio.Group>
      </Space>
    </Drawer>
  );
};

export default SettingsDrawer;
