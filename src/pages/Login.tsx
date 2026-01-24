/* eslint-disable no-restricted-globals */
import { Button, Form, Input, notification } from "antd";
import React from "react";
import "@/assets/styles/pages/login.scss";
import logo from "@/assets/svg/logo.svg";
import logIn from "@/assets/images/login.gif";
import { LOCAL_STORAGE_NAME } from "@/configs/constants";
import { Navigate } from "react-router-dom";
import { useLocalStorage } from "@/hooks/use-storage";
import { usePost } from "@/hooks/axios/use-post";

const Login = () => {
  const [auth, setAuth] = useLocalStorage(LOCAL_STORAGE_NAME);
  const { request: loginRequest, loading: loginLoading } = usePost("/auth/login");

  const onLogin = async (values: { username: string; password: string }) => {
    try {
      const loginData = await loginRequest({
        username: values.username,
        password: values.password,
      });

      setAuth({
        token: loginData.token,
        user: loginData.user,
      });
    } catch (error) {
      notification.error({
        message: "Credential is incorrect",
        description: "Please check your username and password",
        placement: "bottomRight",
      });

      console.log("🚀 ~ file: Login.jsx:27 ~ onLogin ~ error", error);
    }
  };
  if (auth) {
    return <Navigate to="/" />;
  }
  return (
    <main className="main-login">
      <img alt="main-sidebar" src={logo} />
      <div className="form-container">
        <div className="form">
          <h1
            style={{
              fontSize: "40px",
              fontWeight: "bold",
            }}
          >
            Login
          </h1>
          <p
            style={{
              fontWeight: "bold",
              opacity: 0.5,
              fontSize: "20px",
            }}
          >
            Enter your credentials
          </p>
          <Form
            layout="vertical"
            style={{
              width: "100%",
              marginTop: "50px",
            }}
            onFinish={onLogin}
          >
            <Form.Item
              name="username"
              rules={[
                {
                  required: true,
                  message: "Please input your username!",
                },
              ]}
            >
              <Input size="large" placeholder="Username" autoComplete="username" />
            </Form.Item>
            <Form.Item
              rules={[
                {
                  required: true,
                  message: "Please input your password!",
                },
              ]}
              name="password"
            >
              <Input.Password
                autoComplete="current-password"
                size="large"
                placeholder="Password"
                type="password"
              />
            </Form.Item>

            <Button
              loading={loginLoading}
              type="primary"
              size="large"
              style={{
                width: "100%",
                borderRadius: "40px",
                backgroundColor: "var(--primary-color)",
              }}
              // loading={loginLoading}
              htmlType="submit"
            >
              Login
            </Button>
          </Form>
          <div
            style={{
              color: "var(--primary-color)",
              marginTop: "10px",
            }}
          >
            {/* {loginError && loginError.response.data.msg} */}
          </div>
        </div>
        <div>
          <img src={logIn} alt="" />
        </div>
      </div>
    </main>
  );
};

export default Login;
