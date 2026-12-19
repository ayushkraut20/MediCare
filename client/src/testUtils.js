import { render as renderComponent } from "@testing-library/react";
import { FieldConfigProvider } from "./context/FieldConfigContext";
import SnackbarProvider from "./context/SnackbarContext";

export * from "@testing-library/react";

const TestProviders = ({ children }) => (
  <FieldConfigProvider>
    <SnackbarProvider>{children}</SnackbarProvider>
  </FieldConfigProvider>
);

export const render = (ui, options) =>
  renderComponent(ui, { wrapper: TestProviders, ...options });
