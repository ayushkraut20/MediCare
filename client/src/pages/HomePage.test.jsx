import { render, screen } from "@testing-library/react";
import { AuthProvider } from "../context/AuthContext";
import HomePage from "./HomePage";

jest.mock("react-router-dom", () => {
  const React = jest.requireActual("react");
  return {
    Link: ({ to, children, ...props }) => React.createElement("a", { href: to, ...props }, children),
  };
});

beforeEach(() => {
  localStorage.clear();
});

test("shows hospital domains instead of quick actions", () => {
  render(
    <AuthProvider>
      <HomePage />
    </AuthProvider>
  );

  expect(screen.getByRole("heading", { name: "Hospital services" })).toBeInTheDocument();
  expect(screen.getByRole("link", { name: /view patient records/i })).toHaveAttribute("href", "/patients");
  expect(screen.getByRole("link", { name: /view doctors/i })).toHaveAttribute("href", "/doctors");
  expect(screen.getByRole("link", { name: /view wards and beds/i })).toHaveAttribute("href", "/wards");
  expect(screen.getByRole("link", { name: /open pharmacy/i })).toHaveAttribute("href", "/pharmacy");
  expect(screen.queryByText("Quick Actions")).not.toBeInTheDocument();
});
