import { fireEvent, render, screen } from "@testing-library/react";
import { AuthProvider } from "../../context/AuthContext";
import Layout from "./Layout";

jest.mock("react-router-dom", () => {
  const React = jest.requireActual("react");
  const renderLink = ({ to, children, className, ...props }) => {
    const anchorProps = { ...props };
    delete anchorProps.end;
    return React.createElement(
      "a",
      {
        href: to,
        className: typeof className === "function" ? className({ isActive: false }) : className,
        ...anchorProps,
      },
      children
    );
  };
  return {
    Link: renderLink,
    NavLink: renderLink,
    Outlet: () => <h1>Overview</h1>,
    useNavigate: () => jest.fn(),
  };
});

test("provides a home link and a navigable hospital domain sidebar", () => {
  render(
    <AuthProvider>
      <Layout />
    </AuthProvider>
  );

  expect(screen.getByRole("link", { name: "Home" })).toHaveAttribute("href", "/");
  expect(screen.getByRole("navigation", { name: "Hospital domains" })).toBeInTheDocument();
  expect(screen.getByRole("link", { name: /patients/i })).toHaveAttribute("href", "/patients");

  const menuToggle = screen.getByRole("button", { name: "Toggle navigation" });
  fireEvent.click(menuToggle);
  expect(menuToggle).toHaveAttribute("aria-expanded", "true");
});
