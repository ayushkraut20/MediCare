import { act, fireEvent, render, screen } from "@testing-library/react";
import { AuthProvider, useAuth } from "./AuthContext";

const IDLE_TIMEOUT = 5 * 60 * 1000;

const AuthStatus = () => {
  const { user } = useAuth();
  return <div>{user ? "Signed in" : "Signed out"}</div>;
};

const renderAuthStatus = () =>
  render(
    <AuthProvider>
      <AuthStatus />
    </AuthProvider>
  );

beforeEach(() => {
  jest.useFakeTimers();
  localStorage.clear();
  localStorage.setItem("token", "test-token");
  localStorage.setItem("user", JSON.stringify({ name: "Test User" }));
  localStorage.setItem("lastActivity", String(Date.now()));
});

afterEach(() => {
  jest.useRealTimers();
});

test("logs out after five minutes without activity", () => {
  renderAuthStatus();

  act(() => {
    jest.advanceTimersByTime(IDLE_TIMEOUT);
  });

  expect(screen.getByText("Signed out")).toBeInTheDocument();
  expect(localStorage.getItem("token")).toBeNull();
  expect(localStorage.getItem("user")).toBeNull();
});

test("activity restarts the five-minute idle timeout", () => {
  renderAuthStatus();

  act(() => {
    jest.advanceTimersByTime(4 * 60 * 1000);
  });
  fireEvent.pointerDown(window);

  act(() => {
    jest.advanceTimersByTime(4 * 60 * 1000);
  });
  expect(screen.getByText("Signed in")).toBeInTheDocument();

  act(() => {
    jest.advanceTimersByTime(60 * 1000);
  });
  expect(screen.getByText("Signed out")).toBeInTheDocument();
});

test("does not restore a session that was already idle for five minutes", () => {
  localStorage.setItem("lastActivity", String(Date.now() - IDLE_TIMEOUT));

  renderAuthStatus();

  expect(screen.getByText("Signed out")).toBeInTheDocument();
  expect(localStorage.getItem("token")).toBeNull();
});
