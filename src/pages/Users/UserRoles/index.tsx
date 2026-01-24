import { useState } from "react";
import { useTranslation } from "react-i18next";

function UserRoles() {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  return (
    <>
      <button onClick={() => setOpen(!open)}>{t("open")}</button>
    </>
  );
}

export default UserRoles;
