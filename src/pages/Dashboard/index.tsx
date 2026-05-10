import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "antd";
import DrawerDirection from "@/components/drawer/DrawerDirection";

function Home() {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  return (
    <>
      <button onClick={() => setOpen(!open)}>{t("open")}</button>
      <DrawerDirection title={t("hello")} onClose={() => setOpen(false)} open={open}>
        <Button>{t("hello")}</Button>
      </DrawerDirection>
    </>
  );
}

export default Home;
