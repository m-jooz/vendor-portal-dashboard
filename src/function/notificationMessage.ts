import { notification } from "antd";

type NotificationMessageProps = {
  message: string;
  placement?: "topLeft" | "topRight" | "bottomLeft" | "bottomRight";
  duration?: number;
  type?: "success" | "info" | "warning" | "error";
};

function notificationMessage({
  message,
  placement = "topRight",
  duration = 1.5,
  type = "success", // warning, info , error
}: NotificationMessageProps) {
  notification[type]({
    message: message,
    placement: placement,
    duration: duration,
  });
}

export default notificationMessage;
