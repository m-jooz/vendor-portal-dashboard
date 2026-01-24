import { Drawer } from "antd";
import React from "react";
import { useTranslation } from "react-i18next";

/**
 * DrawerDirection is a reusable React component that displays a side drawer with customizable content.
 *
 * @component
 *
 * @param {Object} props - Component props.
 * @param {string} props.title - The title displayed at the top of the drawer.
 * @param {Function} props.onClose - Callback function triggered when the drawer is closed.
 * @param {boolean} props.open - Determines whether the drawer is visible.
 * @param {React.ReactNode} props.children - The content rendered inside the drawer.
 * @param {string|number} [props.width='calc(100% - 200px)'] - The width of the drawer.
 * @param {React.ReactNode|null} [props.footer=null] - Optional footer content rendered at the bottom of the drawer.
 * @param {boolean} [props.destroyOnClose=true] - If true, destroys the drawer content on close (unmounts).
 *
 * @returns {JSX.Element} The rendered DrawerDirection component.
 */
type AntDrawerProps = React.ComponentProps<typeof Drawer>;
type DrawerDirectionProps = Omit<AntDrawerProps, "placement"> & {
  open: boolean;
  onClose: () => void;
};

function DrawerDirection({
  title,
  onClose,
  open,
  children,
  width = "calc(100% - 200px)",
  footer = null,
  destroyOnClose = true,
}: DrawerDirectionProps) {
  const { i18n } = useTranslation();

  return (
    <Drawer
      title={title}
      key={`${title}-drawer`}
      open={open}
      onClose={onClose}
      width={width}
      destroyOnClose={destroyOnClose}
      placement={i18n.language === "en" ? "right" : "left"}
      footer={footer}
    >
      {children}
    </Drawer>
  );
}

export default DrawerDirection;
