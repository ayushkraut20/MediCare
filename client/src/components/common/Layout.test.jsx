import { fireEvent, render, screen } from "@testing-library/react";
import { AuthProvider } from "../../context/AuthContext";
import { FieldConfigProvider } from "../../context/FieldConfigContext";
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
    Outlet: () => {
      const PageCustomizationButton = jest.requireActual("./PageCustomizationButton").default;
      return (
        <>
          <h1>Overview</h1>
          <PageCustomizationButton />
        </>
      );
    },
    useLocation: () => ({ pathname: "/" }),
    useNavigate: () => jest.fn(),
  };
});

test("provides a home link and a navigable hospital domain sidebar", () => {
  render(
    <FieldConfigProvider>
      <AuthProvider>
        <Layout />
      </AuthProvider>
    </FieldConfigProvider>
  );

  expect(screen.getByRole("link", { name: "Home" })).toHaveAttribute("href", "/");
  expect(screen.getByRole("navigation", { name: "Hospital domains" })).toBeInTheDocument();
  expect(screen.getByRole("link", { name: /patients/i })).toHaveAttribute("href", "/patients");
  expect(screen.queryByRole("link", { name: /customize fields/i })).not.toBeInTheDocument();

  const menuToggle = screen.getByRole("button", { name: "Toggle navigation" });
  fireEvent.click(menuToggle);
  expect(menuToggle).toHaveAttribute("aria-expanded", "true");

  expect(screen.getAllByRole("button", { name: "Customize Fields" })).toHaveLength(1);
  fireEvent.click(screen.getByRole("button", { name: /Customize Fields/ }));
  expect(screen.getByRole("dialog", { name: "Field settings" })).toBeInTheDocument();
});
